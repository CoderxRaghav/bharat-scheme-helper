// Server-only monitoring: structured logging + threshold-based alerting
// for suspicious requests and repeated fetch failures. In-memory counters
// live for the lifetime of a worker instance — good enough for spike
// detection without adding a dependency. Optional webhook alerts fire
// when a threshold is crossed (rate-limited so we don't spam).

type Bucket = {
  count: number;
  firstAt: number;
  lastAt: number;
  samples: string[];
  lastAlertAt: number;
};

const WINDOW_MS = 5 * 60_000; // rolling 5-minute window
const ALERT_COOLDOWN_MS = 10 * 60_000; // don't re-alert same key within 10m
const SAMPLE_LIMIT = 5;

const FETCH_FAIL_THRESHOLD = 5; // repeated failures against same host
const SUSPICIOUS_THRESHOLD = 10; // suspicious hits from same IP

const fetchFailures = new Map<string, Bucket>();
const suspiciousRequests = new Map<string, Bucket>();

// Patterns that indicate probing / scanning behavior on a civic-tech site
// that has no admin surface, no wp-*, no .env, no .git served publicly.
const SUSPICIOUS_PATTERNS = [
  /\.env(\.|$)/i,
  /\/\.git(\/|$)/i,
  /\/wp-(admin|login|content|includes)/i,
  /\/phpmyadmin/i,
  /\/xmlrpc\.php/i,
  /\/(?:actuator|jenkins|solr|adminer)(\/|$)/i,
  /\/(?:etc|proc)\/passwd/i,
  /\.\.(\/|\\)/,
  /<script\b/i,
  /\bunion\s+select\b/i,
  /\bselect\s+.*\bfrom\b/i,
  /\bor\s+1=1\b/i,
];

function bump(map: Map<string, Bucket>, key: string, sample: string) {
  const now = Date.now();
  const existing = map.get(key);
  if (!existing || now - existing.firstAt > WINDOW_MS) {
    map.set(key, {
      count: 1,
      firstAt: now,
      lastAt: now,
      samples: [sample],
      lastAlertAt: existing?.lastAlertAt ?? 0,
    });
    return map.get(key)!;
  }
  existing.count += 1;
  existing.lastAt = now;
  if (existing.samples.length < SAMPLE_LIMIT) existing.samples.push(sample);
  return existing;
}

async function dispatchAlert(payload: Record<string, unknown>) {
  const url = process.env.MONITOR_ALERT_WEBHOOK_URL;
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
      // Fire-and-forget; keep it short so it never blocks a request.
      signal: AbortSignal.timeout(2500),
    });
  } catch (err) {
    // Swallow — alerting must never take down the request path.
    console.warn("[monitor] alert webhook failed", (err as Error).message);
  }
}

function maybeAlert(kind: "fetch_failure" | "suspicious_request", key: string, bucket: Bucket, threshold: number) {
  if (bucket.count < threshold) return;
  const now = Date.now();
  if (now - bucket.lastAlertAt < ALERT_COOLDOWN_MS) return;
  bucket.lastAlertAt = now;

  const payload = {
    kind,
    key,
    count: bucket.count,
    windowMs: WINDOW_MS,
    firstAt: new Date(bucket.firstAt).toISOString(),
    lastAt: new Date(bucket.lastAt).toISOString(),
    samples: bucket.samples,
  };
  // Structured log line — searchable in worker logs.
  console.warn(`[monitor:alert] ${JSON.stringify(payload)}`);
  void dispatchAlert(payload);
}

export function recordFetchFailure(target: string, reason: string) {
  let host = target;
  try { host = new URL(target).host || target; } catch { /* keep raw */ }
  const bucket = bump(fetchFailures, host, `${reason} :: ${target}`);
  console.warn(`[monitor:fetch_failure] host=${host} count=${bucket.count} reason=${reason}`);
  maybeAlert("fetch_failure", host, bucket, FETCH_FAIL_THRESHOLD);
}

export function recordFetchSuccess(target: string) {
  try {
    const host = new URL(target).host;
    fetchFailures.delete(host);
  } catch { /* ignore */ }
}

function isSuspicious(pathAndQuery: string): string | null {
  for (const re of SUSPICIOUS_PATTERNS) {
    if (re.test(pathAndQuery)) return re.source;
  }
  return null;
}

export function inspectRequest(request: Request): void {
  let url: URL;
  try { url = new URL(request.url); } catch { return; }
  const path = url.pathname + url.search;
  const matched = isSuspicious(path);
  if (!matched) return;

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown";
  const ua = request.headers.get("user-agent") ?? "-";
  const key = `${ip}`;
  const bucket = bump(suspiciousRequests, key, `${request.method} ${path} [${matched}] ua=${ua.slice(0, 80)}`);
  console.warn(
    `[monitor:suspicious] ip=${ip} method=${request.method} path=${path} pattern=${matched} count=${bucket.count}`,
  );
  maybeAlert("suspicious_request", key, bucket, SUSPICIOUS_THRESHOLD);
}

export function getMonitorSnapshot() {
  const now = Date.now();
  const pack = (map: Map<string, Bucket>) =>
    Array.from(map.entries())
      .filter(([, b]) => now - b.firstAt <= WINDOW_MS)
      .map(([key, b]) => ({
        key,
        count: b.count,
        firstAt: new Date(b.firstAt).toISOString(),
        lastAt: new Date(b.lastAt).toISOString(),
        samples: b.samples,
      }));
  return {
    windowMs: WINDOW_MS,
    fetchFailures: pack(fetchFailures),
    suspiciousRequests: pack(suspiciousRequests),
  };
}
