import { createServerFn } from "@tanstack/react-start";
import { NEWS_SOURCES, type NewsSourceId } from "@/config/newsSources";

export type SourceHealth = Record<NewsSourceId, boolean>;

async function ping(url: string, timeoutMs = 4500): Promise<boolean> {
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // Try HEAD first; some gov sites reject HEAD, so fall back to GET.
    let res = await fetch(url, {
      method: "HEAD",
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "Mozilla/5.0 ApplyWiseHealthBot" },
    }).catch(() => null);
    if (!res || res.status >= 400) {
      res = await fetch(url, {
        method: "GET",
        redirect: "follow",
        signal: controller.signal,
        headers: { "user-agent": "Mozilla/5.0 ApplyWiseHealthBot" },
      }).catch(() => null);
    }
    return !!res && res.status < 400;
  } catch {
    return false;
  } finally {
    clearTimeout(t);
  }
}

export const checkSourceHealth = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ health: SourceHealth; checkedAt: string }> => {
    const ids = Object.keys(NEWS_SOURCES) as NewsSourceId[];
    const results = await Promise.all(
      ids.map(async (id) => [id, await ping(NEWS_SOURCES[id].homepage)] as const),
    );
    const health = Object.fromEntries(results) as SourceHealth;
    return { health, checkedAt: new Date().toISOString() };
  },
);
