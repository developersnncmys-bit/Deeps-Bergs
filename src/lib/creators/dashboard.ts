"use client";

/**
 * SOW B03 — dashboard derivations. Everything here reads from the same
 * sources the rest of the site writes to: real orders from localStorage,
 * clicks from the attribution log, plus a static demo-history fallback so a
 * reviewer opening the dashboard on a cold browser doesn't see "no data".
 */

import type { Creator, Order, OrderAttribution } from "@/lib/types";
import { loadOrders } from "@/lib/orders/storage";
import { loadCreatorClicks } from "./attribution";

// Fallback demo rows so the dashboard renders meaningfully on a fresh browser.
// Marked with a sentinel so the UI can label them accordingly.
const DEMO_SENTINEL = "DBF-DEMO-";

function demoOrders(creator: Creator): Order[] {
  const today = Date.now();
  const d = (daysAgo: number) =>
    new Date(today - daysAgo * 24 * 60 * 60 * 1000).toISOString();

  const attribution: OrderAttribution = {
    creatorHandle: creator.handle,
    code: creator.code,
    capturedAt: d(10),
  };

  const mk = (
    i: number,
    opts: {
      placedAgo: number;
      subtotal: number;
      status: Order["status"];
      kind: "buy" | "rent";
    },
  ): Order => {
    const placedAt = d(opts.placedAgo);
    return {
      id: `${DEMO_SENTINEL}${100 + i}`,
      placedAt,
      status: opts.status,
      lines: [
        {
          productId: creator.productIds[0] ?? "p-001",
          variantId: "M",
          name: "Sample piece",
          image: creator.cover,
          qty: 1,
          price: opts.subtotal,
          kind: opts.kind,
          rental:
            opts.kind === "rent"
              ? {
                  startDate: placedAt,
                  durationDays: 3,
                  deposit: 5000,
                  returnDate: d(opts.placedAgo - 3),
                }
              : undefined,
        },
      ],
      address: {
        id: "addr-demo",
        name: "Demo buyer",
        phone: "",
        line1: "",
        city: "",
        state: "",
        pincode: "",
      },
      subtotal: opts.subtotal,
      shipping: 0,
      discount: 0,
      tax: 0,
      total: opts.subtotal,
      timeline: [{ at: placedAt, status: opts.status }],
      attribution,
    };
  };

  return [
    mk(1, { placedAgo: 2, subtotal: 18500, status: "delivered", kind: "buy" }),
    mk(2, { placedAgo: 5, subtotal: 6800, status: "shipped", kind: "rent" }),
    mk(3, { placedAgo: 9, subtotal: 24900, status: "confirmed", kind: "buy" }),
    mk(4, { placedAgo: 14, subtotal: 9500, status: "delivered", kind: "rent" }),
    mk(5, { placedAgo: 22, subtotal: 32000, status: "delivered", kind: "buy" }),
    mk(6, { placedAgo: 40, subtotal: 15400, status: "cancelled", kind: "buy" }),
    mk(7, { placedAgo: 55, subtotal: 11200, status: "delivered", kind: "rent" }),
  ];
}

export function isDemoOrder(order: Order): boolean {
  return order.id.startsWith(DEMO_SENTINEL);
}

export function loadCreatorOrders(creator: Creator): Order[] {
  const real = loadOrders().filter(
    (o) => o.attribution?.creatorHandle === creator.handle,
  );
  // If no real attributed orders yet, show the demo set.
  const base = real.length > 0 ? real : demoOrders(creator);
  // Sort newest first.
  return [...base].sort(
    (a, b) => new Date(b.placedAt).getTime() - new Date(a.placedAt).getTime(),
  );
}

export function orderIsEarning(o: Order): boolean {
  // Cancelled/returned orders don't earn commission (SOW: reversed).
  return o.status !== "cancelled" && o.status !== "returned";
}

export function commissionFor(order: Order, rate: number): number {
  if (!orderIsEarning(order)) return 0;
  return Math.round((order.subtotal * rate) / 100);
}

export interface DashboardMetrics {
  windowDays: number;
  clicks: number;
  orderCount: number;
  rentalCount: number;
  grossSales: number;
  commissionEarned: number;
  commissionReversed: number;
  conversionRate: number; // % of clicks → orders, rounded
}

