"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  TbCalendarClock,
  TbChevronRight,
  TbCalendarPlus,
  TbTruckDelivery,
  TbTruckReturn,
  TbShieldCheck,
  TbShieldDollar,
  TbAlertTriangle,
  TbClock,
  TbX,
  TbInfoCircle,
  TbCircleX,
} from "react-icons/tb";
import type {
  Rental,
  RentalStatus,
  DepositStatus,
  ShipmentLeg,
  ShipmentLegStatus,
} from "@/lib/rentals/mock";
import { formatINR } from "@/lib/utils";

type Filter = "all" | "upcoming" | "active" | "due-return" | "returned";

const STATUS_COPY: Record<
  RentalStatus,
  { label: string; tone: string; icon: React.ReactNode }
> = {
  upcoming: {
    label: "Upcoming",
    tone: "bg-[#eef2ff] text-[#3730a3]",
    icon: <TbCalendarClock size={14} />,
  },
  active: {
    label: "With you",
    tone: "bg-[#ecfdf5] text-[#047857]",
    icon: <TbTruckDelivery size={14} />,
  },
  "due-return": {
    label: "Due to return",
    tone: "bg-[#fff7ed] text-[#c2410c]",
    icon: <TbAlertTriangle size={14} />,
  },
  returned: {
    label: "Returned",
    tone: "bg-[#f3f3f3] text-ink-muted",
    icon: <TbTruckReturn size={14} />,
  },
  cancelled: {
    label: "Cancelled",
    tone: "bg-[#fef2f2] text-[#b91c1c]",
    icon: <TbAlertTriangle size={14} />,
  },
};

const DEPOSIT_COPY: Record<
  DepositStatus,
  { label: string; tone: string; icon: React.ReactNode }
> = {
  held: {
    label: "Deposit held",
    tone: "text-ink",
    icon: <TbShieldCheck size={14} />,
  },
  "pending-refund": {
    label: "Refund processing",
    tone: "text-[#c2410c]",
    icon: <TbClock size={14} />,
  },
  refunded: {
    label: "Deposit refunded",
    tone: "text-[#047857]",
    icon: <TbShieldCheck size={14} />,
  },
  deducted: {
    label: "Partial deduction",
    tone: "text-[#b91c1c]",
    icon: <TbShieldDollar size={14} />,
  },
};

