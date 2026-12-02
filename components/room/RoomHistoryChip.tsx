"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { RoomHistoryEntry } from "@/lib/canvasRoom";
import { formatRoomHistoryEntry, latestRoomHistoryEntries } from "@/lib/roomHistory";

const VISIBLE_ENTRIES = 12;

type RoomHistoryChipProps = {
  history: RoomHistoryEntry[];
};

/**
 * Interactive successor of the static `rev vN` chip: click to inspect the
 * most recent committed room revisions without leaving the canvas.
 */
export function RoomHistoryChip({ history }: RoomHistoryChipProps) {
  const [open, setOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(0);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const popoverId = useId();
  const entries = latestRoomHistoryEntries(history, VISIBLE_ENTRIES);

  useEffect(() => {
    if (!open) {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  if (entries.length === 0) {
    return null;
  }

  const latest = history[history.length - 1];

  return (
    <div className="rb-history" ref={containerRef}>
      <button
        aria-controls={popoverId}
        aria-expanded={open}
        className="rb-coords__chip rb-history__trigger"
        onClick={() => {
          if (!open) {
            setOpenedAt(Date.now());
          }
          setOpen((value) => !value);
        }}
        title={`${history.length} committed revisions — click to inspect`}
        type="button"
      >
        <span className="rb-coords__label">rev</span>v{latest.version}
      </button>
      {open && (
        <div className="rb-history__popover" id={popoverId} role="group" aria-label="Committed room revisions">
          <ul className="rb-history__list">
            {entries.map((entry) => (
              <li key={entry.version} className="rb-history__row">
                {formatRoomHistoryEntry(entry, openedAt)}
              </li>
            ))}
          </ul>
          {history.length > entries.length && (
            <p className="rb-history__more">Older revisions live on in the decision record export.</p>
          )}
        </div>
      )}
    </div>
  );
}
