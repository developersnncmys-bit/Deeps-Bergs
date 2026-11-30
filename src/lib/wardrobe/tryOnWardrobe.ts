"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * SOW A01 + A02 → R06 — saved AI try-on results in My Wardrobe.
 *
 * Each entry links a product to the generated try-on artefact (an image for
 * A01 Virtual Try-On, a short video clip for A02 360° Try-On). Stored locally
 * for now — swap for the real `/wardrobe/tryons` endpoint when the backend
 * lands. The shape is intentionally minimal so the UI can render both kinds
 * from the same list.
 */
export type TryOnKind = "image" | "video";

export interface SavedTryOn {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  productCover: string;
  // For image try-ons this is the generated PNG; for 360° videos the poster
  // frame. Live preview uses this when the video element isn't streaming.
  mediaUrl: string;
  videoUrl?: string;
  kind: TryOnKind;
  savedAt: string;
}

const STORAGE_KEY = "dbf.wardrobe.tryons.v1";

function read(): SavedTryOn[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SavedTryOn[]) : [];
  } catch {
    return [];
  }
}

function write(list: SavedTryOn[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    /* ignore */
  }
}

export function useTryOnWardrobe() {
  const [items, setItems] = useState<SavedTryOn[]>([]);

  useEffect(() => {
    setItems(read());
  }, []);

  const save = useCallback((entry: Omit<SavedTryOn, "id" | "savedAt">) => {
    setItems((prev) => {
      const next: SavedTryOn[] = [
        {
          ...entry,
          id: `tryon-${Date.now()}`,
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
      write(next);
      return next;
    });
  }, []);

  const remove = useCallback((id: string) => {
    setItems((prev) => {
      const next = prev.filter((t) => t.id !== id);
      write(next);
      return next;
    });
  }, []);

  return { items, save, remove };
}
