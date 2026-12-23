import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_LIKE_COUNT,
  LIKE_START_DATE,
  formatLikeCount,
  getAccumulatedDailyGrowth,
  getDailyIncrementForDay,
  getTotalLikeCount,
  readUserLikes,
  writeUserLikes,
} from "../src/utils/likeCounter.js";

test("formatLikeCount formats K and M thresholds cleanly", () => {
  assert.equal(formatLikeCount(0), "0");
  assert.equal(formatLikeCount(999), "999");
  assert.equal(formatLikeCount(1000), "1K");
  assert.equal(formatLikeCount(18600), "18.6K");
  assert.equal(formatLikeCount(100000), "100K");
  assert.equal(formatLikeCount(1000000), "1M");
  assert.equal(formatLikeCount(1500000), "1.5M");
});

test("initial count on start date is 18,600 (18.6K)", () => {
  const startDay = new Date("2026-12-23T10:00:00");
  const total = getTotalLikeCount(0, startDay);
  assert.equal(total, INITIAL_LIKE_COUNT);
  assert.equal(formatLikeCount(total), "18.6K");
});

test("daily growth is deterministic between 250 and 500 and accumulates across dates without changing on same-day refresh", () => {
  for (let d = 1; d <= 30; d += 1) {
    const inc = getDailyIncrementForDay(d);
    assert.ok(inc >= 250 && inc <= 500, `Day ${d} increment ${inc} out of range`);
  }

  const morning = new Date("2026-12-25T08:00:00");
  const night = new Date("2026-12-25T23:55:00");
  const growthMorning = getAccumulatedDailyGrowth(morning, LIKE_START_DATE);
  const growthNight = getAccumulatedDailyGrowth(night, LIKE_START_DATE);

  assert.equal(growthMorning, growthNight);
  assert.equal(
    growthMorning,
    getDailyIncrementForDay(1) + getDailyIncrementForDay(2)
  );

  const day3 = new Date("2026-12-26T09:00:00");
  const growthDay3 = getAccumulatedDailyGrowth(day3, LIKE_START_DATE);
  assert.equal(growthDay3, growthMorning + getDailyIncrementForDay(3));
});

test("user clicks persist in localStorage without adding extra clicks on refresh", () => {
  const store = new Map();
  globalThis.localStorage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
  };

  assert.equal(readUserLikes(), 0);
  writeUserLikes(1);
  writeUserLikes(2);
  writeUserLikes(3);
  assert.equal(readUserLikes(), 3);

  const startDay = new Date("2026-12-23T12:00:00");
  assert.equal(getTotalLikeCount(readUserLikes(), startDay), 18603);
  // Simulated refresh reading persisted value again
  assert.equal(getTotalLikeCount(readUserLikes(), startDay), 18603);
});
