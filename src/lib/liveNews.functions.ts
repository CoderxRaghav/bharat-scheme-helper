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

const FEEDS: { tag: string; query: string }[] = [
  { tag: "Aadhaar", query: "Aadhaar UIDAI India" },
  { tag: "PAN", query: "PAN card Income Tax India" },
  { tag: "Passport", query: "Passport Seva India" },
  { tag: "Scheme", query: "government scheme India launch deadline" },
  { tag: "Driving Licence", query: "driving licence Parivahan India" },
  { tag: "Ration", query: "ration card PDS India" },
  { tag: "Tax", query: "income tax India ITR CBDT" },
  { tag: "Pension", query: "NPS pension PFRDA India" },
];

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
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`;
      const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 ApplyWiseBot" } });
      if (!res.ok) return [];
      const xml = await res.text();
      return parseRss(xml, tag).slice(0, 4);
    }),
  );
  const merged = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  merged.sort((a, b) => (a.date < b.date ? 1 : -1));
  return { items: merged.slice(0, 30), fetchedAt: new Date().toISOString() };
});

const EXAM_FEEDS: { tag: string; query: string }[] = [
  { tag: "UPSC", query: "UPSC notification exam India" },
  { tag: "SSC", query: "SSC exam notification India" },
  { tag: "Banking", query: "IBPS SBI RBI bank exam India" },
  { tag: "Railways", query: "RRB railway exam notification India" },
  { tag: "State PCS", query: "state PSC PCS exam notification India" },
  { tag: "Defence", query: "NDA CDS defence exam India" },
  { tag: "Teaching", query: "CTET TET teaching exam India" },
];

export const fetchLiveExamUpdates = createServerFn({ method: "GET" }).handler(async () => {
  const results = await Promise.allSettled(
    EXAM_FEEDS.map(async ({ tag, query }) => {
      const url = `https://news.google.com/rss/search?q=${encodeURIComponent(query)}&hl=en-IN&gl=IN&ceid=IN:en`;
      const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 ApplyWiseBot" } });
      if (!res.ok) return [];
      const xml = await res.text();
      return parseRss(xml, tag).slice(0, 3);
    }),
  );
  const merged = results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
  merged.sort((a, b) => (a.date < b.date ? 1 : -1));
  return { items: merged.slice(0, 20), fetchedAt: new Date().toISOString() };
});

