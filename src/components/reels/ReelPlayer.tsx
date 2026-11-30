"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  TbChevronDown,
  TbChevronUp,
  TbShoppingBag,
  TbVolume,
  TbVolumeOff,
  TbX,
} from "react-icons/tb";
import type { Reel, ReelTaggedProduct } from "@/lib/mock-data/reels";
import { useCart } from "@/lib/cart/CartContext";
import { formatSize } from "@/lib/utils";

const MUTE_KEY = "dbf.reel.muted";

/**
 * Reel-style modal. Takes the full list + a start index so up/down navigation
 * works (SOW B02: "Reels style vertical feed"). Mute state is remembered
 * across reels via sessionStorage, and the tagged products sit in a half-sheet
 * that keeps the video playing above (SOW: "add to cart from the video").
 */
export function ReelPlayer({
  reels,
  startIndex,
  onClose,
}: {
  reels: Reel[];
  startIndex: number;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [index, setIndex] = useState(startIndex);
  const [muted, setMuted] = useState<boolean>(true);
  const [sheetOpen, setSheetOpen] = useState(false);

  const current = reels[index];
  const canUp = index > 0;
  const canDown = index < reels.length - 1;

  useEffect(() => setMounted(true), []);

  // Pull persisted mute pref once on mount.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(MUTE_KEY);
      if (raw != null) setMuted(raw === "1");
    } catch {
      /* ignore */
    }
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      const next = !m;
      try {
        sessionStorage.setItem(MUTE_KEY, next ? "1" : "0");
      } catch {
        /* ignore */
      }
      return next;
    });
  }, []);

  // Lock scroll + hotkeys (Esc close, ↑/↓ or j/k navigation).
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (sheetOpen) setSheetOpen(false);
        else onClose();
      } else if ((e.key === "ArrowDown" || e.key === "j") && canDown) {
        setIndex((i) => i + 1);
        setSheetOpen(false);
      } else if ((e.key === "ArrowUp" || e.key === "k") && canUp) {
        setIndex((i) => i - 1);
        setSheetOpen(false);
      } else if (e.key === "m") {
        toggleMute();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [canUp, canDown, onClose, sheetOpen, toggleMute]);

  // Wheel = next/prev (throttled so a single scroll doesn't skip five reels).
  const wheelLockedUntil = useRef(0);
  const onWheel = (e: React.WheelEvent) => {
    if (sheetOpen) return;
    const now = Date.now();
    if (now < wheelLockedUntil.current) return;
    if (e.deltaY > 20 && canDown) {
      setIndex((i) => i + 1);
      wheelLockedUntil.current = now + 350;
    } else if (e.deltaY < -20 && canUp) {
      setIndex((i) => i - 1);
      wheelLockedUntil.current = now + 350;
    }
  };

  // Vertical swipe on touch.
  const touchStartY = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartY.current == null) return;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartY.current = null;
    if (dy < -50 && canDown) setIndex((i) => i + 1);
    else if (dy > 50 && canUp) setIndex((i) => i - 1);
  };

  if (!mounted || !current) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={current.label}
      onClick={onClose}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-sm"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        onWheel={onWheel}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="relative aspect-[9/16] h-[90vh] max-h-[800px] w-auto max-w-full overflow-hidden rounded-[var(--radius-xl)] bg-black shadow-2xl"
      >
        {current.video ? (
          <video
            key={current.id}
            src={current.video}
            poster={current.poster}
            autoPlay
            loop
            muted={muted}
            playsInline
            className="h-full w-full object-cover"
          />
        ) : (
          <Image
            src={current.poster}
            alt={current.label}
            fill
            sizes="420px"
            className="object-cover"
          />
        )}

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/40" />

        <SourceBadge source={current.source} />
        <ReelCaption caption={current.caption} />

        {/* Top-right controls — close + mute */}
        <div className="absolute right-3 top-3 z-20 flex flex-col gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors hover:bg-black/80"
          >
            <TbX size={18} />
          </button>
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? "Unmute" : "Mute"}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors hover:bg-black/80"
          >
            {muted ? <TbVolumeOff size={18} /> : <TbVolume size={18} />}
          </button>
        </div>

        {/* Vertical nav arrows (desktop) */}
        <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden -translate-x-1/2 flex-col items-center justify-between py-6 sm:flex">
          <button
            type="button"
            disabled={!canUp}
            onClick={() => setIndex((i) => i - 1)}
            aria-label="Previous reel"
            className={
              "pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur transition-opacity " +
              (canUp ? "opacity-90 hover:bg-black/60" : "opacity-20")
            }
          >
            <TbChevronUp size={18} />
          </button>
          <button
            type="button"
            disabled={!canDown}
            onClick={() => setIndex((i) => i + 1)}
            aria-label="Next reel"
            className={
              "pointer-events-auto flex h-10 w-10 items-center justify-center rounded-full border border-white/40 bg-black/40 text-white backdrop-blur transition-opacity " +
              (canDown ? "opacity-90 hover:bg-black/60" : "opacity-20")
            }
          >
            <TbChevronDown size={18} />
          </button>
        </div>

        {/* Products chip (collapsed state) */}
        {!sheetOpen && (
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            className="absolute inset-x-3 bottom-3 z-20 flex items-center gap-3 rounded-[10px] bg-white/95 py-2 pl-2 pr-4 shadow-lg backdrop-blur transition-colors hover:bg-white"
          >
            <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-[6px] ring-1 ring-black/10">
              <Image
                src={current.taggedProducts[0].thumb}
                alt=""
                fill
                sizes="40px"
                className="object-cover"
              />
            </span>
            <span className="flex min-w-0 flex-1 flex-col text-left">
              <span className="truncate text-[13px] font-semibold text-ink">
                {current.taggedProducts.length === 1
                  ? current.taggedProducts[0].name
                  : `${current.taggedProducts.length} tagged products`}
              </span>
              <span className="text-[11px] text-ink-muted">
                Tap to shop
              </span>
            </span>
            <TbShoppingBag size={18} className="text-ink" />
          </button>
        )}

        {/* Products half-sheet */}
        {sheetOpen && (
          <ProductsSheet
            reelId={current.id}
            products={current.taggedProducts}
            onClose={() => setSheetOpen(false)}
          />
        )}
      </div>
    </div>,
    document.body,
  );
}

