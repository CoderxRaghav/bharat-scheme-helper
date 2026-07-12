import { createFileRoute } from "@tanstack/react-router";

type FeedDef = { tag: string; query: string };

const NEWS_FEEDS: FeedDef[] = [
  { tag: "Aadhaar", query: "Aadhaar UIDAI India" },
  { tag: "PAN", query: "PAN card Income Tax India" },
  { tag: "Passport", query: "Passport Seva India" },
  { tag: "Scheme", query: "government scheme India launch deadline" },
  { tag: "Driving Licence", query: "driving licence Parivahan India" },
  { tag: "Ration", query: "ration card PDS India" },
  { tag: "Tax", query: "income tax India ITR CBDT" },
  { tag: "Pension", query: "NPS pension PFRDA India" },
];

const EXAM_FEEDS: FeedDef[] = [
  { tag: "UPSC", query: "UPSC notification exam India" },
  { tag: "SSC", query: "SSC exam notification India" },
  { tag: "Banking", query: "IBPS SBI RBI bank exam India" },
  { tag: "Railways", query: "RRB railway exam notification India" },
  { tag: "State PCS", query: "state PSC PCS exam notification India" },
  { tag: "Defence", query: "NDA CDS defence exam India" },
  { tag: "Teaching", query: "CTET TET teaching exam India" },
];

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, "")
    .trim();
}

type Item = {
  id: string;
  title: string;
  summary: string;
  date: string;
  source: string;
  url: string;
  tag: string;
};

function parseRss(xml: string, tag: string): Item[] {
  const out: Item[] = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const b = m[1];
    const title = decode((b.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "").trim());
    const link = decode((b.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "").trim());
    const pub = (b.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "").trim();
    const desc = decode((b.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? "").trim());
    const source =
      decode((b.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "").trim()) || "Google News";
    if (!title || !link) continue;
    out.push({
      id: `${tag}-${link}`,
      title,
      summary: desc.replace(/\s+/g, " ").slice(0, 220),
      date: pub ? new Date(pub).toISOString() : new Date().toISOString(),
      source,
      url: link,
      tag,
    });
  }
  return out;
}

async function fetchFeeds(feeds: FeedDef[], perFeed: number): Promise<Item[]> {
  const results = await Promise.allSettled(
    feeds.map(async ({ tag, query }) => {
      const bust = Math.floor(Date.now() / 60_000);
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(
        query,
      )}&hl=en-IN&gl=IN&ceid=IN:en&_=${bust}`;
      const res = await fetch(url, {
        headers: {
          "user-agent": "Mozilla/5.0 ApplyWiseBot",
          "cache-control": "no-cache",
          pragma: "no-cache",
        },
        cache: "no-store",
      });
      if (!res.ok) return [];
      const xml = await res.text();
      return parseRss(xml, tag).slice(0, perFeed);
    }),
  );
  const merged = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  merged.sort((a, b) => (a.date < b.date ? 1 : -1));
  return merged;
}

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
                  const items = await fetchFeeds(NEWS_FEEDS, 4);
                  const fresh = items.filter((i) => !seen.has(i.id));
                  fresh.forEach((i) => seen.add(i.id));
                  if (initial || fresh.length > 0) {
                    send("news", {
                      items: initial ? items.slice(0, 30) : fresh,
                      fetchedAt: new Date().toISOString(),
                      initial,
                    });
                  }
                }
                if (channel === "exams" || channel === "all") {
                  const items = await fetchFeeds(EXAM_FEEDS, 3);
                  const fresh = items.filter((i) => !seen.has(i.id));
                  fresh.forEach((i) => seen.add(i.id));
                  if (initial || fresh.length > 0) {
                    send("exams", {
                      items: initial ? items.slice(0, 20) : fresh,
                      fetchedAt: new Date().toISOString(),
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
