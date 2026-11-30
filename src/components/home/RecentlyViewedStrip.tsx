"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";
import { RecommendationStrip } from "@/components/recommendations/RecommendationStrip";
import { getRecentlyViewed } from "@/lib/recommendations/engine";

/**
 * SOW A07 — "based on browsing" surface. Hydrates from the localStorage
 * history populated on each PDP view. Renders nothing until the user has
 * viewed at least one product.
 */
export function RecentlyViewedStrip() {
  const [items, setItems] = useState<Product[]>([]);

  useEffect(() => {
    setItems(getRecentlyViewed(undefined, 10));
  }, []);

  if (items.length === 0) return null;

  return (
    <RecommendationStrip
      eyebrow="Based on your browsing"
      title="Recently viewed"
      items={items}
    />
  );
}
