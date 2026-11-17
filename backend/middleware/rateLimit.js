/**
 * Lightweight in-memory sliding-window rate limiter middleware.
 * Protects public endpoints against abuse and rapid duplicate submissions.
 */
const buckets = new Map();

// Periodic cleanup to prevent unbounded memory growth
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of buckets.entries()) {
    if (entry.resetAt <= now) {
      buckets.delete(key);
    }
  }
}, 5 * 60 * 1000).unref();

export function createRateLimiter({ windowMs = 60 * 1000, max = 30, keyPrefix = "rl", message } = {}) {
  return (req, res, next) => {
    const clientIp = req.ip || req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown";
    const key = `${keyPrefix}:${clientIp}`;
    const now = Date.now();

    let entry = buckets.get(key);
    if (!entry || entry.resetAt <= now) {
      entry = { count: 1, resetAt: now + windowMs };
      buckets.set(key, entry);
      return next();
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      return res.status(429).json({
        success: false,
        error: "Too many requests",
        message: message || `Too many requests. Please try again in ${retryAfterSec} seconds.`,
      });
    }

    return next();
  };
}

