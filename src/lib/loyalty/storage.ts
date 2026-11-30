"use client";

/**
 * SOW R04 — Loyalty & Referral ledger storage.
 *
 * Earn, redeem and reversal entries persist here so checkout, cancellation
 * and the /account/loyalty panel all see the same running balance. The mock
 * seed in /lib/mock-data/loyalty.ts stays as static demo history; live
 * activity layers on top.
 *
 * Swap for the real `/customers/me/loyalty/ledger` endpoint later — the UI
 * only cares about the shape returned by loadLedger().
 */

import type { LedgerEntry } from "@/lib/mock-data/loyalty";
import { loyaltyLedger, POINT_VALUE_INR } from "@/lib/mock-data/loyalty";
import type { Order } from "@/lib/types";

const KEY = "dbf.loyalty.ledger.v1";

// Points earned per ₹100 of qualifying spend.
// Buy orders earn more than rentals, matching the common commerce pattern
// (rentals already carry a lower sticker price, so the reward is smaller).
export const EARN_RATE_BUY = 10; // 10 pts / ₹100 = 10% back
export const EARN_RATE_RENT = 3; // 3 pts / ₹100

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadLedger(): LedgerEntry[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LedgerEntry[]) : [];
  } catch {
    return [];
  }
}

function saveLedger(entries: LedgerEntry[]) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries));
  } catch {
    /* ignore quota / disabled */
  }
}

export function addLedgerEntry(entry: LedgerEntry) {
  saveLedger([entry, ...loadLedger()]);
}

/**
 * Seed + live merged, newest first. Used by the loyalty panel.
 */
export function loadMergedLedger(): LedgerEntry[] {
  const all = [...loadLedger(), ...loyaltyLedger];
  return all.sort(
    (a, b) => new Date(b.at).getTime() - new Date(a.at).getTime(),
  );
}

export function liveBalance(): number {
  return loadMergedLedger().reduce((sum, e) => sum + e.points, 0);
}

export function earnPointsFor(subtotal: number, kind: "buy" | "rent"): number {
  const rate = kind === "rent" ? EARN_RATE_RENT : EARN_RATE_BUY;
  return Math.floor((subtotal * rate) / 100);
}

/**
 * SOW R04: push one earn entry per order line kind. Separate entries keep
 * the ledger readable when an order mixes buy and rent items.
 */
export function recordEarnForOrder(order: Order) {
  const buySubtotal = order.lines
    .filter((l) => l.kind === "buy")
    .reduce((s, l) => s + l.price * l.qty, 0);
  const rentSubtotal = order.lines
    .filter((l) => l.kind === "rent")
    .reduce((s, l) => s + l.price * l.qty, 0);

  const buyPts = earnPointsFor(buySubtotal, "buy");
  const rentPts = earnPointsFor(rentSubtotal, "rent");

  const now = new Date().toISOString();
  if (buyPts > 0) {
    addLedgerEntry({
      id: `lp-earn-buy-${order.id}`,
      at: now,
      kind: "earned-purchase",
      points: buyPts,
      note: `Earned on ${order.lines.filter((l) => l.kind === "buy").length} purchase item(s)`,
      orderId: order.id,
    });
  }
  if (rentPts > 0) {
    addLedgerEntry({
      id: `lp-earn-rent-${order.id}`,
      at: now,
      kind: "earned-rental",
      points: rentPts,
      note: `Earned on ${order.lines.filter((l) => l.kind === "rent").length} rental item(s)`,
      orderId: order.id,
    });
  }
}

export function recordRedeemForOrder(order: Order, points: number) {
  if (points <= 0) return;
  addLedgerEntry({
    id: `lp-redeem-${order.id}`,
    at: new Date().toISOString(),
    kind: "redeemed",
    points: -points,
    note: `Redeemed against order (${POINT_VALUE_INR}₹/pt)`,
    orderId: order.id,
  });
}

/**
 * SOW R04 — "Points reverse on cancellation and return".
 * Pushes a matching reversed entry for every earn previously credited
 * against this order, and re-credits any points the customer redeemed.
 */
export function reverseEarnedForOrder(orderId: string) {
  const entries = loadLedger();
  const related = entries.filter((e) => e.orderId === orderId);
  const now = new Date().toISOString();

  for (const e of related) {
    if (e.kind === "reversed") continue; // never reverse a reversal
    const alreadyReversed = entries.some((x) => x.id === `lp-rev-${e.id}`);
    if (alreadyReversed) continue;

    addLedgerEntry({
      id: `lp-rev-${e.id}`,
      at: now,
      kind: "reversed",
      points: -e.points, // flip sign: earn → negative, redeem → positive
      note:
        e.kind === "redeemed"
          ? `Re-credited after order cancellation`
          : `Reversed after order cancellation`,
      orderId,
    });
  }
}
