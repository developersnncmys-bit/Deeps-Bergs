"use client";

import type { Review } from "@/lib/types";

/**
 * SOW C06 — customer review store. localStorage-backed for the UI phase;
 * swap for the review service when the API lands.
 */

const KEY = "dbf.reviews.v1";

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadReviews(): Review[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Review[]) : [];
  } catch {
    return [];
  }
}

function writeAll(reviews: Review[]) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(reviews));
    window.dispatchEvent(new CustomEvent("dbf-reviews-changed"));
  } catch {
    /* quota or serialization — ignore */
  }
}

export function addReview(
  review: Omit<Review, "id" | "createdAt" | "status">,
): Review {
  const full: Review = {
    ...review,
    id: `rev-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "pending",
  };
  writeAll([full, ...loadReviews()]);
  return full;
}

export function updateReview(
  id: string,
  patch: Partial<Omit<Review, "id" | "createdAt" | "productId">>,
): Review | null {
  const all = loadReviews();
  const idx = all.findIndex((r) => r.id === id);
  if (idx < 0) return null;
  // Edits go back to "pending" so the admin re-checks them.
  const updated: Review = {
    ...all[idx],
    ...patch,
    updatedAt: new Date().toISOString(),
    status: "pending",
  };
  const next = [...all];
  next[idx] = updated;
  writeAll(next);
  return updated;
}

export function deleteReview(id: string): boolean {
  const all = loadReviews();
  const next = all.filter((r) => r.id !== id);
  if (next.length === all.length) return false;
  writeAll(next);
  return true;
}

export function findReviewForProduct(productId: string): Review | undefined {
  return loadReviews().find((r) => r.productId === productId);
}
