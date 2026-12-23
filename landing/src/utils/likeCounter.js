export const INITIAL_LIKE_COUNT = 18600;
export const LIKE_START_DATE = "2026-12-23";
export const USER_LIKES_STORAGE_KEY = "jap_user_like_clicks";

/**
 * Deterministic daily increment between 250 and 500 (inclusive) for a given day index (>= 1).
 */
export function getDailyIncrementForDay(dayIndex) {
  if (!Number.isFinite(dayIndex) || dayIndex <= 0) return 0;
  const hash = ((Math.floor(dayIndex) * 2654435761) >>> 0) % 251;
  return 250 + hash;
}

/**
 * Parse a YYYY-MM-DD date string into UTC midnight milliseconds.
 */
function parseDateToUtcMidnight(dateStr) {
  const [y, m, d] = String(dateStr).split("-").map(Number);
  if (!y || !m || !d) return NaN;
  return Date.UTC(y, m - 1, d);
}

/**
 * Compute accumulated deterministic daily growth from LIKE_START_DATE to currentDate.
 * Same calendar day always returns the same accumulated value (does not re-add on refresh).
 */
export function getAccumulatedDailyGrowth(
  currentDate = new Date(),
  startDateStr = LIKE_START_DATE
) {
  const startUtc = parseDateToUtcMidnight(startDateStr);
  if (!Number.isFinite(startUtc)) return 0;

  const d = currentDate instanceof Date ? currentDate : new Date(currentDate);
  if (Number.isNaN(d.getTime())) return 0;

  const currentUtc = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
  const daysElapsed = Math.floor((currentUtc - startUtc) / 86400000);
  if (daysElapsed <= 0) return 0;

  let totalGrowth = 0;
  for (let day = 1; day <= daysElapsed; day += 1) {
    totalGrowth += getDailyIncrementForDay(day);
  }
  return totalGrowth;
}

/**
 * Total displayed likes = initial base + accumulated daily growth + persisted user clicks.
 */
export function getTotalLikeCount(userLikes = 0, currentDate = new Date()) {
  const safeUserLikes =
    Number.isFinite(userLikes) && userLikes > 0 ? Math.floor(userLikes) : 0;
  return INITIAL_LIKE_COUNT + getAccumulatedDailyGrowth(currentDate) + safeUserLikes;
}

/**
 * Format counts as 1K, 18.6K, 100K, 1M, 1.5M, etc.
 */
export function formatLikeCount(count) {
  const num = Number(count);
  if (!Number.isFinite(num) || num < 0) return "0";

  if (num >= 1_000_000) {
    const val = (num / 1_000_000).toFixed(1).replace(/\.0$/, "");
    return `${val}M`;
  }
  if (num >= 1_000) {
    const val = (num / 1_000).toFixed(1).replace(/\.0$/, "");
    return `${val}K`;
  }
  return String(Math.floor(num));
}

export function readUserLikes() {
  if (typeof localStorage === "undefined") return 0;
  try {
    const raw = localStorage.getItem(USER_LIKES_STORAGE_KEY);
    const parsed = Number.parseInt(raw || "0", 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function writeUserLikes(count) {
  if (typeof localStorage === "undefined") return;
  try {
    const safe = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
    localStorage.setItem(USER_LIKES_STORAGE_KEY, String(safe));
  } catch {
    // ignore storage errors
  }
}
