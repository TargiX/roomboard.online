import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { RoomHistoryEntry } from "../lib/canvasRoom.ts";
import { formatRoomHistoryEntry, formatRoomHistoryRelative, latestRoomHistoryEntries } from "../lib/roomHistory.ts";

const NOW = 1_700_000_000_000;
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;

function entry(overrides: Partial<RoomHistoryEntry> = {}): RoomHistoryEntry {
  return {
    version: 7,
    updatedAt: NOW - 2 * MINUTE,
    itemCount: 8,
    connectionCount: 3,
    commentCount: 5,
    ...overrides,
  };
}

describe("Room revision history relative time", () => {
  it("reports fresh commits as just now", () => {
    assert.equal(formatRoomHistoryRelative(NOW - 5_000, NOW), "just now");
    assert.equal(formatRoomHistoryRelative(NOW, NOW), "just now");
  });

  it("buckets sub-hour commits into minutes", () => {
    assert.equal(formatRoomHistoryRelative(NOW - MINUTE, NOW), "1m ago");
    assert.equal(formatRoomHistoryRelative(NOW - 42 * MINUTE, NOW), "42m ago");
  });

  it("buckets sub-day commits into hours", () => {
    assert.equal(formatRoomHistoryRelative(NOW - HOUR, NOW), "1h ago");
    assert.equal(formatRoomHistoryRelative(NOW - 5 * HOUR, NOW), "5h ago");
  });

  it("falls back to an ISO date beyond a day", () => {
    assert.equal(
      formatRoomHistoryRelative(NOW - 3 * 24 * HOUR, NOW),
      new Date(NOW - 3 * 24 * HOUR).toISOString().slice(0, 10),
    );
  });

  it("never reports a future timestamp as negative", () => {
    assert.equal(formatRoomHistoryRelative(NOW + 10 * MINUTE, NOW), "just now");
  });
});

describe("Room revision history entry label", () => {
  it("singularizes exactly one of each count", () => {
    const label = formatRoomHistoryEntry(entry({ itemCount: 1, connectionCount: 1, commentCount: 1 }), NOW);
    assert.equal(label, "v7 · 2m ago · 1 card · 1 link · 1 comment");
  });

  it("pluralizes counts above one", () => {
    const label = formatRoomHistoryEntry(entry(), NOW);
    assert.equal(label, "v7 · 2m ago · 8 cards · 3 links · 5 comments");
  });
});

describe("Latest room history entries", () => {
  const trail = [entry({ version: 1 }), entry({ version: 2 }), entry({ version: 3 })];

  it("returns the newest entries first", () => {
    assert.deepEqual(
      latestRoomHistoryEntries(trail, 2).map((e) => e.version),
      [3, 2],
    );
  });

  it("caps the tail without reordering", () => {
    assert.equal(
      latestRoomHistoryEntries(trail, 10)
        .map((e) => e.version)
        .join(","),
      "3,2,1",
    );
  });

  it("is empty for absent, empty, or invalid limits", () => {
    assert.deepEqual(latestRoomHistoryEntries(undefined, 5), []);
    assert.deepEqual(latestRoomHistoryEntries([], 5), []);
    assert.deepEqual(latestRoomHistoryEntries(trail, 0), []);
    assert.deepEqual(latestRoomHistoryEntries(trail, -1), []);
  });
});
