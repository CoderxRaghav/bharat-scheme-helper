import { createServerFn } from "@tanstack/react-start";
import { LIVE_NEWS_FEEDS as FEEDS, LIVE_EXAM_FEEDS } from "@/config/newsSources";
import { fetchGoogleNewsFeeds, LIVE_NEWS_FRESHNESS_DAYS, type LiveNewsItem } from "@/lib/liveNews.shared";

export type { LiveFetchDebug, LiveNewsItem } from "@/lib/liveNews.shared";

export const fetchLiveNews = createServerFn({ method: "POST" }).handler(async () => {
  const { items, debug } = await fetchGoogleNewsFeeds(FEEDS, 4, { freshnessDays: LIVE_NEWS_FRESHNESS_DAYS });
  return {
    items: items.slice(0, 30),
    fetchedAt: debug.fetchedAt,
    freshAfter: debug.freshAfter,
    debug,
  };
});

export const fetchLiveExamUpdates = createServerFn({ method: "POST" }).handler(async () => {
  const { items, debug } = await fetchGoogleNewsFeeds(LIVE_EXAM_FEEDS, 3, { freshnessDays: LIVE_NEWS_FRESHNESS_DAYS });
  return {
    items: items.slice(0, 20),
    fetchedAt: debug.fetchedAt,
    freshAfter: debug.freshAfter,
    debug,
  };
});

