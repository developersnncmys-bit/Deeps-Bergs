"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { TbArrowLeft } from "react-icons/tb";
import type { Rental } from "@/lib/rentals/mock";
import { loadRentals } from "@/lib/rentals/mock";
import {
  RentalRow,
  ExtendRentalModal,
  CancelRentalModal,
} from "@/components/account/RentalsList";

export function RentalDetailClient({ id }: { id: string }) {
  const [rental, setRental] = useState<Rental | null | undefined>(undefined);
  const [extending, setExtending] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    const found = loadRentals().find((r) => r.id === id);
    setRental(found ?? null);
  }, [id]);

  if (rental === undefined) {
    return (
      <div className="px-6 py-16">
        <div className="h-6 w-40 animate-pulse rounded bg-line" />
      </div>
    );
  }

  if (rental === null) {
    return (
      <div className="px-6 py-16 text-center">
        <p className="font-serif text-2xl text-ink">Rental not found</p>
        <p className="mt-2 text-sm text-ink-muted">
          It may have been removed, or the link is incorrect.
        </p>
        <Link
          href="/account/rentals"
          className="mt-5 inline-flex bg-ink px-6 py-3 text-xs font-bold uppercase tracking-[0.22em] text-white hover:bg-[#3a3a3a]"
        >
          Back to rentals
        </Link>
      </div>
    );
  }

  const onExtendConfirm = (days: number) => {
    setRental((r) => {
      if (!r) return r;
      const newEnd = new Date(r.endDate);
      newEnd.setDate(newEnd.getDate() + days);
      return {
        ...r,
        extended: true,
        extensionDays: (r.extensionDays ?? 0) + days,
        endDate: newEnd.toISOString(),
        status: new Date() <= newEnd ? "active" : r.status,
      };
    });
    setExtending(false);
  };

  const onCancelConfirm = () => {
    setRental((r) =>
      r ? { ...r, status: "cancelled", depositStatus: "pending-refund" } : r,
    );
    setCancelling(false);
  };

  return (
    <div>
      <Link
        href="/account/rentals"
        className="mb-4 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted hover:text-ink"
      >
        <TbArrowLeft size={14} />
        All rentals
      </Link>

      <header className="mb-6">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">
          Rental {rental.id.toUpperCase()}
        </h1>
        <p className="mt-1 text-sm text-ink-muted">
          Booking, shipment and deposit status for this piece.
        </p>
      </header>

      <RentalRow
        rental={rental}
        onExtend={() => setExtending(true)}
        onCancel={() => setCancelling(true)}
      />

      {extending && (
        <ExtendRentalModal
          rental={rental}
          onClose={() => setExtending(false)}
          onConfirm={(days) => onExtendConfirm(days)}
        />
      )}
      {cancelling && (
        <CancelRentalModal
          rental={rental}
          onClose={() => setCancelling(false)}
          onConfirm={onCancelConfirm}
        />
      )}
    </div>
  );
}
