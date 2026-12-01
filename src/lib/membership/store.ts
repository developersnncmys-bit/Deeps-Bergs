"use client";

import { useEffect, useState } from "react";

/**
 * Membership store — mock layer for SOW B04.
 * Real backend wiring: Razorpay subscriptions / e-mandate, benefits engine at
 * checkout, lapse job that flips status at period end (not before).
 * For the UI phase we persist in localStorage and let the UI react via the
 * `dbf-membership-changed` custom event.
 */

export type TierKey = "silver" | "gold" | "platinum";
export type BillingCycle = "monthly" | "annual";
export type MembershipStatus = "active" | "cancelled" | "lapsed";

export type PaymentMethodKind = "card" | "upi";

export interface PaymentMethod {
  kind: PaymentMethodKind;
  // Card fields
  brand?: "Visa" | "Mastercard" | "Amex" | "RuPay";
  last4?: string;
  expiryMonth?: number; // 1–12
  expiryYear?: number; // 4-digit
  // UPI
  upiId?: string; // e.g. priya@okhdfcbank
}

export type InvoiceStatus = "paid" | "failed" | "refunded";

export interface Invoice {
  id: string; // e.g. "INV-DBF-00024"
  periodStart: string; // ISO
  periodEnd: string; // ISO
  amount: number; // ₹
  cycle: BillingCycle;
  tier: TierKey;
  status: InvoiceStatus;
  paidAt: string; // ISO
  method: string; // human-readable: "Visa •••• 4242" / "UPI (priya@okhdfcbank)"
}

export interface MembershipRecord {
  tier: TierKey;
  cycle: BillingCycle;
  status: MembershipStatus;
  startedAt: string; // ISO
  renewsAt: string; // ISO — if status === "cancelled", benefits run until this date
  autoRenew: boolean;
  tryOnCreditsTotal: number;
  tryOnCreditsLeft: number;
  priceAtRenewal: number;
  paymentMethod?: PaymentMethod;
  invoices?: Invoice[];
}

export interface TierSpec {
  key: TierKey;
  name: string;
  monthly: number;
  annual: number;
  tryOnCreditsPerMonth: number;
  rentalDiscountPct: number; // applied on the rental fee at checkout
  freeShippingTier: "standard" | "express" | "same-day";
  // Rank for upgrade/downgrade comparisons
  rank: number;
}

export const TIER_SPECS: Record<TierKey, TierSpec> = {
  silver: {
    key: "silver",
    name: "Silver",
    monthly: 499,
    annual: 4990,
    tryOnCreditsPerMonth: 2,
    rentalDiscountPct: 10,
    freeShippingTier: "standard",
    rank: 1,
  },
  gold: {
    key: "gold",
    name: "Gold",
    monthly: 1299,
    annual: 12990,
    tryOnCreditsPerMonth: 8,
    rentalDiscountPct: 20,
    freeShippingTier: "express",
    rank: 2,
  },
  platinum: {
    key: "platinum",
    name: "Platinum",
    monthly: 2499,
    annual: 24990,
    tryOnCreditsPerMonth: 999, // treated as "Unlimited" in the UI
    rentalDiscountPct: 30,
    freeShippingTier: "same-day",
    rank: 3,
  },
};

/** Convenience helper — returns the active tier spec (or null if benefits
 *  aren't live). Keeps callers from juggling benefitsActive + TIER_SPECS. */
export function activeTierSpec(m: MembershipRecord | null): TierSpec | null {
  if (!m || !benefitsActive(m)) return null;
  return TIER_SPECS[m.tier];
}

/** Apply the rental-fee discount for the active membership tier.
 *  Returns the net fee + the amount saved. */
export function applyRentalDiscount(
  rentalFee: number,
  m: MembershipRecord | null,
): { net: number; saved: number; pct: number; spec: TierSpec | null } {
  const spec = activeTierSpec(m);
  if (!spec) return { net: rentalFee, saved: 0, pct: 0, spec: null };
  const saved = Math.round((rentalFee * spec.rentalDiscountPct) / 100);
  return { net: rentalFee - saved, saved, pct: spec.rentalDiscountPct, spec };
}

const STORAGE_KEY = "dbf.membership";

function readRecord(): MembershipRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MembershipRecord;
    // Lapse guard — "Lapsed members lose benefits at period end, not before"
    // (B04 DONE WHEN). If cancelled and renewsAt is in the past, flip to lapsed.
    if (parsed.status === "cancelled" && new Date(parsed.renewsAt) < new Date()) {
      parsed.status = "lapsed";
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeRecord(record: MembershipRecord | null) {
  if (typeof window === "undefined") return;
  if (record) {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(record));
  } else {
    window.localStorage.removeItem(STORAGE_KEY);
  }
  window.dispatchEvent(new CustomEvent("dbf-membership-changed"));
}

/** Compute the next renewal date from a given start. */
function nextRenewal(from: Date, cycle: BillingCycle): Date {
  const d = new Date(from);
  if (cycle === "annual") d.setFullYear(d.getFullYear() + 1);
  else d.setMonth(d.getMonth() + 1);
  return d;
}

/** Hook — re-renders whenever the membership store changes. */
export function useMembership() {
  const [membership, setMembership] = useState<MembershipRecord | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setMembership(readRecord());
    setReady(true);
    const refresh = () => setMembership(readRecord());
    window.addEventListener("storage", refresh);
    window.addEventListener("dbf-membership-changed", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("dbf-membership-changed", refresh);
    };
  }, []);

  return { membership, ready };
}

