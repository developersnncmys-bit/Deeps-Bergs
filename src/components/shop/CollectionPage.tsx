"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { Collection, Product } from "@/lib/types";
import {
  ShopCard,
  ShopFilterDrawer,
  type ModeFilter,
  type SortKey,
} from "@/components/shop/ShopCategory";

export function CollectionPage({
  collection,
  items,
}: {
  collection: Collection;
  items: Product[];
}) {
  /* ─────────── Sort + filter state (mirrors ShopCategory) ─────────── */

  const [sort, setSort] = useState<SortKey>("relevance");
  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedOccasions, setSelectedOccasions] = useState<string[]>([]);
  const [selectedFabrics, setSelectedFabrics] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [selectedGenders, setSelectedGenders] = useState<string[]>([]);
  const [mode, setMode] = useState<ModeFilter>("all");

  const priceBounds = useMemo(() => {
    const prices = items.map((p) => p.price).filter((n): n is number => n != null);
    if (prices.length === 0) return { min: 0, max: 0 };
    return { min: Math.min(...prices), max: Math.max(...prices) };
  }, [items]);
  const [priceMax, setPriceMax] = useState<number>(priceBounds.max);

  const allSizes = useMemo(() => {
    const s = new Set<string>();
    items.forEach((p) => p.variants.forEach((v) => s.add(v.size)));
    return Array.from(s);
  }, [items]);
  const allOccasions = useMemo(() => {
    const s = new Set<string>();
    items.forEach((p) => p.occasion?.forEach((o) => s.add(o)));
    return Array.from(s).sort();
  }, [items]);
  const allFabrics = useMemo(() => {
    const s = new Set<string>();
    items.forEach((p) =>
      p.fabric?.split(",").forEach((f) => s.add(f.trim())),
    );
    return Array.from(s).sort();
  }, [items]);
  const allColors = useMemo(() => {
    const m = new Map<string, string>();
    items.forEach((p) =>
      p.variants.forEach((v) => {
        if (!m.has(v.color)) m.set(v.color, v.colorHex || "#999999");
      }),
    );
    return Array.from(m.entries()).map(([name, hex]) => ({ name, hex }));
  }, [items]);
  const allBrands = useMemo(() => {
    const s = new Set<string>();
    items.forEach((p) => p.brand && s.add(p.brand));
    return Array.from(s).sort();
  }, [items]);
  // Gender filter hidden on collection pages — the curator's selection already
  // defines the scope, and showing it would add a near-no-op chip.
  const allGenders = useMemo<string[]>(() => [], []);

  const sorted = useMemo(() => {
    let base = items;

    if (mode === "buy") {
      base = base.filter((p) => p.mode === "buy" || p.mode === "both");
    } else if (mode === "rent") {
      base = base.filter((p) => p.mode === "rent" || p.mode === "both");
    }

    if (selectedSizes.length > 0) {
      base = base.filter((p) =>
        p.variants.some((v) => selectedSizes.includes(v.size)),
      );
    }
    if (selectedOccasions.length > 0) {
      base = base.filter((p) =>
        p.occasion?.some((o) => selectedOccasions.includes(o)),
      );
    }
    if (selectedFabrics.length > 0) {
      base = base.filter((p) =>
        p.fabric
          ?.split(",")
          .map((f) => f.trim())
          .some((f) => selectedFabrics.includes(f)),
      );
    }
    if (selectedColors.length > 0) {
      base = base.filter((p) =>
        p.variants.some((v) => selectedColors.includes(v.color)),
      );
    }
    if (selectedBrands.length > 0) {
      base = base.filter((p) => p.brand && selectedBrands.includes(p.brand));
    }
    if (priceMax < priceBounds.max) {
      base = base.filter((p) => (p.price ?? Infinity) <= priceMax);
    }

    const out = [...base];
    const price = (p: Product) =>
      p.price ?? p.rentalPricing?.[0]?.price ?? Infinity;
    if (sort === "price-low") out.sort((a, b) => price(a) - price(b));
    else if (sort === "price-high") out.sort((a, b) => price(b) - price(a));
    else if (sort === "newest") {
      out.sort(
        (a, b) =>
          (b.tags?.includes("New") ? 1 : 0) - (a.tags?.includes("New") ? 1 : 0),
      );
    } else if (sort === "popularity") {
      const score = (p: Product) => (p.rating ?? 0) * (p.reviewCount ?? 0);
      out.sort((a, b) => score(b) - score(a));
    }
    // "relevance" preserves the curator's order.
    return out;
  }, [
    items,
    sort,
    mode,
    selectedSizes,
    selectedOccasions,
    selectedFabrics,
    selectedColors,
    selectedBrands,
    priceMax,
    priceBounds.max,
  ]);

  const activeFilterCount =
    selectedSizes.length +
    selectedOccasions.length +
    selectedFabrics.length +
    selectedColors.length +
    selectedBrands.length +
    (mode !== "all" ? 1 : 0) +
    (priceMax < priceBounds.max ? 1 : 0);

  const clearAll = () => {
    setSelectedSizes([]);
    setSelectedOccasions([]);
    setSelectedFabrics([]);
    setSelectedColors([]);
    setSelectedBrands([]);
    setSelectedGenders([]);
    setMode("all");
    setPriceMax(priceBounds.max);
    setSort("relevance");
  };

  return (
    <div className="bg-white pb-20">
      {/* Breadcrumb */}
      <nav className="mx-auto max-w-[1500px] px-4 pt-8 text-[11px] uppercase tracking-[0.2em] text-ink-muted sm:px-6 lg:px-10">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2 text-ink-subtle">/</span>
        <Link href="/shop" className="hover:text-ink">
          Shop
        </Link>
        <span className="mx-2 text-ink-subtle">/</span>
        <span className="text-ink">{collection.name}</span>
      </nav>

      {/* Editorial header */}
      <header className="mx-auto mt-8 max-w-[1500px] px-4 pb-8 text-center sm:px-6 lg:px-10">
        <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
          The Collection
        </p>
        <h1 className="mt-2 font-serif text-2xl text-ink sm:text-[26px] lg:text-[30px]">
          {collection.name}
        </h1>
        {collection.tagline && (
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-muted">
            {collection.tagline}
          </p>
        )}
      </header>

      {/* Toolbar */}
      <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-10">
        <p className="text-sm text-ink-muted">
          Showing <span className="font-semibold text-ink">{sorted.length}</span>{" "}
          {sorted.length === 1 ? "piece" : "pieces"}
        </p>
        <button
          type="button"
          onClick={() => setFilterOpen(true)}
          className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-brand-dark"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden
          >
            <line x1="4" y1="7" x2="20" y2="7" strokeLinecap="round" />
            <line x1="4" y1="12" x2="20" y2="12" strokeLinecap="round" />
            <line x1="4" y1="17" x2="20" y2="17" strokeLinecap="round" />
            <circle cx="9" cy="7" r="2" fill="var(--color-ink)" />
            <circle cx="15" cy="12" r="2" fill="var(--color-ink)" />
            <circle cx="9" cy="17" r="2" fill="var(--color-ink)" />
          </svg>
          Sort + Filter
          {activeFilterCount > 0 && (
            <span className="ml-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1.5 text-[11px] font-bold text-ink">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {filterOpen && (
        <ShopFilterDrawer
          sort={sort}
          setSort={setSort}
          allSizes={allSizes}
          allOccasions={allOccasions}
          allFabrics={allFabrics}
          allColors={allColors}
          allBrands={allBrands}
          selectedSizes={selectedSizes}
          setSelectedSizes={setSelectedSizes}
          selectedOccasions={selectedOccasions}
          setSelectedOccasions={setSelectedOccasions}
          selectedFabrics={selectedFabrics}
          setSelectedFabrics={setSelectedFabrics}
          selectedColors={selectedColors}
          setSelectedColors={setSelectedColors}
          selectedBrands={selectedBrands}
          setSelectedBrands={setSelectedBrands}
          allGenders={allGenders}
          selectedGenders={selectedGenders}
          setSelectedGenders={setSelectedGenders}
          mode={mode}
          setMode={setMode}
          priceBounds={priceBounds}
          priceMax={priceMax}
          setPriceMax={setPriceMax}
          resultCount={sorted.length}
          onClose={() => setFilterOpen(false)}
          onClearAll={clearAll}
        />
      )}

      {/* Grid */}
      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
        {sorted.length === 0 ? (
          <div className="border border-line bg-white p-12 text-center">
            <p className="font-serif text-xl text-ink">
              {items.length === 0
                ? "This collection is being curated."
                : "No pieces match those filters."}
            </p>
            {items.length > 0 && (
              <>
                <p className="mt-2 text-sm text-ink-muted">
                  Loosen a filter or clear them all to see the whole edit.
                </p>
                <button
                  type="button"
                  onClick={clearAll}
                  className="mt-6 inline-flex items-center gap-2 border border-ink-muted px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-ink hover:text-white"
                >
                  Clear filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6">
            {sorted.map((p) => (
              <ShopCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