/* ─────────────── Sub-components ─────────────── */

function SourceBadge({ source }: { source: Reel["source"] }) {
  if (source.kind === "brand") {
    return (
      <span className="absolute left-3 top-3 z-10 rounded-[4px] bg-ink px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white shadow-sm">
        Brand
      </span>
    );
  }
  return (
    <Link
      href={`/creators/${source.handle.replace(/^@/, "")}`}
      className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white bg-black/20 py-1 pl-1 pr-3 text-[11px] font-semibold text-white backdrop-blur"
    >
      <span className="relative h-5 w-5 overflow-hidden rounded-full">
        <Image src={source.avatar} alt="" fill sizes="20px" className="object-cover" />
      </span>
      {source.handle}
    </Link>
  );
}

function ReelCaption({ caption }: { caption: string }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="pointer-events-auto absolute inset-x-3 bottom-[80px] z-10 text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
      <p
        className={
          "text-[13px] leading-[1.4] text-white/95 " +
          (expanded ? "" : "line-clamp-2")
        }
      >
        {caption}
      </p>
      {caption.length > 70 && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
          className="mt-0.5 text-[11px] font-semibold text-white/70 hover:text-white"
        >
          {expanded ? "less" : "more"}
        </button>
      )}
    </div>
  );
}

function ProductsSheet({
  reelId,
  products,
  onClose,
}: {
  reelId: string;
  products: ReelTaggedProduct[];
  onClose: () => void;
}) {
  return (
    <div className="absolute inset-x-0 bottom-0 z-30 max-h-[70%] overflow-y-auto rounded-t-[22px] bg-white pb-4 pt-3 shadow-[0_-6px_20px_rgba(0,0,0,0.25)]">
      <div className="mx-auto mb-2 h-1 w-10 rounded-full bg-line" />
      <div className="flex items-center justify-between px-5 pb-3">
        <h3 className="text-sm font-semibold text-ink">
          {products.length} {products.length === 1 ? "product" : "products"} in this reel
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close products"
          className="flex h-8 w-8 items-center justify-center rounded-full text-ink hover:bg-bg"
        >
          <TbX size={16} />
        </button>
      </div>
      <ul className="flex flex-col divide-y divide-line px-5">
        {products.map((p) => (
          <ProductRow key={p.id} reelId={reelId} product={p} />
        ))}
      </ul>
    </div>
  );
}

function ProductRow({
  reelId,
  product,
}: {
  reelId: string;
  product: ReelTaggedProduct;
}) {
  const { addItem, openDrawer } = useCart();
  const [size, setSize] = useState(product.sizes[0] ?? "Free");
  const [added, setAdded] = useState(false);

  const onAdd = () => {
    addItem({
      productId: product.id,
      size,
      quantity: 1,
      mode: product.mode,
      source: `video:${reelId}`, // SOW B02 — sales attribution to the reel
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
    openDrawer();
  };

  return (
    <li className="flex items-center gap-3 py-3">
      <Link
        href={`/p/${product.slug}`}
        className="relative h-16 w-14 shrink-0 overflow-hidden rounded-[6px] bg-surface ring-1 ring-black/5"
      >
        <Image
          src={product.thumb}
          alt=""
          fill
          sizes="56px"
          className="object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <Link
          href={`/p/${product.slug}`}
          className="truncate text-sm font-semibold text-ink hover:text-brand"
        >
          {product.name}
        </Link>
        <span className="text-[12px] text-ink-muted">{product.priceLabel}</span>
        {product.sizes.length > 1 && (
          <div className="mt-1 flex flex-wrap gap-1">
            {product.sizes.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSize(s)}
                aria-pressed={size === s}
                className={
                  "min-w-7 rounded-full border px-2 py-0.5 text-[10px] font-semibold transition-colors " +
                  (size === s
                    ? "border-ink bg-ink text-white"
                    : "border-line text-ink hover:border-ink")
                }
              >
                {formatSize(s)}
              </button>
            ))}
          </div>
        )}
      </div>
      <button
        type="button"
        onClick={onAdd}
        aria-label={`Add ${product.name} to bag`}
        className={
          "flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white transition-colors " +
          (added ? "bg-success" : "bg-ink hover:bg-brand")
        }
      >
        {added ? (
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" aria-hidden>
            <path d="M5 12l5 5 9-11" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <TbShoppingBag size={16} />
        )}
      </button>
    </li>
  );
}
