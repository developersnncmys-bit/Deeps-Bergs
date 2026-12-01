"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { products } from "@/lib/mock-data";
import type { Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";

export function NewArrivalsCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Hand-picked new arrivals: four traditional pieces + one co-ord set.
  const featuredSlugs = [
    "rosewood-bridal-lehenga",
    "midnight-zardozi-sherwani",
    "blush-organza-saree",
    "ivory-pearl-bandhgala",
    "olive-linen-co-ord",
  ];
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const newArrivals = featuredSlugs
    .map((slug) => bySlug.get(slug))
    .filter((p): p is Product => Boolean(p));

  const scrollByPage = (dir: 1 | -1) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <section
      id="new-arrivals"
      className="scroll-mt-20 bg-bg py-14 sm:py-16 lg:py-20"
    >
      {/* Centered heading */}
      <div className="mx-auto mb-8 flex max-w-xl flex-col items-center gap-3 px-4 text-center sm:mb-10">
        <h2 className="font-sans text-xl uppercase tracking-[0.15em] text-ink sm:text-2xl lg:text-3xl">
          New Arrivals
        </h2>
        <p className="text-sm text-ink-muted sm:text-base">
          Fresh off the atelier floor — hand-finished pieces added this week,
          spanning wedding, contemporary and activewear.
        </p>
        <Link
          href="/new"
          style={{ fontFamily: "var(--font-raleway)" }}
          className="mt-1 inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.22em] text-ink underline-offset-[6px] hover:text-brand hover:underline"
        >
          View all
          <span aria-hidden>→</span>
        </Link>
      </div>

      {/* Scrolling row — same edge-pinned arrow treatment as Shop by Category
          and the Women trending carousel. */}
      <div className="relative">
        <div className="overflow-hidden px-4 sm:px-6 lg:px-10">
          <div
            ref={scrollRef}
            className="no-scrollbar overflow-x-auto scroll-smooth"
          >
            <div className="flex gap-4 sm:gap-5">
              {newArrivals.map((p) => (
                <ArrivalCard key={p.id} product={p} />
              ))}
              <div className="w-1 shrink-0 sm:w-4 lg:w-6" aria-hidden />
            </div>
          </div>
        </div>

        <CarouselArrow
          direction="left"
          ariaLabel="Scroll arrivals left"
          onClick={() => scrollByPage(-1)}
          className="left-4 sm:left-6 lg:left-10"
        />
        <CarouselArrow
          direction="right"
          ariaLabel="Scroll arrivals right"
          onClick={() => scrollByPage(1)}
          className="right-4 sm:right-6 lg:right-10"
        />
      </div>
    </section>
  );
}

function CarouselArrow({
  direction,
  ariaLabel,
  onClick,
  className = "",
}: {
  direction: "left" | "right";
  ariaLabel: string;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={
        "absolute top-1/2 z-10 hidden h-14 w-10 -translate-y-1/2 items-center justify-center bg-white text-ink shadow-[0_6px_18px_rgba(0,0,0,0.12)] transition-colors hover:bg-white/95 sm:flex " +
        className
      }
    >
      <Chevron direction={direction} />
    </button>
  );
}

function ArrivalCard({ product }: { product: Product }) {
  const minRental = product.rentalPricing?.[0];
  return (
    <Link
      href={`/p/${product.slug}`}
      className="group relative flex w-[220px] shrink-0 flex-col gap-3 sm:w-[260px] lg:w-[300px]"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-surface">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="300px"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />

        {product.tags?.includes("New") && (
          <span className="absolute left-3 top-3 bg-ink px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white">
            New
          </span>
        )}
      </div>

      <div className="flex flex-col gap-1 px-0.5">
        <h3 className="line-clamp-1 font-sans text-sm text-ink group-hover:text-brand sm:text-base">
          {product.name}
        </h3>
        <div className="flex items-baseline gap-2">
          {product.price != null ? (
            <span className="text-sm font-semibold text-ink">
              {formatINR(product.price)}
            </span>
          ) : minRental ? (
            <span className="text-sm font-semibold text-ink">
              Rent from {formatINR(minRental.price)}
            </span>
          ) : null}
          {product.mrp && product.price && product.mrp > product.price && (
            <span className="text-xs text-ink-subtle line-through">
              {formatINR(product.mrp)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path
        d={direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
