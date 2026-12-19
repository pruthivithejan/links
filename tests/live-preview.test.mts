import assert from "node:assert/strict";

import { test } from "vite-plus/test";

import {
  parseActivity,
  parseXCounts,
} from "../src/features/link-previews/live-data.ts";

test("activity sorts days, excludes future days, and preserves zero totals", () => {
  const result = parseActivity(
    {
      contributions: [
        { count: 2, date: "2026-02-03", level: 1 },
        { count: 0, date: "2026-02-01", level: 0 },
        { count: 1, date: "2026-02-04", level: 2 },
        { count: 1, date: "2026-02-02", level: 8 },
      ],
      total: { 2026: 0 },
    },
    "2026-02-03"
  );

  assert.deepEqual(result, {
    days: [
      { count: 0, date: "2026-02-01", level: 0 },
      { count: 2, date: "2026-02-03", level: 1 },
    ],
    total: 0,
    year: "2026",
  });
  assert.equal(
    parseActivity({ contributions: [], total: {} }, "2026-02-03"),
    undefined
  );
});

test("X counts preserve zeros and ignore malformed fields", () => {
  assert.deepEqual(parseXCounts({ user: { followers: 0, following: -1 } }), {
    followers: 0,
    following: undefined,
  });
  assert.equal(parseXCounts({ error: "unavailable" }), undefined);
});
