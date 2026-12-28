"use strict";

/*
 * Process-local authentication throttling.
 *
 * This is a useful baseline for a single Railway application instance.
 * For multiple replicas or stronger guarantees, replace the in-memory store
 * with a shared Redis-backed rate-limit store before scaling horizontally.
 */

const windows = new Map();
const MAX_TRACKED_KEYS = 20000;

const createRateLimiter = ({
  windowMs,
  max,
  message,
  keyGenerator = (req) => req.ip || req.socket?.remoteAddress || "unknown",
}) => {
  return (req, res, next) => {
    const now = Date.now();

    for (const [key, entry] of windows) {
      if (entry.resetAt <= now) windows.delete(key);
    }

    const identity = String(keyGenerator(req));
    const key = `${req.baseUrl || ""}:${req.path || ""}:${identity}`;

    let entry = windows.get(key);

    if (!entry || entry.resetAt <= now) {
      if (windows.size >= MAX_TRACKED_KEYS) {
        const oldestKey = windows.keys().next().value;
        if (oldestKey) windows.delete(oldestKey);
      }

      entry = {
        count: 0,
        resetAt: now + windowMs,
      };
      windows.set(key, entry);
    }

    entry.count += 1;

    const remaining = Math.max(0, max - entry.count);
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((entry.resetAt - now) / 1000)
    );

    res.setHeader("RateLimit-Limit", String(max));
    res.setHeader("RateLimit-Remaining", String(remaining));
    res.setHeader("RateLimit-Reset", String(Math.ceil(entry.resetAt / 1000)));

    if (entry.count > max) {
      res.setHeader("Retry-After", String(retryAfterSeconds));
      return res.status(429).json({
        success: false,
        message,
        retryAfterSeconds,
      });
    }

    return next();
  };
};

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many login attempts. Please wait 15 minutes and try again.",
});

const registrationLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: "Too many registration attempts. Please try again later.",
});

const verifyEmailLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many verification attempts. Please request a new link later.",
});

const resendVerificationLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many verification emails requested. Please try again later.",
});

const forgotPasswordLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: "Too many password-reset requests. Please try again later.",
});

const resetPasswordLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many password-reset attempts. Please request a new link later.",
});

module.exports = {
  createRateLimiter,
  loginLimiter,
  registrationLimiter,
  verifyEmailLimiter,
  resendVerificationLimiter,
  forgotPasswordLimiter,
  resetPasswordLimiter,
};
