"use client";

import { useState } from "react";
import { formatDateLong } from "@/lib/reservations";

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

const monthKey = (date: string) => date.slice(0, 7); // YYYY-MM

function shiftMonth(key: string, by: number): string {
  const [y, m] = key.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + by, 1));
  return d.toISOString().slice(0, 7);
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(Date.UTC(y, m - 1, 1)),
  );
}

/** All days of a month as YYYY-MM-DD, plus how many blank cells precede day 1 (weeks start Monday). */
function monthGrid(key: string): { lead: number; days: string[] } {
  const [y, m] = key.split("-").map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const count = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const lead = (first.getUTCDay() + 6) % 7;
  const days = Array.from({ length: count }, (_, i) => `${key}-${String(i + 1).padStart(2, "0")}`);
  return { lead, days };
}

type Props = {
  /** Every date inside the booking window, in order (the first is today). */
  dates: string[];
  /** Dates that still have at least one table time. */
  isAvailable: (date: string) => boolean;
  selected: string | null;
  onSelect: (date: string) => void;
};

/** Month-view calendar limited to the booking window, with previous/next month controls. */
export function BookingCalendar({ dates, isAvailable, selected, onSelect }: Props) {
  const today = dates[0];
  const firstMonth = monthKey(dates[0]);
  const lastMonth = monthKey(dates[dates.length - 1]);
  const inWindow = new Set(dates);
  const [view, setView] = useState(() => (selected && inWindow.has(selected) ? monthKey(selected) : firstMonth));

  const { lead, days } = monthGrid(view);
  const canPrev = view > firstMonth;
  const canNext = view < lastMonth;

  return (
    <div className="max-w-md border border-ink/15 bg-cream p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setView(shiftMonth(view, -1))}
          disabled={!canPrev}
          aria-label="Previous month"
          className="grid size-9 place-items-center rounded-full border border-ink/20 transition-colors enabled:hover:border-ink disabled:opacity-25"
        >
          <Chevron direction="left" />
        </button>
        <p className="font-display text-base font-black uppercase" aria-live="polite">
          {monthLabel(view)}
        </p>
        <button
          type="button"
          onClick={() => setView(shiftMonth(view, 1))}
          disabled={!canNext}
          aria-label="Next month"
          className="grid size-9 place-items-center rounded-full border border-ink/20 transition-colors enabled:hover:border-ink disabled:opacity-25"
        >
          <Chevron direction="right" />
        </button>
      </div>

      <div className="mt-4 grid grid-cols-7 text-center" aria-hidden="true">
        {WEEKDAYS.map((d) => (
          <span key={d} className="eyebrow py-1 text-ink/50">
            {d.slice(0, 2)}
          </span>
        ))}
      </div>

      <div className="mt-1 grid grid-cols-7 gap-1" role="group" aria-label={monthLabel(view)}>
        {Array.from({ length: lead }, (_, i) => (
          <span key={`blank-${i}`} />
        ))}
        {days.map((d) => {
          const bookable = inWindow.has(d) && isAvailable(d);
          const isSelected = d === selected;
          const isToday = d === today;
          return (
            <button
              key={d}
              type="button"
              disabled={!bookable}
              onClick={() => onSelect(d)}
              aria-pressed={isSelected}
              aria-label={`${formatDateLong(d)}${bookable ? "" : ", unavailable"}`}
              className={`relative aspect-square text-sm font-medium tabular-nums transition-colors disabled:cursor-default disabled:text-ink/20 ${
                isSelected
                  ? "bg-ember text-cream"
                  : "text-ink enabled:hover:bg-ink enabled:hover:text-cream"
              }`}
            >
              {Number(d.slice(8))}
              {isToday && (
                <span
                  aria-hidden="true"
                  className={`absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full ${
                    isSelected ? "bg-cream" : "bg-ember"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg viewBox="0 0 16 16" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d={direction === "left" ? "M10 3 5 8l5 5" : "M6 3l5 5-5 5"} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
