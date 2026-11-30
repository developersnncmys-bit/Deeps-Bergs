"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Lightweight "wardrobe of saved looks" — SOW B01 says looks save to the
 * wardrobe (R06). Products already live in the wishlist; this is the parallel
 * store for *looks*, so coming back to a saved outfit doesn't mean rebuilding
 * it piece by piece.
 *
 * Stored as an array of look slugs in localStorage. No API yet — swap for a
 * real `/wardrobe/looks` endpoint when the backend lands.
 */
const STORAGE_KEY = "dbf.wardrobe.looks.v1";

function read(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function write(slugs: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slugs));
  } catch {
    /* quota / disabled — swallow */
  }
}

/** React hook — tracks the saved-looks set and exposes toggle/has helpers. */
export function useLooksWardrobe() {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    setSlugs(read());
  }, []);

  const has = useCallback((slug: string) => slugs.includes(slug), [slugs]);

  const toggle = useCallback((slug: string) => {
    setSlugs((prev) => {
      const next = prev.includes(slug)
        ? prev.filter((s) => s !== slug)
        : [...prev, slug];
      write(next);
      return next;
    });
  }, []);

  return { slugs, has, toggle };
}
