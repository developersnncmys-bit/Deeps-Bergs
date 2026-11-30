"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { TbCalendarEvent, TbX } from "react-icons/tb";

export type RentalWindow = {
  startISO: string;
  durationDays: 3 | 5 | 7;
};

/**
 * SOW B01 — "Adding a whole look with rental items asks for dates once and
 * applies them to all rental items". One date picker, one duration picker,
 * one confirm. The caller fans the chosen window out to every rental item
 * in the look.
 */
export function LookDateModal({
  open,
  lookName,
  rentalCount,
  onClose,
  onConfirm,
}: {
  open: boolean;
  lookName: string;
  rentalCount: number;
  onClose: () => void;
  onConfirm: (w: RentalWindow) => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  // Default start = 2 days from today (SOW A tip — arrive early).
  const [startISO, setStartISO] = useState("");
  const [duration, setDuration] = useState<3 | 5 | 7>(3);

  // Reset state each time the modal opens.
  useEffect(() => {
    if (!open) return;
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 2);
    setStartISO(d.toISOString().slice(0, 10));
    setDuration(3);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !mounted) return null;

  const start = startISO ? new Date(startISO) : null;
  const end = start
    ? new Date(start.getTime() + duration * 24 * 60 * 60 * 1000)
    : null;
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const todayISO = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  })();

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pick rental dates for the look"
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-[18px] bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-dark">
              One date for the whole look
            </p>
            <h2 className="mt-1 font-serif text-xl text-ink">
              When are you wearing {lookName}?
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Covers {rentalCount} rental {rentalCount === 1 ? "piece" : "pieces"} in
              this look — same window on every piece.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-ink hover:bg-bg"
          >
            <TbX size={18} />
          </button>
        </header>

        <div className="flex flex-col gap-6 px-6 py-6">
          {/* Start date */}
          <label className="block">
            <span className="mb-2 block text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Start date
            </span>
            <div className="relative">
              <TbCalendarEvent
                size={18}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted"
              />
              <input
                type="date"
                value={startISO}
                min={todayISO}
                onChange={(e) => setStartISO(e.target.value)}
                className="w-full border border-line-strong bg-white py-3 pl-10 pr-3 text-sm text-ink outline-none focus:border-ink"
                style={{ outline: "none", boxShadow: "none" }}
              />
            </div>
          </label>

          {/* Duration */}
          <div>
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
              Duration
            </p>
            <div className="flex gap-2">
              {([3, 5, 7] as const).map((d) => {
                const active = duration === d;
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    className={
                      "flex-1 rounded-full border py-2.5 text-sm font-semibold transition-colors " +
                      (active
                        ? "border-ink bg-ink text-white"
                        : "border-ink text-ink hover:bg-ink hover:text-white")
                    }
                  >
                    {d} days
                  </button>
                );
              })}
            </div>
          </div>

          {/* Window preview */}
          {start && end && (
            <div className="rounded-xl bg-bg px-4 py-3 text-sm text-ink">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                  Your window
                </span>
                <span className="font-semibold">{duration} days</span>
              </div>
              <p className="mt-1">
                {fmt(start)} <span className="text-ink-subtle">→</span> {fmt(end)}
              </p>
              <p className="mt-1 text-[11px] text-ink-muted">
                Shipped to arrive 1 day before start. Pickup on the return date.
              </p>
            </div>
          )}

          <p className="text-[11px] leading-relaxed text-ink-muted">
            We&apos;ll add each piece in its first in-stock size. You can
            change sizes in your bag before checkout.
          </p>
        </div>

        <footer className="flex items-center gap-3 border-t border-line px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-full border border-ink py-3 text-sm font-semibold text-ink transition-colors hover:bg-bg"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!startISO}
            onClick={() => onConfirm({ startISO, durationDays: duration })}
            className={
              "flex-1 rounded-full py-3 text-sm font-semibold text-white transition-colors " +
              (startISO
                ? "bg-ink hover:bg-brand-dark"
                : "cursor-not-allowed bg-line-strong")
            }
          >
            Add look to bag
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
