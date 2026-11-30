"use client";

import type { Product } from "@/lib/types";
import { products, looks } from "@/lib/mock-data";

/**
 * SOW A07 — product recommendations (in-house, no third party).
 *
 * All four surfaces live here:
 *   - getSimilar          — same section + category + occasion overlap
 *   - getCompleteTheLook  — co-appearing pieces from B01 looks
 *   - getFrequentlyTogether — co-occurrence proxy (style compatibility)
 *   - getRecentlyViewed   — localStorage-tracked browsing history
 *
 * SOW line: "Recommendations never show out of stock or unavailable rental
 * items." → every result passes through `isAvailable()` before being returned.
 */

/** A product is "available" if at least one of its modes can be transacted. */
function isAvailable(p: Product): boolean {
  const canBuy = (p.mode === "buy" || p.mode === "both") && p.price != null;
  const canRent =
    (p.mode === "rent" || p.mode === "both") && (p.rentalPricing?.length ?? 0) > 0;
  const hasStock = p.variants.some((v) => v.inStock);
  return hasStock && (canBuy || canRent);
}

function dedupeAndFilter(list: Product[], excludeId: string, limit = 8): Product[] {
  const seen = new Set<string>([excludeId]);
  const out: Product[] = [];
  for (const p of list) {
    if (seen.has(p.id)) continue;
    if (!isAvailable(p)) continue;
    seen.add(p.id);
    out.push(p);
    if (out.length >= limit) break;
  }
  return out;
}

/* ─────────────── Similar ─────────────── */

export function getSimilar(product: Product, limit = 8): Product[] {
  const occ = new Set((product.occasion ?? []).map((o) => o.toLowerCase()));
  const cats = new Set(product.categoryIds);

  const scored = products
    .filter((p) => p.id !== product.id)
    .map((p) => {
      let score = 0;
      if (p.sectionId === product.sectionId) score += 2;
      // Shared categories
      for (const c of p.categoryIds) if (cats.has(c)) score += 3;
      // Shared occasion tags
      for (const o of p.occasion ?? [])
        if (occ.has(o.toLowerCase())) score += 1;
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);

  return dedupeAndFilter(scored, product.id, limit);
}

/* ─────────────── Complete the look (from B01 looks) ─────────────── */

export function getCompleteTheLook(product: Product, limit = 4): Product[] {
  const containingLooks = looks.filter((l) => l.productIds.includes(product.id));
  if (!containingLooks.length) return [];

  const partnerIds = new Set<string>();
  for (const l of containingLooks) {
    for (const pid of l.productIds) {
      if (pid !== product.id) partnerIds.add(pid);
    }
  }
  const partners = products.filter((p) => partnerIds.has(p.id));
  return dedupeAndFilter(partners, product.id, limit);
}

/* ─────────────── Frequently bought/rented together ─────────────── */

/**
 * Mock co-occurrence table. In production, derived nightly from order +
 * rental history. Pairs chosen here are plausible: a lehenga pairs with
 * matching accessories/outerwear, a sherwani pairs with groomswear, etc.
 */
const CO_OCCURRENCE: Record<string, string[]> = {
  "p-001": ["p-006", "p-013", "p-017"], // Amara lehenga + Rose Gold saree + Wine bandi + Ivory bandhgala
  "p-003": ["p-010", "p-013", "p-017"], // Midnight sherwani + Nehru + Bandi + Bandhgala
  "p-006": ["p-001", "p-017", "p-014"],
  "p-014": ["p-006", "p-015"],
  "p-015": ["p-010", "p-017"],
  "p-018": ["p-011", "p-012"],
  "p-022": ["p-016", "p-006"],
};

export function getFrequentlyTogether(
  product: Product,
  limit = 4,
): Product[] {
  const ids = CO_OCCURRENCE[product.id] ?? [];
  if (!ids.length) return [];
  const byId = new Map(products.map((p) => [p.id, p]));
  const resolved = ids
    .map((id) => byId.get(id))
    .filter((p): p is Product => Boolean(p));
  return dedupeAndFilter(resolved, product.id, limit);
}

/* ─────────────── Recently viewed (browsing history) ─────────────── */

const RECENT_KEY = "dbf.recent.v1";
const RECENT_MAX = 12;

export function trackViewed(productId: string) {
  if (typeof window === "undefined") return;
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const next = [productId, ...list.filter((id) => id !== productId)].slice(
      0,
      RECENT_MAX,
    );
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function getRecentlyViewed(excludeId?: string, limit = 8): Product[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    const list: string[] = raw ? JSON.parse(raw) : [];
    const byId = new Map(products.map((p) => [p.id, p]));
    const resolved = list
      .map((id) => byId.get(id))
      .filter((p): p is Product => Boolean(p));
    return dedupeAndFilter(resolved, excludeId ?? "__none__", limit);
  } catch {
    return [];
  }
}
