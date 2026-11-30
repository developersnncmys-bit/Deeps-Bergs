"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  TbHanger2,
  TbCalendarClock,
  TbMovie,
  TbSparkles,
  TbTrash,
} from "react-icons/tb";
import type { Look, Product } from "@/lib/types";
import { loadOrders } from "@/lib/orders/storage";
import { useLooksWardrobe } from "@/lib/wardrobe/looksWardrobe";
import { useTryOnWardrobe } from "@/lib/wardrobe/tryOnWardrobe";
import { formatINR } from "@/lib/utils";

type SectionKey = "purchased" | "rented" | "tryons" | "looks";

const SECTIONS: { key: SectionKey; label: string; description: string }[] = [
  {
    key: "purchased",
    label: "Purchased Items",
    description: "Everything you've bought.",
  },
  {
    key: "rented",
    label: "Rented Items",
    description: "Current rentals and rental history.",
  },
  {
    key: "tryons",
    label: "AI Try-On Results",
    description: "Saved virtual try-on images and 360° videos.",
  },
  {
    key: "looks",
    label: "Saved Looks",
    description: "Full outfits saved from Shop the Look.",
  },
];

/**
 * SOW R06 — My Wardrobe. Four sections called out explicitly:
 *   - Purchased Items      (from C04 order history, buy lines)
 *   - Rented Items         (from C04 order history + C05 rental engine)
 *   - AI Try-On Results    (A01 virtual try-on + A02 360° try-on video)
 *   - Saved Looks          (B01 Shop the Look)
 *
 * Distinct from Wishlist which is just products the customer wants to buy.
 */
export function WardrobePanel({
  allProducts,
  allLooks,
}: {
  allProducts: Product[];
  allLooks: Look[];
}) {
  const [active, setActive] = useState<SectionKey>("purchased");

  const productMap = useMemo(
    () => new Map(allProducts.map((p) => [p.id, p])),
    [allProducts],
  );
  const lookMap = useMemo(
    () => new Map(allLooks.map((l) => [l.slug, l])),
    [allLooks],
  );

  // Orders → purchased + rented item buckets.
  const [buckets, setBuckets] = useState<{
    purchased: PurchasedLine[];
    currentRentals: RentedLine[];
    pastRentals: RentedLine[];
  }>({ purchased: [], currentRentals: [], pastRentals: [] });

  useEffect(() => {
    const orders = loadOrders();
    const purchased: PurchasedLine[] = [];
    const currentRentals: RentedLine[] = [];
    const pastRentals: RentedLine[] = [];

    for (const o of orders) {
      if (o.status === "cancelled") continue;
      for (const line of o.lines) {
        const p = productMap.get(line.productId);
        if (!p) continue;
        if (line.kind === "buy") {
          purchased.push({
            orderId: o.id,
            product: p,
            placedAt: o.placedAt,
            status: o.status,
            size: line.variantId,
            price: line.price,
          });
        } else if (line.kind === "rent" && line.rental) {
          const returnDate = new Date(line.rental.returnDate);
          const bucket = returnDate.getTime() >= Date.now()
            ? currentRentals
            : pastRentals;
          bucket.push({
            orderId: o.id,
            product: p,
            placedAt: o.placedAt,
            status: o.status,
            size: line.variantId,
            rental: line.rental,
          });
        }
      }
    }
    setBuckets({ purchased, currentRentals, pastRentals });
  }, [productMap]);

  const { slugs: savedLookSlugs, toggle: toggleLook } = useLooksWardrobe();
  const savedLooks = savedLookSlugs
    .map((s) => lookMap.get(s))
    .filter((l): l is Look => Boolean(l));

  const { items: tryOns, remove: removeTryOn } = useTryOnWardrobe();

  const counts: Record<SectionKey, number> = {
    purchased: buckets.purchased.length,
    rented: buckets.currentRentals.length + buckets.pastRentals.length,
    tryons: tryOns.length,
    looks: savedLooks.length,
  };

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">My Wardrobe</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Your personal collection — pieces you own, pieces you&apos;ve rented,
          try-on snapshots, and saved looks.
        </p>
      </header>

      {/* Section tabs */}
      <div className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
        {SECTIONS.map((s) => {
          const current = active === s.key;
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => setActive(s.key)}
              className={
                "-mb-px shrink-0 border-b-2 px-4 py-2.5 text-xs font-bold uppercase tracking-[0.18em] transition-colors " +
                (current
                  ? "border-ink text-ink"
                  : "border-transparent text-ink-muted hover:text-ink")
              }
            >
              {s.label} ({counts[s.key]})
            </button>
          );
        })}
      </div>

      {active === "purchased" && (
        <PurchasedSection items={buckets.purchased} />
      )}
      {active === "rented" && (
        <RentedSection
          current={buckets.currentRentals}
          past={buckets.pastRentals}
        />
      )}
      {active === "tryons" && (
        <TryOnsSection items={tryOns} onRemove={removeTryOn} />
      )}
      {active === "looks" && (
        <SavedLooksSection
          looks={savedLooks}
          onRemove={(slug) => toggleLook(slug)}
        />
      )}
    </div>
  );
}

