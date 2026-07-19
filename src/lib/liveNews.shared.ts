export type FeedDef = { tag: string; query: string };

export type LiveNewsItem = {
  id: string;
  title: string;
  summary: string;
  date: string;
  source: string;
  url: string;
  tag: string;
  feedUrl: string;
  sourceItemId: string;
};

export type LiveFeedDebug = {
  tag: string;
  query: string;
  url: string;
  status: number | "error";
  receivedCount: number;
  acceptedCount: number;
  rejectedOldCount: number;
  itemIds: string[];
  newestItemDate: string | null;
  oldestItemDate: string | null;
  error?: string;
};

export type LiveFetchDebug = {
  requestId: string;
  fetchedAt: string;
  freshAfter: string;
  freshnessDays: number;
  sourceUrls: string[];
  itemIds: string[];
  newestItemDate: string | null;
  oldestItemDate: string | null;
  receivedItemCount: number;
  acceptedItemCount: number;
  rejectedOldItemCount: number;
  feeds: LiveFeedDebug[];
};

export const LIVE_NEWS_FRESHNESS_DAYS = 21;

const MS_PER_DAY = 24 * 60 * 60 * 1000;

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

function hashString(input: string) {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(36);
}

function slugTag(tag: string) {
  return tag.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function safeIsoDate(value: string, fallback: Date) {
  if (!value) return fallback.toISOString();
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : fallback.toISOString();
}

function summarizeDates(items: LiveNewsItem[]) {
  if (items.length === 0) {
    return { newestItemDate: null, oldestItemDate: null };
  }
  const sorted = [...items].sort((a, b) => (a.date < b.date ? 1 : -1));
  return {
    newestItemDate: sorted[0]?.date ?? null,
    oldestItemDate: sorted[sorted.length - 1]?.date ?? null,
  };
}

function parseRss(xml: string, tag: string, feedUrl: string, fetchedAt: Date): LiveNewsItem[] {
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
    const guid = decode((block.match(/<guid[^>]*>([\s\S]*?)<\/guid>/)?.[1] ?? "").trim());
    if (!title || !link) continue;
    const sourceItemId = guid || link;
    items.push({
      id: `${slugTag(tag)}-${hashString(sourceItemId)}`,
      title,
      summary: desc.replace(/\s+/g, " ").slice(0, 220),
      date: safeIsoDate(pub, fetchedAt),
      source,
      url: link,
      tag,
      feedUrl,
      sourceItemId,
    });
  }
  return items;
}

function buildGoogleNewsUrl(query: string, freshnessDays: number, fetchedAt: Date) {
  const q = `${query} when:${freshnessDays}d`;
  return `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=en-IN&gl=IN&ceid=IN:en&_=${fetchedAt.getTime()}`;
}

type CacheEntry = { at: number; value: { items: LiveNewsItem[]; debug: LiveFetchDebug } };
// Module-scoped in-memory cache. Lives for the lifetime of a worker
// instance — a short TTL means multiple visitors within the window share
// one upstream fetch, so opening the site doesn't retrigger Google News.
const CACHE = new Map<string, CacheEntry>();
const STALE_MS = 60_000; // fresh window: return cached without revalidating
const MAX_AGE_MS = 5 * 60_000; // hard ceiling: refetch after this

let inflight: Map<string, Promise<{ items: LiveNewsItem[]; debug: LiveFetchDebug }>> = new Map();

