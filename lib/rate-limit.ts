import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

type LimitConfig = {
  requests: number;
  window: `${number} ${"s" | "m" | "h" | "d"}`;
};

type LocalEntry = {
  count: number;
  reset: number;
};

const distributedLimiters = new Map<string, Ratelimit>();
const localLimits = new Map<string, LocalEntry>();

function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  return (
    request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
    forwarded?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

function windowToMilliseconds(window: LimitConfig["window"]) {
  const [amountText, unit] = window.split(" ");
  const amount = Number(amountText);
  const multiplier = unit === "s" ? 1_000 : unit === "m" ? 60_000 : unit === "h" ? 3_600_000 : 86_400_000;
  return amount * multiplier;
}

function getDistributedLimiter(scope: string, config: LimitConfig) {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (!url || !token) return null;

  const key = `${scope}:${config.requests}:${config.window}`;
  const existing = distributedLimiters.get(key);
  if (existing) return existing;

  const limiter = new Ratelimit({
    redis: new Redis({ url, token }),
    limiter: Ratelimit.slidingWindow(config.requests, config.window),
    analytics: true,
    prefix: `moodzone:${scope}`,
    timeout: 1_200,
  });
  distributedLimiters.set(key, limiter);
  return limiter;
}

function applyLocalLimit(key: string, config: LimitConfig) {
  const now = Date.now();
  const current = localLimits.get(key);
  if (!current || current.reset <= now) {
    const entry = { count: 1, reset: now + windowToMilliseconds(config.window) };
    localLimits.set(key, entry);
    return { success: true, remaining: config.requests - 1, reset: entry.reset };
  }

  current.count += 1;
  localLimits.set(key, current);
  return {
    success: current.count <= config.requests,
    remaining: Math.max(0, config.requests - current.count),
    reset: current.reset,
  };
}

export async function checkRateLimit(
  request: Request,
  scope: string,
  config: LimitConfig,
  identity?: string,
) {
  const identifier = identity || getClientIp(request);
  const limiter = getDistributedLimiter(scope, config);
  const result = limiter
    ? await limiter.limit(identifier)
    : applyLocalLimit(`${scope}:${identifier}`, config);

  return {
    allowed: result.success,
    headers: {
      "RateLimit-Limit": String(config.requests),
      "RateLimit-Remaining": String(result.remaining),
      "RateLimit-Reset": String(Math.ceil(result.reset / 1_000)),
      ...(result.success
        ? {}
        : { "Retry-After": String(Math.max(1, Math.ceil((result.reset - Date.now()) / 1_000))) }),
    },
  };
}

export function rateLimitResponse(headers: Record<string, string>) {
  return Response.json(
    { error: "Too many requests. Please wait a moment and try again." },
    { status: 429, headers },
  );
}
