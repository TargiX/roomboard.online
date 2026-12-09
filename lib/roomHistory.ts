import type { RoomHistoryEntry } from "./canvasRoom.ts";

/**
 * Pure presentation helpers for the in-room revision history chip.
 * Room documents keep a capped audit trail of committed versions
 * (`RoomDocument.history`, newest last); these helpers turn that trail
 * into stable, testable UI labels.
 */

const MINUTE_MS = 60_000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;

/** Compact relative time for a committed revision timestamp. */
export function formatRoomHistoryRelative(updatedAt: number, now: number): string {
  const elapsed = Math.max(0, now - updatedAt);
  if (elapsed < MINUTE_MS) {
    return "just now";
  }
  if (elapsed < HOUR_MS) {
    return `${Math.floor(elapsed / MINUTE_MS)}m ago`;
  }
  if (elapsed < DAY_MS) {
    return `${Math.floor(elapsed / HOUR_MS)}h ago`;
  }
  return new Date(updatedAt).toISOString().slice(0, 10);
}

function pluralize(count: number, singular: string): string {
  return `${count} ${singular}${count === 1 ? "" : "s"}`;
}

/** One-line label for a single committed revision, newest-last entries as stored. */
export function formatRoomHistoryEntry(entry: RoomHistoryEntry, now: number): string {
  const counts = [
    pluralize(entry.itemCount, "card"),
    pluralize(entry.connectionCount, "link"),
    pluralize(entry.commentCount, "comment"),
  ].join(" · ");
  return `v${entry.version} · ${formatRoomHistoryRelative(entry.updatedAt, now)} · ${counts}`;
}

/** The most recent committed revisions, newest first, capped for the popover. */
export function latestRoomHistoryEntries(history: RoomHistoryEntry[] | undefined, limit: number): RoomHistoryEntry[] {
  if (!Array.isArray(history) || history.length === 0 || limit <= 0) {
    return [];
  }
  return history.slice(-limit).reverse();
}
