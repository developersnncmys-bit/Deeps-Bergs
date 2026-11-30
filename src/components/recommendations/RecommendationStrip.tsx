"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";

/**
 * SOW A07 — horizontally scrollable recommendation strip. Used on PDP for
 * Similar / Complete the look / Frequently bought together, and on the
 * homepage for Recently viewed. All items passed in have already been
 * filtered for availability by the engine.
 */
export function RecommendationStrip({
  eyebrow,
  title,
  items,
}: {
  eyebrow?: string;
  title: string;
  items: Product[];
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  if (items.length === 0) return null;

  const scroll = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.75, behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-[1500px] px-4 py-10 sm:px-6 lg:px-10 lg:py-14">
      <header className="mb-5 flex items-end justify-between gap-4">
        <div>
          {eyebrow && (
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              {eyebrow}
            </p>
          )}
          <h2 className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
            {title}
          </h2>
        </div>
        {items.length > 3 && (
          <div className="hidden gap-2 sm:flex">
            <button
              type="button"
              onClick={() => scroll(-1)}
              aria-label="Scroll left"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
            >
              <TbChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scroll(1)}
              aria-label="Scroll right"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-line text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
            >
              <TbChevronRight size={18} />
            </button>
          </div>
        )}
      </header>

      <div
        ref={scrollRef}
        className="no-scrollbar flex gap-4 overflow-x-auto scroll-smooth sm:gap-5"
      >
        {items.map((p) => (
          <RecCard key={p.id} product={p} />
        ))}
        <div className="w-1 shrink-0" aria-hidden />
      </div>
    </section>
  );
}

function RecCard({ product }: { product: Product }) {
  const minRent = product.rentalPricing?.[0];
  const canRent = product.mode === "rent" || product.mode === "both";
  const hasDiscount =
    product.mrp && product.price && product.mrp > product.price;

  return (
    <Link
      href={`/p/${product.slug}`}
      className="group flex w-[180px] shrink-0 flex-col gap-3 sm:w-[220px] lg:w-[240px]"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-surface">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="240px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {canRent && (
          <span className="absolute left-3 top-3 bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-ink">
            Also rentable
          </span>
        )}
      </div>
      <div className="flex flex-col gap-1">
        {product.brand && (
          <p className="text-[12px] font-semibold text-ink">{product.brand}</p>
        )}
        <h3 className="line-clamp-1 text-sm text-ink group-hover:text-brand">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2 text-sm">
          {product.price != null ? (
            <>
              <span className="font-semibold text-ink">
                {formatINR(product.price)}
              </span>
              {hasDiscount && (
                <span className="text-xs text-ink-subtle line-through">
                  {formatINR(product.mrp!)}
                </span>
              )}
            </>
          ) : minRent ? (
            <span className="font-semibold text-ink">
              Rent from {formatINR(minRent.price)}
            </span>
          ) : null}
        </div>
      </div>
    </Link>
  );
}