/* ─────────────── Purchased ─────────────── */

type PurchasedLine = {
  orderId: string;
  product: Product;
  placedAt: string;
  status: string;
  size: string;
  price: number;
};

function PurchasedSection({ items }: { items: PurchasedLine[] }) {
  if (items.length === 0) {
    return (
      <EmptyState
        Icon={TbHanger2}
        title="Nothing in your wardrobe yet"
        body="Once you buy something, it appears here as part of your collection."
        ctaLabel="Browse the Collection"
        ctaHref="/shop"
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {items.map((it, i) => (
        <li
          key={`${it.orderId}-${it.product.id}-${i}`}
          className="flex gap-4 border border-line bg-white p-4"
        >
          <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-md bg-surface">
            <Image
              src={it.product.images[0]}
              alt={it.product.name}
              fill
              sizes="80px"
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Link
              href={`/p/${it.product.slug}`}
              className="line-clamp-1 text-sm font-semibold text-ink hover:text-brand"
            >
              {it.product.name}
            </Link>
            <p className="text-xs text-ink-muted">
              Size {it.size} · {formatINR(it.price)}
            </p>
            <p className="text-[11px] text-ink-subtle">
              Purchased{" "}
              {new Date(it.placedAt).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })}{" "}
              · Order #{it.orderId}
            </p>
            <div className="mt-auto flex items-center gap-3 pt-1 text-[11px]">
              <Link
                href={`/account/orders/${it.orderId}`}
                className="font-semibold text-ink hover:text-brand"
              >
                View order
              </Link>
              <span className="text-ink-subtle">·</span>
              <Link
                href={`/p/${it.product.slug}`}
                className="font-semibold text-ink hover:text-brand"
              >
                Buy again
              </Link>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ─────────────── Rented ─────────────── */

type RentedLine = {
  orderId: string;
  product: Product;
  placedAt: string;
  status: string;
  size: string;
  rental: { startDate: string; durationDays: number; returnDate: string; deposit: number };
};

function RentedSection({
  current,
  past,
}: {
  current: RentedLine[];
  past: RentedLine[];
}) {
  if (current.length === 0 && past.length === 0) {
    return (
      <EmptyState
        Icon={TbCalendarClock}
        title="No rentals yet"
        body="Rent a piece for your next occasion — it shows up here with the return date."
        ctaLabel="Browse Rentals"
        ctaHref="/rent"
      />
    );
  }

  return (
    <div className="flex flex-col gap-10">
      {current.length > 0 && (
        <section>
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-brand-dark">
            Currently out ({current.length})
          </h2>
          <RentalList items={current} isActive />
        </section>
      )}
      {past.length > 0 && (
        <section>
          <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.22em] text-ink-muted">
            Past rentals ({past.length})
          </h2>
          <RentalList items={past} isActive={false} />
        </section>
      )}
    </div>
  );
}

function RentalList({
  items,
  isActive,
}: {
  items: RentedLine[];
  isActive: boolean;
}) {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {items.map((it, i) => (
        <li
          key={`${it.orderId}-${it.product.id}-${i}`}
          className={
            "flex gap-4 border bg-white p-4 " +
            (isActive ? "border-brand-dark/40" : "border-line")
          }
        >
          <div className="relative h-28 w-24 shrink-0 overflow-hidden rounded-md bg-surface">
            <Image
              src={it.product.images[0]}
              alt={it.product.name}
              fill
              sizes="96px"
              className="object-cover"
            />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <Link
              href={`/p/${it.product.slug}`}
              className="line-clamp-1 text-sm font-semibold text-ink hover:text-brand"
            >
              {it.product.name}
            </Link>
            <p className="text-xs text-ink-muted">
              Size {it.size} · {it.rental.durationDays} days
            </p>
            <p className="text-[11px] text-ink">
              {new Date(it.rental.startDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}{" "}
              →{" "}
              {new Date(it.rental.returnDate).toLocaleDateString("en-IN", {
                day: "numeric",
                month: "short",
              })}
            </p>
            <p className="text-[11px] text-ink-subtle">
              Deposit {formatINR(it.rental.deposit)} · Order #{it.orderId}
            </p>
            {isActive && (
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-brand-dark">
                <span className="h-1.5 w-1.5 rounded-full bg-brand-dark" />
                Return by{" "}
                {new Date(it.rental.returnDate).toLocaleDateString("en-IN", {
                  day: "numeric",
                  month: "short",
                })}
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ─────────────── AI Try-On Results ─────────────── */

function TryOnsSection({
  items,
  onRemove,
}: {
  items: ReturnType<typeof useTryOnWardrobe>["items"];
  onRemove: (id: string) => void;
}) {
  if (items.length === 0) {
    return (
      <EmptyState
        Icon={TbSparkles}
        title="No saved try-ons yet"
        body='On any product, use "Try On" to generate a virtual preview — save it here to compare later.'
        ctaLabel="Try something on"
        ctaHref="/shop"
      />
    );
  }

  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((t) => (
        <li key={t.id} className="group flex flex-col gap-2">
          <div className="relative aspect-[3/4] overflow-hidden rounded-2xl bg-surface">
            {t.kind === "video" && t.videoUrl ? (
              <video
                src={t.videoUrl}
                poster={t.mediaUrl}
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            ) : (
              <Image
                src={t.mediaUrl}
                alt={`Try-on of ${t.productName}`}
                fill
                sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 48vw"
                className="object-cover"
              />
            )}
            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-ink shadow-sm">
              {t.kind === "video" ? (
                <>
                  <TbMovie size={11} /> 360°
                </>
              ) : (
                <>
                  <TbSparkles size={11} /> Try-on
                </>
              )}
            </span>
            <button
              type="button"
              onClick={() => onRemove(t.id)}
              aria-label="Delete try-on"
              className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm hover:text-danger"
            >
              <TbTrash size={14} />
            </button>
          </div>
          <Link
            href={`/p/${t.productSlug}`}
            className="line-clamp-1 text-sm text-ink hover:text-brand"
          >
            {t.productName}
          </Link>
          <p className="text-[11px] text-ink-subtle">
            Saved{" "}
            {new Date(t.savedAt).toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
            })}
          </p>
        </li>
      ))}
    </ul>
  );
}

/* ─────────────── Saved Looks ─────────────── */

function SavedLooksSection({
  looks,
  onRemove,
}: {
  looks: Look[];
  onRemove: (slug: string) => void;
}) {
  if (looks.length === 0) {
    return (
      <EmptyState
        Icon={TbHanger2}
        title="No saved looks yet"
        body="Tap the heart on any look page to save the whole outfit here."
        ctaLabel="Browse looks"
        ctaHref="/shop"
      />
    );
  }

  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {looks.map((l) => (
        <li key={l.id} className="group relative flex flex-col gap-3">
          <Link
            href={`/looks/${l.slug}`}
            className="relative block aspect-[4/5] overflow-hidden rounded-2xl bg-surface"
          >
            <Image
              src={l.coverImage}
              alt={l.name}
              fill
              sizes="(min-width: 1024px) 30vw, (min-width: 640px) 46vw, 92vw"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-ink">
              {l.productIds.length}{" "}
              {l.productIds.length === 1 ? "item" : "items"}
            </span>
            <div className="absolute inset-x-4 bottom-4 text-white">
              <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-white/70">
                Look
              </p>
              <h3 className="mt-1 font-serif text-xl">{l.name}</h3>
            </div>
          </Link>

          <div className="flex gap-2">
            <Link
              href={`/looks/${l.slug}`}
              className="flex-1 bg-ink py-2 text-center text-[11px] font-bold uppercase tracking-[0.18em] text-white transition-colors hover:bg-brand-dark"
            >
              Open look
            </Link>
            <button
              type="button"
              onClick={() => onRemove(l.slug)}
              aria-label="Remove look from wardrobe"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-ink text-ink transition-colors hover:bg-ink hover:text-white"
            >
              <TbTrash size={14} />
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

/* ─────────────── Shared empty state ─────────────── */

function EmptyState({
  Icon,
  title,
  body,
  ctaLabel,
  ctaHref,
}: {
  Icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
}) {
  return (
    <div className="border border-dashed border-line-strong p-10 text-center">
      <Icon size={32} className="mx-auto text-ink-muted" />
      <p className="mt-3 font-serif text-xl text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{body}</p>
      <Link
        href={ctaHref}
        className="mt-5 inline-flex bg-ink px-6 py-3 text-xs font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#3a3a3a]"
      >
        {ctaLabel}
      </Link>
    </div>
  );
}
