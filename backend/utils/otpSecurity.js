import crypto from "crypto";

const rateLimitStore = new Map();

function getOtpHmacSecret() {
  const secret = process.env.OTP_HMAC_SECRET || process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("OTP_HMAC_SECRET or JWT_SECRET must be configured");
  }
  return secret;
}

/**
 * Safely normalize a mobile number to 10 digits for lookup without mutating stored DB values.
 * Handles spaces, dashes, parentheses, +91, 91, and leading 0.
 * @param {string} rawPhone
 * @returns {string | null}
 */
export function normalizeLookupPhone(rawPhone) {
  if (!rawPhone || typeof rawPhone !== "string") return null;
  let cleaned = rawPhone.replace(/[\s\-()+]/g, "");
  if (cleaned.length === 12 && cleaned.startsWith("91")) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.length === 11 && cleaned.startsWith("0")) {
    cleaned = cleaned.slice(1);
  }
  if (!/^\d{10}$/.test(cleaned)) return null;
  return cleaned;
}

/**
 * Return candidate phone formats to match legacy stored formats safely during lookup.
 * @param {string} tenDigitPhone
 * @returns {string[]}
 */
export function getPhoneLookupCandidates(tenDigitPhone) {
  if (!tenDigitPhone) return [];
  return [
    tenDigitPhone,
    `+91${tenDigitPhone}`,
    `91${tenDigitPhone}`,
    `0${tenDigitPhone}`,
  ];
}

/**
 * Generate a 6-digit OTP using a cryptographically secure random number generator.
 * @returns {string}
 */
export function generateSecureOtp() {
  return crypto.randomInt(100000, 1000000).toString();
}

/**
 * Compute HMAC-SHA256 hash of a login OTP bound to userId, normalized phone, role, and purpose.
 * @param {{ otp: string, userId: string, phone: string, role: string, purpose?: string }} params
 * @returns {string}
 */
export function hashLoginOtp({ otp, userId, phone, role, purpose = "login" }) {
  const secret = getOtpHmacSecret();
  const payload = `${String(userId)}:${String(phone)}:${String(role)}:${String(purpose)}:${String(otp)}`;
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

/**
 * Constant-time comparison of a stored HMAC hash against a candidate OTP.
 * @param {string} storedHash
 * @param {{ otp: string, userId: string, phone: string, role: string, purpose?: string }} params
 * @returns {boolean}
 */
export function verifyLoginOtpHash(storedHash, params) {
  if (!storedHash || typeof storedHash !== "string") return false;
  const computed = hashLoginOtp(params);
  const a = Buffer.from(storedHash, "hex");
  const b = Buffer.from(computed, "hex");
  if (a.length !== b.length || a.length === 0) return false;
  return crypto.timingSafeEqual(a, b);
}

/**
 * In-memory fixed-window rate limiter (per key).
 * Note: State is per-process and resets on server restart; multi-instance deployments require a shared store (e.g. Redis).
 * @param {string} key
 * @param {number} maxRequests
 * @param {number} windowMs
 * @returns {{ allowed: boolean, retryAfterSeconds: number }}
 */
export function checkRateLimit(key, maxRequests, windowMs) {
  const now = Date.now();
  // Periodic cleanup if map grows
  if (rateLimitStore.size > 5000) {
    for (const [k, entry] of rateLimitStore.entries()) {
      if (now >= entry.resetAt) rateLimitStore.delete(k);
    }
  }

  const existing = rateLimitStore.get(key);
  if (!existing || now >= existing.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= maxRequests) {
    const retryAfterSeconds = Math.max(1, Math.ceil((existing.resetAt - now) / 1000));
    return { allowed: false, retryAfterSeconds };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

/**
 * Clear rate limit store (intended for isolated unit tests).
 */
export function resetRateLimitStore() {
  rateLimitStore.clear();
}