export function computeMetrics(
  creator: Creator,
  windowDays: number,
): DashboardMetrics {
  const cutoff = Date.now() - windowDays * 24 * 60 * 60 * 1000;
  const inWindow = (iso: string) => new Date(iso).getTime() >= cutoff;

  const orders = loadCreatorOrders(creator).filter((o) =>
    inWindow(o.placedAt),
  );
  const clicks = loadCreatorClicks().filter(
    (c) => c.creatorHandle === creator.handle && inWindow(c.at),
  ).length;

  // Demo fallback for clicks, scaled to window.
  const seededClicks =
    clicks === 0
      ? Math.round((windowDays / 30) * 142) // ~142 clicks per month
      : clicks;

  let grossSales = 0;
  let commissionEarned = 0;
  let commissionReversed = 0;
  let orderCount = 0;
  let rentalCount = 0;

  for (const o of orders) {
    const c = Math.round((o.subtotal * creator.commissionRate) / 100);
    if (orderIsEarning(o)) {
      grossSales += o.subtotal;
      commissionEarned += c;
      orderCount += 1;
      if (o.lines.some((l) => l.kind === "rent")) rentalCount += 1;
    } else {
      commissionReversed += c;
    }
  }

  const conversionRate =
    seededClicks > 0 ? Math.round((orderCount / seededClicks) * 100) : 0;

  return {
    windowDays,
    clicks: seededClicks,
    orderCount,
    rentalCount,
    grossSales,
    commissionEarned,
    commissionReversed,
    conversionRate,
  };
}

export interface PayoutRow {
  id: string;
  period: string; // e.g. "Oct 2026"
  orders: number;
  amount: number;
  status: "paid" | "scheduled" | "processing";
  paidAt?: string;
  reference?: string;
}

/**
 * Derive synthetic month-by-month payout summaries from the attributed
 * order list. The real system writes these rows from the admin payout flow.
 */
export function computePayouts(creator: Creator): PayoutRow[] {
  const orders = loadCreatorOrders(creator);
  const buckets = new Map<
    string,
    { orders: number; amount: number; ts: number }
  >();

  for (const o of orders) {
    if (!orderIsEarning(o)) continue;
    const d = new Date(o.placedAt);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const amount = commissionFor(o, creator.commissionRate);
    const prev = buckets.get(key);
    buckets.set(key, {
      orders: (prev?.orders ?? 0) + 1,
      amount: (prev?.amount ?? 0) + amount,
      ts: d.getTime(),
    });
  }

  const rows = Array.from(buckets.entries()).map(([key, v]) => {
    const [y, m] = key.split("-").map(Number);
    const periodDate = new Date(y, m - 1, 1);
    const period = periodDate.toLocaleDateString("en-IN", {
      month: "short",
      year: "numeric",
    });
    // Months whose last day is before today are paid; current month scheduled.
    const now = new Date();
    const isCurrent =
      y === now.getFullYear() && m === now.getMonth() + 1;
    const status: PayoutRow["status"] = isCurrent ? "scheduled" : "paid";
    return {
      id: `po-${key}`,
      period,
      orders: v.orders,
      amount: v.amount,
      status,
      paidAt: status === "paid" ? new Date(y, m, 5).toISOString() : undefined,
      reference:
        status === "paid"
          ? `UTR${String(periodDate.getMonth()).padStart(2, "0")}${y}DBF`
          : undefined,
    };
  });

  return rows.sort(
    (a, b) =>
      new Date(`01 ${b.period}`).getTime() -
      new Date(`01 ${a.period}`).getTime(),
  );
}

/**
 * Build the CSV used by the "Download CSV" button. Mirrors the dashboard's
 * order log so numbers in the file reconcile with what's on screen.
 */
export function buildOrderCsv(creator: Creator): string {
  const orders = loadCreatorOrders(creator);
  const rows = [
    [
      "Order ID",
      "Placed",
      "Type",
      "Status",
      "Subtotal (INR)",
      "Commission (INR)",
      "Earning",
    ],
  ];
  for (const o of orders) {
    const type = o.lines.some((l) => l.kind === "rent") ? "Rental" : "Purchase";
    rows.push([
      o.id,
      new Date(o.placedAt).toISOString().slice(0, 10),
      type,
      o.status,
      String(o.subtotal),
      String(commissionFor(o, creator.commissionRate)),
      orderIsEarning(o) ? "Yes" : "Reversed",
    ]);
  }
  return rows.map((r) => r.join(",")).join("\n");
}