/** Benefits are active unless the member has lapsed. (Cancelled but within the
 *  paid window → still active, per B04 DONE WHEN.) */
export function benefitsActive(m: MembershipRecord | null): boolean {
  if (!m) return false;
  return m.status !== "lapsed";
}

/* ─────────── Mock subscription actions ─────────── */

const DEFAULT_PAYMENT_METHOD: PaymentMethod = {
  kind: "card",
  brand: "Visa",
  last4: "4242",
  expiryMonth: 12,
  expiryYear: new Date().getFullYear() + 3,
};

function methodLabel(m: PaymentMethod | undefined): string {
  if (!m) return "Razorpay";
  if (m.kind === "card")
    return `${m.brand ?? "Card"} •••• ${m.last4 ?? "0000"}`;
  return `UPI (${m.upiId ?? "—"})`;
}

function nextInvoiceId(existing: Invoice[] = []): string {
  const n = existing.length + 1;
  return `INV-DBF-${String(n).padStart(5, "0")}`;
}

/** Mock Razorpay charge + enroll. */
export async function subscribe(
  tier: TierKey,
  cycle: BillingCycle,
): Promise<MembershipRecord> {
  await new Promise((r) => setTimeout(r, 900)); // mock payment latency
  const spec = TIER_SPECS[tier];
  const now = new Date();
  const renewsAt = nextRenewal(now, cycle);
  const price = cycle === "annual" ? spec.annual : spec.monthly;
  const paymentMethod = DEFAULT_PAYMENT_METHOD;
  const firstInvoice: Invoice = {
    id: "INV-DBF-00001",
    periodStart: now.toISOString(),
    periodEnd: renewsAt.toISOString(),
    amount: price,
    cycle,
    tier,
    status: "paid",
    paidAt: now.toISOString(),
    method: methodLabel(paymentMethod),
  };
  const record: MembershipRecord = {
    tier,
    cycle,
    status: "active",
    startedAt: now.toISOString(),
    renewsAt: renewsAt.toISOString(),
    autoRenew: true,
    tryOnCreditsTotal: spec.tryOnCreditsPerMonth,
    tryOnCreditsLeft: spec.tryOnCreditsPerMonth,
    priceAtRenewal: price,
    paymentMethod,
    invoices: [firstInvoice],
  };
  writeRecord(record);
  return record;
}

/** Update the saved payment method. Also updates the label on future invoices. */
export async function updatePaymentMethod(
  next: PaymentMethod,
): Promise<MembershipRecord> {
  await new Promise((r) => setTimeout(r, 500));
  const current = readRecord();
  if (!current) throw new AuthError("VALIDATION", "No active membership");
  const updated: MembershipRecord = {
    ...current,
    paymentMethod: next,
  };
  writeRecord(updated);
  return updated;
}

// Local AuthError alias so we can throw typed errors without importing from
// the auth module (keeps membership store self-contained).
class AuthError extends Error {
  code: string;
  constructor(code: string, message: string) {
    super(message);
    this.code = code;
    this.name = "AuthError";
    Object.setPrototypeOf(this, AuthError.prototype);
  }
}

/** Change tier within the current cycle — prorated in the real backend;
 *  for the mock we just update tier + reset credits to the new tier. */
export async function switchTier(tier: TierKey): Promise<MembershipRecord> {
  await new Promise((r) => setTimeout(r, 700));
  const current = readRecord();
  if (!current) throw new Error("No active membership");
  const spec = TIER_SPECS[tier];
  const updated: MembershipRecord = {
    ...current,
    tier,
    tryOnCreditsTotal: spec.tryOnCreditsPerMonth,
    tryOnCreditsLeft: spec.tryOnCreditsPerMonth,
    priceAtRenewal: current.cycle === "annual" ? spec.annual : spec.monthly,
  };
  writeRecord(updated);
  return updated;
}

/** Cancel auto-renew. Benefits continue until renewsAt (B04 DONE WHEN). */
export async function cancelMembership(): Promise<MembershipRecord> {
  await new Promise((r) => setTimeout(r, 400));
  const current = readRecord();
  if (!current) throw new Error("No active membership");
  const updated: MembershipRecord = {
    ...current,
    status: "cancelled",
    autoRenew: false,
  };
  writeRecord(updated);
  return updated;
}

/** Resume auto-renew on a cancelled-but-not-yet-lapsed membership. */
export async function resumeMembership(): Promise<MembershipRecord> {
  await new Promise((r) => setTimeout(r, 300));
  const current = readRecord();
  if (!current) throw new Error("No membership record");
  const updated: MembershipRecord = {
    ...current,
    status: "active",
    autoRenew: true,
  };
  writeRecord(updated);
  return updated;
}

/** Spend a try-on credit — returns the updated balance. */
export function useTryOnCredit(): number | null {
  const current = readRecord();
  if (!current || !benefitsActive(current)) return null;
  if (current.tryOnCreditsLeft <= 0) return 0;
  const updated = { ...current, tryOnCreditsLeft: current.tryOnCreditsLeft - 1 };
  writeRecord(updated);
  return updated.tryOnCreditsLeft;
}
