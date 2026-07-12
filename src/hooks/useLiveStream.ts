import { useEffect, useRef, useState } from "react";

export type LiveStreamItem = {
  id: string;
  title: string;
  summary: string;
  date: string;
  source: string;
  url: string;
  tag: string;
  feedUrl?: string;
  sourceItemId?: string;
};

import type { LiveFetchDebug } from "@/lib/liveNews.shared";

export type LiveStreamPayload = {
  items: LiveStreamItem[];
  fetchedAt: string;
  freshAfter?: string;
  debug?: LiveFetchDebug;
  initial: boolean;
};

type Options = {
  channel: "news" | "exams" | "all";
  event: "news" | "exams";
  onPayload: (payload: LiveStreamPayload) => void;
};

/**
 * Subscribes to the server-sent-events stream at /api/live/stream and
 * invokes onPayload whenever the requested event arrives. Auto-reconnects
 * with exponential backoff. Reports connection state so the UI can show
 * a genuine "Live" indicator instead of a polling clock.
 */
export function useLiveStream({ channel, event, onPayload }: Options) {
  const [connected, setConnected] = useState(false);
  const [lastEventAt, setLastEventAt] = useState<string | null>(null);
  const onPayloadRef = useRef(onPayload);
  onPayloadRef.current = onPayload;

  useEffect(() => {
    if (typeof window === "undefined" || typeof EventSource === "undefined") {
      return;
    }

    let es: EventSource | null = null;
    let closed = false;
    let retry = 0;
    let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

    const connect = () => {
      if (closed) return;
      es = new EventSource(`/api/live/stream?channel=${channel}`);

      es.addEventListener("open", () => {
        retry = 0;
        setConnected(true);
      });

      es.addEventListener("ready", () => {
        setConnected(true);
      });

      es.addEventListener(event, (e) => {
        try {
          const payload = JSON.parse((e as MessageEvent).data) as LiveStreamPayload;
          setLastEventAt(payload.fetchedAt ?? new Date().toISOString());
          onPayloadRef.current(payload);
        } catch {
          /* ignore malformed frame */
        }
      });

      es.addEventListener("bye", () => {
        es?.close();
        if (!closed) scheduleReconnect();
      });

      es.addEventListener("error", () => {
        setConnected(false);
        es?.close();
        if (!closed) scheduleReconnect();
      });
    };

    const scheduleReconnect = () => {
      const delay = Math.min(30_000, 1_000 * 2 ** retry++);
      reconnectTimer = setTimeout(connect, delay);
    };

    connect();

    return () => {
      closed = true;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      es?.close();
    };
  }, [channel, event]);

  return { connected, lastEventAt };
}
