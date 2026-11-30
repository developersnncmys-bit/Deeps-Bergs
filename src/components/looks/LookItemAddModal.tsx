"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { TbCalendarEvent, TbX } from "react-icons/tb";
import type { Product } from "@/lib/types";
import { formatINR, formatSize } from "@/lib/utils";

export type LookItemAddResult = {
  size: string;
  rentalStartISO?: string;
  rentalDuration?: 3 | 5 | 7;
};

/**
 * Per-item confirmation modal for adding a single look piece to the bag.
 * - Buy items: size picker (if the product has multiple sizes).
 * - Rent items: size picker + date + duration pills.
 *
 * Used instead of silently auto-picking so the user never ends up with a
 * cart item missing a required field.
 */
export function LookItemAddModal({
  open,
  product,
  mode,
  onClose,
  onConfirm,
}: {
  open: boolean;
  product: Product | null;
  mode: "buy" | "rent";
  onClose: () => void;
  onConfirm: (r: LookItemAddResult) => void;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const inStockSizes = useMemo(() => {
    if (!product) return [] as string[];
    return Array.from(
      new Set(product.variants.filter((v) => v.inStock).map((v) => v.size)),
    );
  }, [product]);

  const [size, setSize] = useState<string>("");
  const [startISO, setStartISO] = useState("");
  const [duration, setDuration] = useState<3 | 5 | 7>(3);

  // Reset state each time the modal reopens for a new product.
  useEffect(() => {
    if (!open || !product) return;
    setSize(inStockSizes[0] ?? product.variants[0]?.size ?? "Free");
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 2);
    setStartISO(d.toISOString().slice(0, 10));
    setDuration(3);
  }, [open, product, inStockSizes]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || !mounted || !product) return null;

  const price =
    mode === "rent"
      ? product.rentalPricing?.find((t) => t.durationDays === duration)
          ?.price ??
        product.rentalPricing?.[0]?.price ??
        0
      : product.price ?? 0;

  const canConfirm =
    size && (mode === "buy" || (mode === "rent" && startISO));

  const confirm = () => {
    if (!canConfirm) return;
    if (mode === "rent") {
      onConfirm({ size, rentalStartISO: startISO, rentalDuration: duration });
    } else {
      onConfirm({ size });
    }
  };

  const todayISO = (() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d.toISOString().slice(0, 10);
  })();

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

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Add ${product.name} to bag`}
      onClick={onClose}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-[18px] bg-white shadow-2xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-5">
          <div className="flex min-w-0 items-center gap-4">
            <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-[8px] bg-surface">
              <Image
                src={product.images[0]}
                alt=""
                fill
                sizes="56px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-dark">
                {mode === "rent" ? "Rent this piece" : "Buy this piece"}
              </p>
              <h2 className="mt-0.5 line-clamp-1 font-serif text-lg text-ink">
                {product.name}
              </h2>
              <p className="text-xs text-ink-muted">
                {mode === "rent"
                  ? `From ${formatINR(price)} · ${duration} days`
                  : formatINR(price)}
              </p>
            </div>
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
          {/* Size picker — always shown; if only one size, render disabled */}
          {inStockSizes.length > 0 && (
            <div>
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Size
              </p>
              <div className="flex flex-wrap gap-2">
                {inStockSizes.map((s) => {
                  const active = size === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSize(s)}
                      aria-pressed={active}
                      className={
                        "min-w-12 rounded-full border px-4 py-2 text-sm font-semibold transition-colors " +
                        (active
                          ? "border-ink bg-ink text-white"
                          : "border-ink text-ink hover:bg-ink hover:text-white")
                      }
                    >
                      {formatSize(s)}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Rental date + duration (only for rent mode) */}
          {mode === "rent" && (
            <>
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

              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Duration
                </p>
                <div className="flex gap-2">
                  {([3, 5, 7] as const).map((d) => {
                    const available = product.rentalPricing?.some(
                      (t) => t.durationDays === d,
                    );
                    if (!available) return null;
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

              {start && end && (
                <div className="rounded-xl bg-bg px-4 py-3 text-sm text-ink">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                      Rental window
                    </span>
                    <span className="font-semibold">{duration} days</span>
                  </div>
                  <p className="mt-1">
                    {fmt(start)} <span className="text-ink-subtle">→</span>{" "}
                    {fmt(end)}
                  </p>
                  {product.rentalDeposit != null && (
                    <p className="mt-1 text-[11px] text-ink-muted">
                      Refundable deposit{" "}
                      <span className="font-semibold text-ink">
                        {formatINR(product.rentalDeposit)}
                      </span>{" "}
                      — released within 3 working days of return.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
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
            disabled={!canConfirm}
            onClick={confirm}
            className={
              "flex-1 rounded-full py-3 text-sm font-semibold text-white transition-colors " +
              (canConfirm
                ? "bg-ink hover:bg-brand-dark"
                : "cursor-not-allowed bg-line-strong")
            }
          >
            Add to bag
          </button>
        </footer>
      </div>
    </div>,
    document.body,
  );
}