export function RentalsList({ rentals: initialRentals }: { rentals: Rental[] }) {
  // Local copy so Extend / Cancel can update the UI without a round-trip.
  // Backend wiring would POST to the rental service and re-fetch.
  const [rentals, setRentals] = useState<Rental[]>(initialRentals);
  useEffect(() => setRentals(initialRentals), [initialRentals]);

  const [filter, setFilter] = useState<Filter>("all");
  const [extendingId, setExtendingId] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (filter === "all") return rentals;
    return rentals.filter((r) => r.status === filter);
  }, [rentals, filter]);

  const counts = useMemo(() => {
    const base: Record<Filter, number> = {
      all: rentals.length,
      upcoming: 0,
      active: 0,
      "due-return": 0,
      returned: 0,
    };
    rentals.forEach((r) => {
      if (r.status in base) base[r.status as Filter] += 1;
    });
    return base;
  }, [rentals]);

  const extendingRental = rentals.find((r) => r.id === extendingId) ?? null;
  const cancellingRental = rentals.find((r) => r.id === cancellingId) ?? null;

  const onExtendConfirm = (
    rentalId: string,
    extraDays: number,
    extraFee: number,
  ) => {
    setRentals((rs) =>
      rs.map((r) => {
        if (r.id !== rentalId) return r;
        const newEnd = new Date(r.endDate);
        newEnd.setDate(newEnd.getDate() + extraDays);
        return {
          ...r,
          extended: true,
          extensionDays: (r.extensionDays ?? 0) + extraDays,
          endDate: newEnd.toISOString(),
          rentalFee: r.rentalFee + extraFee,
          // If we were overdue, bringing the end date forward returns us to active.
          status: new Date() <= newEnd ? "active" : r.status,
        };
      }),
    );
    setExtendingId(null);
  };

  const onCancelConfirm = (rentalId: string) => {
    setRentals((rs) =>
      rs.map((r) =>
        r.id === rentalId
          ? { ...r, status: "cancelled", depositStatus: "pending-refund" }
          : r,
      ),
    );
    setCancellingId(null);
  };

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">My Rentals</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Bookings, return dates, extensions and deposit status — all in one place.
        </p>
      </header>

      {/* Filter chips */}
      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            ["all", "All"],
            ["upcoming", "Upcoming"],
            ["active", "With you"],
            ["due-return", "Due to return"],
            ["returned", "Past"],
          ] as [Filter, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={
              "inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-medium transition-colors " +
              (filter === key
                ? "bg-ink text-white"
                : "border border-line text-ink-muted hover:border-ink hover:text-ink")
            }
          >
            {label}
            <span
              className={
                "rounded-full px-1.5 text-[10px] font-semibold " +
                (filter === key
                  ? "bg-white/20 text-white"
                  : "bg-[#f3f3f3] text-ink-muted")
              }
            >
              {counts[key]}
            </span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState filter={filter} />
      ) : (
        <ul className="space-y-4">
          {filtered.map((r) => (
            <li key={r.id}>
              <RentalRow
                rental={r}
                onExtend={() => setExtendingId(r.id)}
                onCancel={() => setCancellingId(r.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {extendingRental && (
        <ExtendRentalModal
          rental={extendingRental}
          onClose={() => setExtendingId(null)}
          onConfirm={(days, fee) => onExtendConfirm(extendingRental.id, days, fee)}
        />
      )}
      {cancellingRental && (
        <CancelRentalModal
          rental={cancellingRental}
          onClose={() => setCancellingId(null)}
          onConfirm={() => onCancelConfirm(cancellingRental.id)}
        />
      )}
    </div>
  );
}

function EmptyState({ filter }: { filter: Filter }) {
  const title =
    filter === "all" ? "No rentals yet" : `Nothing in "${labelFor(filter)}"`;
  return (
    <div className="border border-dashed border-line-strong p-10 text-center">
      <TbCalendarClock size={32} className="mx-auto text-ink-muted" />
      <p className="mt-3 font-serif text-xl text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">
        {filter === "all"
          ? "When you book a rental, it will show up here with its booking, due date and deposit status."
          : "Try a different filter or browse available rentals."}
      </p>
      <Link
        href="/rent"
        className="mt-5 inline-flex bg-ink px-6 py-3 text-xs font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#3a3a3a]"
      >
        Browse Rentals
      </Link>
    </div>
  );
}

export function RentalRow({
  rental,
  onExtend,
  onCancel,
}: {
  rental: Rental;
  onExtend: () => void;
  onCancel: () => void;
}) {
  const status = STATUS_COPY[rental.status];
  const deposit = DEPOSIT_COPY[rental.depositStatus];
  const start = formatDate(rental.startDate);
  const end = formatDate(rental.endDate);
  const dayWord = Math.abs(daysBetween(new Date(), new Date(rental.endDate)));
  const canExtend =
    (rental.status === "active" || rental.status === "due-return") &&
    !rental.extended;

  return (
    <article className="border border-line bg-white p-5 transition-colors hover:border-ink sm:p-6">
      <div className="flex items-start gap-4 sm:gap-6">
        {/* Thumbnail */}
        <Link
          href={`/p/${rental.productId}`}
          className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden bg-surface sm:w-28"
        >
          <Image
            src={rental.productImage}
            alt={rental.productName}
            fill
            sizes="112px"
            className="object-cover"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          {/* Title row */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
                Rental · {rental.id.toUpperCase()}
              </p>
              <h3 className="mt-0.5 font-serif text-lg text-ink sm:text-xl">
                <Link
                  href={`/p/${rental.productId}`}
                  className="hover:text-brand-dark"
                >
                  {rental.productName}
                </Link>
              </h3>
              <p className="mt-0.5 text-xs text-ink-muted">
                Size {rental.size} · {rental.durationDays}-day rental
                {rental.extended && (
                  <span className="ml-1 text-[#c2410c]">
                    · Extended {rental.extensionDays}d
                  </span>
                )}
              </p>
            </div>
            <span
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] " +
                status.tone
              }
            >
              {status.icon}
              {status.label}
            </span>
          </div>

          {/* Timeline + money */}
          <div className="grid grid-cols-1 gap-x-6 gap-y-3 border-t border-line pt-3 sm:grid-cols-3">
            <MetaCell label="Starts">{start}</MetaCell>
            <MetaCell
              label={
                rental.status === "returned"
                  ? "Returned by"
                  : rental.status === "due-return"
                    ? `Overdue by ${dayWord}d`
                    : "Due back"
              }
              highlight={rental.status === "due-return"}
            >
              {end}
            </MetaCell>
            <MetaCell label="Rental fee">{formatINR(rental.rentalFee)}</MetaCell>
          </div>

          {/* Deposit status */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
            <div className="flex items-center gap-2 text-sm">
              <span className={"inline-flex items-center gap-1.5 " + deposit.tone}>
                {deposit.icon}
                <span className="font-semibold">{deposit.label}</span>
              </span>
              <span className="text-ink-muted">· {formatINR(rental.deposit)}</span>
              {rental.depositStatus === "deducted" &&
                rental.depositDeductedAmount && (
                  <span className="text-xs text-[#b91c1c]">
                    (−{formatINR(rental.depositDeductedAmount)})
                  </span>
                )}
            </div>

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2">
              {canExtend && (
                <button
                  type="button"
                  onClick={onExtend}
                  className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-white"
                >
                  <TbCalendarPlus size={13} />
                  Extend
                </button>
              )}
              {rental.status === "upcoming" && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:border-[#b91c1c] hover:text-[#b91c1c]"
                >
                  <TbCircleX size={13} />
                  Cancel
                </button>
              )}
              {rental.status === "due-return" && (
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 bg-[#c2410c] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-[#9a3412]"
                >
                  <TbTruckReturn size={13} />
                  Schedule pickup
                </button>
              )}
              {/* SOW R03 — raise a ticket pre-linked to this rental */}
              <Link
                href={`/support?rentalId=${rental.id}&category=rental&subject=${encodeURIComponent(`Help with rental ${rental.id.toUpperCase()}`)}#raise`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted hover:text-ink"
              >
                Report issue
              </Link>
              <Link
                href={`/account/rentals/${rental.id}`}
                className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted hover:text-ink"
              >
                Details
                <TbChevronRight size={13} />
              </Link>
            </div>
          </div>

          {/* Deduction note */}
          {rental.depositStatus === "deducted" &&
            rental.depositDeductedReason && (
              <p className="rounded-md bg-[#fef2f2] px-3 py-2 text-xs text-[#991b1b]">
                <span className="font-semibold">Note:</span>{" "}
                {rental.depositDeductedReason}
              </p>
            )}

          {/* SOW R01 — two-leg shipment tracking. Rentals ship out, then
              ship back; each has its own courier + AWB + status. */}
          {(rental.outboundShipment || rental.returnShipment) && (
            <div className="grid grid-cols-1 gap-3 border-t border-line pt-3 sm:grid-cols-2">
              <ShipmentLegRow
                direction="out"
                leg={rental.outboundShipment}
              />
              <ShipmentLegRow
                direction="in"
                leg={rental.returnShipment}
                placeholderLabel={
                  rental.status === "active" || rental.status === "due-return"
                    ? "Return label issued at pickup"
                    : "Return not yet scheduled"
                }
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

const LEG_STATUS_COPY: Record<ShipmentLegStatus, { label: string; tone: string }> = {
  pending: { label: "Awaiting pickup", tone: "text-ink-muted" },
  "in-transit": { label: "In transit", tone: "text-[#3730a3]" },
  "out-for-delivery": { label: "Out for delivery", tone: "text-[#3730a3]" },
  delivered: { label: "Delivered", tone: "text-[#047857]" },
  failed: { label: "Delivery failed", tone: "text-[#b91c1c]" },
};

function ShipmentLegRow({
  direction,
  leg,
  placeholderLabel,
}: {
  direction: "out" | "in";
  leg?: ShipmentLeg;
  placeholderLabel?: string;
}) {
  const Icon = direction === "out" ? TbTruckDelivery : TbTruckReturn;
  const legLabel = direction === "out" ? "Outbound" : "Return";

  if (!leg) {
    return (
      <div className="flex items-start gap-2 text-xs text-ink-muted">
        <Icon size={16} className="mt-0.5 shrink-0" />
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em]">
            {legLabel}
          </p>
          <p className="mt-0.5 italic text-ink-subtle">
            {placeholderLabel ?? "Not yet scheduled"}
          </p>
        </div>
      </div>
    );
  }

  const status = LEG_STATUS_COPY[leg.status];
  return (
    <div className="flex items-start gap-2 text-xs">
      <Icon size={16} className="mt-0.5 shrink-0 text-ink" />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-ink-muted">
            {legLabel} · {leg.courier}
          </p>
          <span
            className={"text-[10px] font-semibold uppercase tracking-[0.15em] " + status.tone}
          >
            {status.label}
          </span>
        </div>
        <p className="mt-0.5 font-mono text-[11px] text-ink">AWB {leg.awb}</p>
        {leg.trackingUrl && (
          <a
            href={leg.trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-0.5 inline-block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted underline-offset-2 hover:text-ink hover:underline"
          >
            Track
          </a>
        )}
      </div>
    </div>
  );
}

function MetaCell({
  label,
  highlight = false,
  children,
}: {
  label: string;
  highlight?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p
        className={
          "text-[10px] font-semibold uppercase tracking-[0.2em] " +
          (highlight ? "text-[#c2410c]" : "text-ink-muted")
        }
      >
        {label}
      </p>
      <p
        className={
          "mt-0.5 text-sm " + (highlight ? "font-semibold text-[#c2410c]" : "text-ink")
        }
      >
        {children}
      </p>
    </div>
  );
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function daysBetween(a: Date, b: Date): number {
  const ms = a.setHours(0, 0, 0, 0) - b.setHours(0, 0, 0, 0);
  return Math.round(ms / (1000 * 60 * 60 * 24));
}

function labelFor(f: Filter): string {
  switch (f) {
    case "upcoming":
      return "Upcoming";
    case "active":
      return "With you";
    case "due-return":
      return "Due to return";
    case "returned":
      return "Past";
    default:
      return "All";
  }
}

/* ─────────── Extend rental modal ─────────── */

const EXTENSION_OPTIONS: { days: number; label: string }[] = [
  { days: 1, label: "1 day" },
  { days: 2, label: "2 days" },
  { days: 3, label: "3 days" },
];

// Mocked per-day extension fee. Real impl reads from the piece's rental schedule.
function extensionFeePerDay(rental: Rental): number {
  const perDay = Math.round(rental.rentalFee / rental.durationDays);
  // Small loyalty discount on extensions to make the offer attractive.
  return Math.round(perDay * 0.85);
}

// Mocked availability check — in production this calls the booking ledger
// to confirm no other customer is holding the piece for the requested days.
function isPieceAvailableFor(rental: Rental, extraDays: number): boolean {
  // For the mock: pretend rnt_003 (the already-extended piece) is popular and
  // 3-day extensions are blocked.
  if (rental.id === "rnt_003" && extraDays === 3) return false;
  return true;
}

function ModalShell({
  children,
  onClose,
  ariaLabel,
}: {
  children: React.ReactNode;
  onClose: () => void;
  ariaLabel: string;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[16px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f3f3f3]"
        >
          <TbX size={16} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function ExtendRentalModal({
  rental,
  onClose,
  onConfirm,
}: {
  rental: Rental;
  onClose: () => void;
  onConfirm: (days: number, fee: number) => void;
}) {
  const [selectedDays, setSelectedDays] = useState<number>(1);
  const feePerDay = extensionFeePerDay(rental);
  const extraFee = feePerDay * selectedDays;
  const currentEnd = new Date(rental.endDate);
  const newEnd = new Date(currentEnd);
  newEnd.setDate(newEnd.getDate() + selectedDays);
  const available = isPieceAvailableFor(rental, selectedDays);

  return (
    <ModalShell onClose={onClose} ariaLabel="Extend rental">
      <div className="p-6 sm:p-7">
        <header className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#eef2ff] text-[#3730a3]">
            <TbCalendarPlus size={20} />
          </span>
          <div>
            <h2 className="font-serif text-xl text-ink">Extend your rental</h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {rental.productName} · Size {rental.size}
            </p>
          </div>
        </header>

        <p className="mt-5 text-sm text-ink-muted">
          Keep this piece a little longer. Extensions are confirmed only if
          nobody else has booked the piece for your new dates.
        </p>

        <fieldset className="mt-5">
          <legend className="mb-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
            How many extra days?
          </legend>
          <div className="grid grid-cols-3 gap-2">
            {EXTENSION_OPTIONS.map((opt) => {
              const isActive = selectedDays === opt.days;
              return (
                <button
                  key={opt.days}
                  type="button"
                  onClick={() => setSelectedDays(opt.days)}
                  className={
                    "rounded-[10px] border py-2.5 text-sm font-semibold transition-colors " +
                    (isActive
                      ? "border-ink bg-ink text-white"
                      : "border-line text-ink hover:border-ink")
                  }
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex items-center justify-between text-ink-muted">
            <dt>Current return date</dt>
            <dd className="text-ink">{formatDate(rental.endDate)}</dd>
          </div>
          <div className="flex items-center justify-between font-semibold text-ink">
            <dt>New return date</dt>
            <dd>{formatDate(newEnd.toISOString())}</dd>
          </div>
          <div className="flex items-center justify-between text-ink-muted">
            <dt>Extension fee ({selectedDays}d × {formatINR(feePerDay)})</dt>
            <dd className="font-semibold text-ink">{formatINR(extraFee)}</dd>
          </div>
        </dl>

        {!available && (
          <p className="mt-4 flex items-start gap-2 rounded-md bg-[#fff7ed] p-3 text-xs text-[#c2410c]">
            <TbInfoCircle size={14} className="mt-0.5 shrink-0" />
            This piece is already booked for part of your extension window. Try a
            shorter extension or return on time.
          </p>
        )}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
          >
            Not now
          </button>
          <button
            type="button"
            disabled={!available}
            onClick={() => onConfirm(selectedDays, extraFee)}
            style={{ fontFamily: "var(--font-raleway)" }}
            className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-[#d4d4d4]"
          >
            Confirm extension
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

/* ─────────── Cancel rental modal ─────────── */

// SOW: "cancel within policy". Policy mirrors the standard rental window —
// the closer to the pickup date, the smaller the rental-fee refund. Deposit
// is always refundable in full since nothing has shipped.
function refundForCancellation(rental: Rental): {
  rentalRefundPct: number;
  depositRefund: number;
  note: string;
} {
  const start = new Date(rental.startDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  start.setHours(0, 0, 0, 0);
  const daysToStart = Math.round(
    (start.getTime() - today.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (daysToStart >= 7) {
    return {
      rentalRefundPct: 100,
      depositRefund: rental.deposit,
      note: "Full rental refund — more than 7 days before pickup.",
    };
  }
  if (daysToStart >= 3) {
    return {
      rentalRefundPct: 50,
      depositRefund: rental.deposit,
      note: "50% rental refund — cancelling 3–6 days before pickup.",
    };
  }
  return {
    rentalRefundPct: 0,
    depositRefund: rental.deposit,
    note: "No rental refund — cancelling within 48h of pickup. Deposit is still fully returned.",
  };
}

export function CancelRentalModal({
  rental,
  onClose,
  onConfirm,
}: {
  rental: Rental;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const policy = refundForCancellation(rental);
  const rentalRefund = Math.round((rental.rentalFee * policy.rentalRefundPct) / 100);
  const totalRefund = rentalRefund + policy.depositRefund;

  return (
    <ModalShell onClose={onClose} ariaLabel="Cancel rental">
      <div className="p-6 sm:p-7">
        <header className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fef2f2] text-[#b91c1c]">
            <TbCircleX size={20} />
          </span>
          <div>
            <h2 className="font-serif text-xl text-ink">Cancel this rental?</h2>
            <p className="mt-0.5 text-xs text-ink-muted">
              {rental.productName} · Size {rental.size}
            </p>
          </div>
        </header>

        <p className="mt-5 text-sm text-ink-muted">{policy.note}</p>

        <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex items-center justify-between text-ink-muted">
            <dt>Rental fee ({policy.rentalRefundPct}% refund)</dt>
            <dd className="text-ink">
              {policy.rentalRefundPct > 0 ? `+${formatINR(rentalRefund)}` : formatINR(0)}
            </dd>
          </div>
          <div className="flex items-center justify-between text-ink-muted">
            <dt>Refundable deposit</dt>
            <dd className="text-ink">+{formatINR(policy.depositRefund)}</dd>
          </div>
          <div className="flex items-center justify-between border-t border-line pt-3 font-semibold text-ink">
            <dt>Refund total</dt>
            <dd>{formatINR(totalRefund)}</dd>
          </div>
        </dl>

        <p className="mt-4 text-[11px] text-ink-muted">
          Refunds process to your original payment method within 3 working days.
        </p>

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
          >
            Keep rental
          </button>
          <button
            type="button"
            onClick={onConfirm}
            style={{ fontFamily: "var(--font-raleway)" }}
            className="inline-flex items-center justify-center gap-2 bg-[#b91c1c] px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#991b1b]"
          >
            Cancel rental
          </button>
        </div>
      </div>
    </ModalShell>
  );
}