export async function fetchGoogleNewsFeeds(
  feeds: FeedDef[],
  perFeed: number,
  options: { freshnessDays?: number; cacheTtlMs?: number } = {},
): Promise<{ items: LiveNewsItem[]; debug: LiveFetchDebug }> {
  const freshnessDaysKey = options.freshnessDays ?? LIVE_NEWS_FRESHNESS_DAYS;
  const cacheKey = JSON.stringify({ feeds: feeds.map((f) => `${f.tag}::${f.query}`), perFeed, freshnessDaysKey });
  const ttl = options.cacheTtlMs ?? STALE_MS;
  const now = Date.now();

  const cached = CACHE.get(cacheKey);
  if (cached && now - cached.at < ttl) {
    return cached.value;
  }

  // Coalesce concurrent callers so only one upstream fetch runs per key.
  const existing = inflight.get(cacheKey);
  if (existing) {
    // If we have any cached value at all under the hard ceiling, return it
    // immediately (stale-while-revalidate) — otherwise await the inflight.
    if (cached && now - cached.at < MAX_AGE_MS) return cached.value;
    return existing;
  }

  const promise = (async () => {
  const fetchedAtDate = new Date();
  const freshnessDays = options.freshnessDays ?? LIVE_NEWS_FRESHNESS_DAYS;
  const freshAfterDate = new Date(fetchedAtDate.getTime() - freshnessDays * MS_PER_DAY);

  const feedResults = await Promise.all(
    feeds.map(async ({ tag, query }) => {
      const url = buildGoogleNewsUrl(query, freshnessDays, fetchedAtDate);
      try {
        const res = await fetch(url, {
          headers: {
            accept: "application/rss+xml, application/xml;q=0.9,*/*;q=0.8",
            "user-agent": "Mozilla/5.0 ApplyWiseBot",
            "cache-control": "no-cache, no-store, max-age=0",
            pragma: "no-cache",
          },
          cache: "no-store",
        });

        if (!res.ok) {
          void import("./monitor.server").then((m) => m.recordFetchFailure(url, `HTTP ${res.status}`)).catch(() => {});
          return {
            items: [] as LiveNewsItem[],
            debug: {
              tag,
              query,
              url,
              status: res.status,
              receivedCount: 0,
              acceptedCount: 0,
              rejectedOldCount: 0,
              itemIds: [],
              newestItemDate: null,
              oldestItemDate: null,
              error: `HTTP ${res.status}`,
            } satisfies LiveFeedDebug,
          };
        }
        void import("./monitor.server").then((m) => m.recordFetchSuccess(url)).catch(() => {});

        const xml = await res.text();
        const parsed = parseRss(xml, tag, url, fetchedAtDate).sort((a, b) => (a.date < b.date ? 1 : -1));
        const accepted = parsed.filter((item) => new Date(item.date).getTime() >= freshAfterDate.getTime()).slice(0, perFeed);
        const dates = summarizeDates(accepted);

        return {
          items: accepted,
          debug: {
            tag,
            query,
            url,
            status: res.status,
            receivedCount: parsed.length,
            acceptedCount: accepted.length,
            rejectedOldCount: parsed.length - accepted.length,
            itemIds: accepted.map((item) => item.id),
            ...dates,
          } satisfies LiveFeedDebug,
        };
      } catch (err) {
        void import("./monitor.server").then((m) => m.recordFetchFailure(url, (err as Error).message)).catch(() => {});
        return {
          items: [] as LiveNewsItem[],
          debug: {
            tag,
            query,
            url,
            status: "error",
            receivedCount: 0,
            acceptedCount: 0,
            rejectedOldCount: 0,
            itemIds: [],
            newestItemDate: null,
            oldestItemDate: null,
            error: (err as Error).message,
          } satisfies LiveFeedDebug,
        };
      }
    }),
  );

  const items = feedResults.flatMap((result) => result.items).sort((a, b) => (a.date < b.date ? 1 : -1));
  const dates = summarizeDates(items);
  const feedsDebug = feedResults.map((result) => result.debug);

  return {
    items,
    debug: {
      requestId: `live-${fetchedAtDate.getTime().toString(36)}`,
      fetchedAt: fetchedAtDate.toISOString(),
      freshAfter: freshAfterDate.toISOString(),
      freshnessDays,
      sourceUrls: feedsDebug.map((feed) => feed.url),
      itemIds: items.map((item) => item.id),
      ...dates,
      receivedItemCount: feedsDebug.reduce((sum, feed) => sum + feed.receivedCount, 0),
      acceptedItemCount: feedsDebug.reduce((sum, feed) => sum + feed.acceptedCount, 0),
      rejectedOldItemCount: feedsDebug.reduce((sum, feed) => sum + feed.rejectedOldCount, 0),
      feeds: feedsDebug,
    },
  };
  })();

  inflight.set(cacheKey, promise);
  try {
    const value = await promise;
    CACHE.set(cacheKey, { at: Date.now(), value });
    return value;
  } catch (err) {
    // On error, fall back to any cached value under the hard ceiling.
    if (cached && Date.now() - cached.at < MAX_AGE_MS) return cached.value;
    throw err;
  } finally {
    inflight.delete(cacheKey);
  }
}