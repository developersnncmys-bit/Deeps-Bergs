"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TbHeart, TbHeartFilled, TbShoppingBag } from "react-icons/tb";
import type { Look, Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/lib/cart/CartContext";
import { useLooksWardrobe } from "@/lib/wardrobe/looksWardrobe";
import { LookDateModal, type RentalWindow } from "./LookDateModal";
import {
  LookItemAddModal,
  type LookItemAddResult,
} from "./LookItemAddModal";

/**
 * Look detail page (SOW B01). Shows the look's cover, every piece in it, and
 * two ways to shop: the whole look in one go, or piece by piece. Rental items
 * share one date window picked in LookDateModal.
 */
export function LookDetail({
  look,
  products,
}: {
  look: Look;
  products: Product[];
}) {
  const { addItem, openDrawer } = useCart();
  const wardrobe = useLooksWardrobe();
  const saved = wardrobe.has(look.slug);

  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [recentlyAdded, setRecentlyAdded] = useState<string | null>(null);
  const [itemModal, setItemModal] = useState<{
    product: Product;
    mode: "buy" | "rent";
  } | null>(null);

  // SOW B01 — "Looks can mix rental and purchase items". The MIX refers to the
  // look's composition, not a user choice. The admin's look builder has
  // already pinned each piece to its rental or purchase slot; the customer
  // doesn't flip these on the frontend.
  //
  // Mode source of truth:
  //   1. If the look has an `items` array (new format), use that.
  //   2. Otherwise fall back to the product's own mode — rent if the product
  //      is rent-only, else buy (default to "take it home").
  const modeFor = (productId: string): "buy" | "rent" => {
    const match = look.items?.find((i) => i.productId === productId);
    if (match) return match.mode;
    const p = products.find((x) => x.id === productId);
    return p?.mode === "rent" ? "rent" : "buy";
  };

  const lines = useMemo(() => {
    return products.map((p) => {
      const mode = modeFor(p.id);
      const unitPrice =
        mode === "rent"
          ? p.rentalPricing?.[0]?.price ?? 0
          : p.price ?? 0;
      return { product: p, mode, unitPrice };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [products, look.items]);

  const rentalCount = lines.filter((l) => l.mode === "rent").length;

  const buySubtotal = lines
    .filter((l) => l.mode === "buy")
    .reduce((s, l) => s + l.unitPrice, 0);
  const rentSubtotal = lines
    .filter((l) => l.mode === "rent")
    .reduce((s, l) => s + l.unitPrice, 0);
  const rentalDeposit = lines
    .filter((l) => l.mode === "rent")
    .reduce((s, l) => s + (l.product.rentalDeposit ?? 0), 0);
  const total = buySubtotal + rentSubtotal + rentalDeposit;

  // Pick the first in-stock size per product — the look flow doesn't force
  // the user to tweak sizes here; they can change them in the cart drawer.
  const firstSize = (p: Product) =>
    p.variants.find((v) => v.inStock)?.size ?? p.variants[0]?.size ?? "Free";

  const addWholeLook = (window?: RentalWindow) => {
    for (const l of lines) {
      addItem({
        productId: l.product.id,
        size: firstSize(l.product),
        quantity: 1,
        mode: l.mode,
        ...(l.mode === "rent" && window
          ? {
              rentalDuration: window.durationDays,
              rentalStartISO: window.startISO,
            }
          : {}),
      });
    }
    setDateModalOpen(false);
    openDrawer();
  };

  const onShopWholeLook = () => {
    if (rentalCount > 0) {
      setDateModalOpen(true);
    } else {
      addWholeLook();
    }
  };

  // Opens the per-item confirmation modal (size + date for rentals, size-only
  // for buys). The user never silently gets an item with a guessed size or no
  // date — they confirm everything required to commit the cart line.
  const openItemModal = (p: Product, mode: "buy" | "rent") => {
    setItemModal({ product: p, mode });
  };

  const onItemConfirm = (r: LookItemAddResult) => {
    if (!itemModal) return;
    const { product, mode } = itemModal;
    addItem({
      productId: product.id,
      size: r.size,
      quantity: 1,
      mode,
      rentalDuration: r.rentalDuration,
      rentalStartISO: r.rentalStartISO,
    });
    setItemModal(null);
    setRecentlyAdded(product.id);
    window.setTimeout(() => setRecentlyAdded(null), 1200);
    openDrawer();
  };

  return (
    <div className="bg-white pb-20">
      {/* Breadcrumb */}
      <nav className="mx-auto max-w-[1500px] px-4 pt-8 text-[11px] uppercase tracking-[0.2em] text-ink-muted sm:px-6 lg:px-10">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2 text-ink-subtle">/</span>
        <span className="hover:text-ink">Looks</span>
        <span className="mx-2 text-ink-subtle">/</span>
        <span className="text-ink">{look.name}</span>
      </nav>

      {/* Hero */}
      <div className="mx-auto mt-6 grid max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-14 lg:px-10">
        {/* Left — cover. aspect-[3/4] + max-h cap stop the image from
            dominating the viewport on wide screens. */}
        <div className="relative aspect-[3/4] max-h-[620px] overflow-hidden rounded-[22px] bg-surface">
          <Image
            src={look.coverImage}
            alt={look.name}
            fill
            priority
            sizes="(min-width: 1024px) 55vw, 100vw"
            className="object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
          <span className="absolute left-5 top-5 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-ink">
            {products.length} {products.length === 1 ? "item" : "items"}
          </span>
          <button
            type="button"
            onClick={() => wardrobe.toggle(look.slug)}
            aria-pressed={saved}
            aria-label={saved ? "Remove from wardrobe" : "Save to wardrobe"}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-ink shadow-sm backdrop-blur transition-colors hover:bg-white"
          >
            {saved ? (
              <TbHeartFilled size={20} style={{ color: "var(--color-brand)" }} />
            ) : (
              <TbHeart size={20} />
            )}
          </button>
        </div>

        {/* Right — summary + actions */}
        <div className="flex flex-col gap-6 lg:py-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Look
            </p>
            <h1 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
              {look.name}
            </h1>
            {look.tags && look.tags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {look.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-line px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                  >
                    {t}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Price breakdown */}
          <dl className="flex flex-col gap-2 border-t border-line pt-4 text-sm">
            {buySubtotal > 0 && (
              <div className="flex items-center justify-between">
                <dt className="text-ink-muted">Buy items</dt>
                <dd className="font-semibold text-ink">{formatINR(buySubtotal)}</dd>
              </div>
            )}
            {rentSubtotal > 0 && (
              <>
                <div className="flex items-center justify-between">
                  <dt className="text-ink-muted">Rental ({rentalCount} {rentalCount === 1 ? "piece" : "pieces"})</dt>
                  <dd className="font-semibold text-ink">{formatINR(rentSubtotal)}</dd>
                </div>
                <div className="flex items-center justify-between text-xs text-ink-muted">
                  <dt>Refundable deposit</dt>
                  <dd>{formatINR(rentalDeposit)}</dd>
                </div>
              </>
            )}
            <div className="mt-2 flex items-baseline justify-between border-t border-line pt-3">
              <dt className="text-sm uppercase tracking-wider text-ink-muted">
                Total today
              </dt>
              <dd className="font-serif text-2xl text-ink">
                {formatINR(total)}
              </dd>
            </div>
          </dl>

          {/* Actions */}
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={onShopWholeLook}
              className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-4 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark"
            >
              <TbShoppingBag size={16} />
              Shop the whole look
            </button>
            <button
              type="button"
              onClick={() => {
                document
                  .getElementById("look-items")
                  ?.scrollIntoView({ behavior: "smooth", block: "start" });
              }}
              className="inline-flex items-center justify-center border border-ink px-6 py-4 text-[12px] font-bold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-ink hover:text-white"
            >
              Shop individually
            </button>
          </div>

          {rentalCount > 0 && (
            <p className="text-[11px] leading-relaxed text-ink-muted">
              This look has {rentalCount} rental {rentalCount === 1 ? "piece" : "pieces"} — we&apos;ll
              ask for one date window and apply it to every rental item.
              Deposit is refunded within 3 working days after return.
            </p>
          )}
        </div>
      </div>

      {/* Items grid */}
      <section id="look-items" className="mx-auto mt-16 max-w-[1500px] scroll-mt-24 px-4 sm:px-6 lg:px-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-muted">
              In this look
            </p>
            <h2 className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
              Piece by piece
            </h2>
          </div>
          <Link
            href="/shop"
            className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink underline-offset-[6px] hover:text-brand hover:underline"
          >
            Browse all →
          </Link>
        </div>

        {/* auto-fill with a max tile width stops 2-item looks from stretching
            each card to half the viewport; keeps tile size consistent whether
            the look has 2 pieces or 8. */}
        <ul
          className="grid gap-x-4 gap-y-10 sm:gap-x-5 lg:gap-x-6"
          style={{
            gridTemplateColumns:
              "repeat(auto-fill, minmax(min(100%, 240px), 1fr))",
          }}
        >
          {lines.map((l) => {
            const hasDiscount =
              l.product.mrp && l.product.price && l.product.mrp > l.product.price;
            return (
              <li key={l.product.id} className="group flex h-full flex-col gap-3">
                <Link
                  href={`/p/${l.product.slug}`}
                  className="relative block aspect-[3/4] overflow-hidden rounded-2xl bg-surface"
                >
                  <Image
                    src={l.product.images[0]}
                    alt={l.product.name}
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 32vw, 48vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-ink">
                    {l.mode === "rent" ? "Rent" : "Buy"}
                  </span>
                </Link>
                <div className="flex flex-1 flex-col gap-1">
                  {l.product.brand ? (
                    <p className="text-sm font-semibold text-ink">
                      {l.product.brand}
                    </p>
                  ) : (
                    <span className="sr-only">{l.product.name}</span>
                  )}
                  <h3 className="line-clamp-1 text-sm text-ink sm:text-base">
                    {l.product.name}
                  </h3>
                  <div className="flex items-baseline gap-2 text-sm">
                    <span className="font-semibold text-ink">
                      {l.mode === "rent"
                        ? `Rent from ${formatINR(l.unitPrice)}`
                        : formatINR(l.unitPrice)}
                    </span>
                    {hasDiscount && l.mode === "buy" && (
                      <span className="text-xs text-ink-subtle line-through">
                        {formatINR(l.product.mrp!)}
                      </span>
                    )}
                  </div>

                  {/* mt-auto pins the Add button to the bottom of the flex
                      column, so tiles with and without a brand line align. */}
                  <button
                    type="button"
                    onClick={() => openItemModal(l.product, l.mode)}
                    className={
                      "mt-auto inline-flex items-center justify-center gap-1.5 border py-2 text-[11px] font-bold uppercase tracking-[0.2em] transition-colors " +
                      (recentlyAdded === l.product.id
                        ? "border-success bg-success text-white"
                        : "border-ink text-ink hover:bg-ink hover:text-white")
                    }
                  >
                    {recentlyAdded === l.product.id
                      ? "Added"
                      : l.mode === "rent"
                        ? "Pick dates"
                        : "Add to bag"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <LookDateModal
        open={dateModalOpen}
        lookName={look.name}
        rentalCount={rentalCount}
        onClose={() => setDateModalOpen(false)}
        onConfirm={(w) => addWholeLook(w)}
      />

      <LookItemAddModal
        open={itemModal !== null}
        product={itemModal?.product ?? null}
        mode={itemModal?.mode ?? "buy"}
        onClose={() => setItemModal(null)}
        onConfirm={onItemConfirm}
      />
    </div>
  );
}
