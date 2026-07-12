import { createFileRoute } from "@tanstack/react-router";
import { LIVE_EXAM_FEEDS, LIVE_NEWS_FEEDS } from "@/config/newsSources";
import { fetchGoogleNewsFeeds, LIVE_NEWS_FRESHNESS_DAYS } from "@/lib/liveNews.shared";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Cache-Control",
};

// Server-Sent Events endpoint that pushes news + exam updates to clients
// as soon as the server sees new items. Clients avoid their own polling;
// EventSource auto-reconnects when the stream closes.
export const Route = createFileRoute("/api/live/stream")({
  server: {
    handlers: {
      OPTIONS: async () =>
        new Response(null, { status: 204, headers: CORS_HEADERS }),

      GET: async ({ request }) => {
        const encoder = new TextEncoder();
        const url = new URL(request.url);
        const channel = url.searchParams.get("channel") ?? "all"; // news | exams | all

        // Bound the lifetime so worker CPU/wall limits stay safe; the
        // browser's EventSource reconnects automatically.
        const MAX_MS = 4 * 60_000;
        const TICK_MS = 25_000;
        const HEARTBEAT_MS = 15_000;
        const startedAt = Date.now();

        const seen = new Set<string>();

        const stream = new ReadableStream<Uint8Array>({
          async start(controller) {
            const send = (event: string, data: unknown) => {
              try {
                controller.enqueue(
                  encoder.encode(
                    `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`,
                  ),
                );
              } catch {
                /* stream closed */
              }
            };
            const heartbeat = () => {
              try {
                controller.enqueue(encoder.encode(`: ping ${Date.now()}\n\n`));
              } catch {
                /* noop */
              }
            };

            send("ready", { at: new Date().toISOString(), channel });

            const push = async (initial: boolean) => {
              try {
                if (channel === "news" || channel === "all") {
                  const { items, debug } = await fetchGoogleNewsFeeds(LIVE_NEWS_FEEDS, 4, { freshnessDays: LIVE_NEWS_FRESHNESS_DAYS });
                  const fresh = items.filter((i) => !seen.has(i.id));
                  fresh.forEach((i) => seen.add(i.id));
                  if (initial || fresh.length > 0) {
                    send("news", {
                      items: initial ? items.slice(0, 30) : fresh,
                      fetchedAt: debug.fetchedAt,
                      freshAfter: debug.freshAfter,
                      debug,
                      initial,
                    });
                  }
                }
                if (channel === "exams" || channel === "all") {
                  const { items, debug } = await fetchGoogleNewsFeeds(LIVE_EXAM_FEEDS, 3, { freshnessDays: LIVE_NEWS_FRESHNESS_DAYS });
                  const fresh = items.filter((i) => !seen.has(i.id));
                  fresh.forEach((i) => seen.add(i.id));
                  if (initial || fresh.length > 0) {
                    send("exams", {
                      items: initial ? items.slice(0, 20) : fresh,
                      fetchedAt: debug.fetchedAt,
                      freshAfter: debug.freshAfter,
                      debug,
                      initial,
                    });
                  }
                }
              } catch (err) {
                send("error", { message: (err as Error).message });
              }
            };

            await push(true);

            const tick = setInterval(() => {
              if (Date.now() - startedAt > MAX_MS) {
                clearInterval(tick);
                clearInterval(beat);
                send("bye", { reason: "cycle" });
                try {
                  controller.close();
                } catch {
                  /* noop */
                }
                return;
              }
              void push(false);
            }, TICK_MS);

            const beat = setInterval(heartbeat, HEARTBEAT_MS);

            const abort = () => {
              clearInterval(tick);
              clearInterval(beat);
              try {
                controller.close();
              } catch {
                /* noop */
              }
            };
            request.signal.addEventListener("abort", abort);
          },
        });

        return new Response(stream, {
          status: 200,
          headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "no-cache, no-transform",
            Connection: "keep-alive",
            "X-Accel-Buffering": "no",
            ...CORS_HEADERS,
          },
        });
      },
    },
  },
});
