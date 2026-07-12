import { createServerFn } from "@tanstack/react-start";

export type LiveNewsItem = {
  id: string;
  title: string;
  summary: string;
  date: string; // ISO
  source: string;
  url: string;
  tag: string;
};

import { LIVE_NEWS_FEEDS as FEEDS, LIVE_EXAM_FEEDS } from "@/config/newsSources";

function decode(s: string) {
  return s
    .replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/<[^>]+>/g, "")
    .trim();
}

function parseRss(xml: string, tag: string): LiveNewsItem[] {
  const items: LiveNewsItem[] = [];
  const re = /<item>([\s\S]*?)<\/item>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(xml))) {
    const block = m[1];
    const title = decode((block.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? "").trim());
    const link = decode((block.match(/<link>([\s\S]*?)<\/link>/)?.[1] ?? "").trim());
    const pub = (block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] ?? "").trim();
    const desc = decode((block.match(/<description>([\s\S]*?)<\/description>/)?.[1] ?? "").trim());
    const source = decode((block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] ?? "").trim()) || "Google News";
    if (!title || !link) continue;
    const date = pub ? new Date(pub).toISOString() : new Date().toISOString();
    items.push({
      id: `${tag}-${link}`,
      title,
      summary: desc.replace(/\s+/g, " ").slice(0, 220),
      date,
      source,
      url: link,
      tag,
    });
  }
  return items;
}

export const fetchLiveNews = createServerFn({ method: "GET" }).handler(async () => {
  const results = await Promise.allSettled(
    FEEDS.map(async ({ tag, query }) => {
      const bust = Math.floor(Date.now() / 60_000);
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en&_=${bust}`;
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
      return parseRss(xml, tag).slice(0, 4);
    }),
  );
  const merged = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  merged.sort((a, b) => (a.date < b.date ? 1 : -1));
  return { items: merged.slice(0, 30), fetchedAt: new Date().toISOString() };
});

export const fetchLiveExamUpdates = createServerFn({ method: "GET" }).handler(async () => {
  const results = await Promise.allSettled(
    LIVE_EXAM_FEEDS.map(async ({ tag, query }) => {
      const bust = Math.floor(Date.now() / 60_000);
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en&_=${bust}`;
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
      return parseRss(xml, tag).slice(0, 3);
    }),
  );
  const merged = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  merged.sort((a, b) => (a.date < b.date ? 1 : -1));
  return { items: merged.slice(0, 20), fetchedAt: new Date().toISOString() };
});

