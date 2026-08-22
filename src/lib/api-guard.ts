type RateLimitOptions = {
  limit: number;
  maxBodyBytes: number;
  namespace: string;
  windowMs: number;
};

type Bucket = { count: number; resetAt: number };

const globalBuckets = globalThis as typeof globalThis & {
  cardfixRateLimits?: Map<string, Bucket>;
};

const buckets = globalBuckets.cardfixRateLimits || new Map<string, Bucket>();
globalBuckets.cardfixRateLimits = buckets;

export function guardApiRequest(request: Request, options: RateLimitOptions) {
  const contentLength = Number(request.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > options.maxBodyBytes) {
    return Response.json(
      { error: "Запрос слишком большой. Уменьшите объём текста или изображения." },
      { status: 413 },
    );
  }

  const origin = request.headers.get("origin");
  if (origin && !isAllowedOrigin(origin, request.url)) {
    return Response.json({ error: "Запрос с другого сайта отклонён." }, { status: 403 });
  }

  const now = Date.now();
  const client = getClientKey(request);
  const key = `${options.namespace}:${client}`;
  const current = buckets.get(key);
  const bucket = !current || current.resetAt <= now
    ? { count: 0, resetAt: now + options.windowMs }
    : current;

  bucket.count += 1;
  buckets.set(key, bucket);
  pruneExpiredBuckets(now);

  if (bucket.count > options.limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000));
    return Response.json(
      { error: `Слишком много запросов. Повторите через ${Math.ceil(retryAfter / 60)} мин.` },
      { status: 429, headers: { "Retry-After": String(retryAfter) } },
    );
  }

  return null;
}

function getClientKey(request: Request) {
  return (
    request.headers.get("x-vercel-forwarded-for") ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "anonymous"
  ).slice(0, 120);
}

function isAllowedOrigin(origin: string, requestUrl: string) {
  try {
    const requestHost = new URL(requestUrl).host;
    const originHost = new URL(origin).host;
    return originHost === requestHost || /^localhost(?::\d+)?$/.test(originHost) || /^127\.0\.0\.1(?::\d+)?$/.test(originHost);
  } catch {
    return false;
  }
}

function pruneExpiredBuckets(now: number) {
  if (buckets.size < 500) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}
