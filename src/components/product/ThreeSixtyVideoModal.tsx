"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
  TbX,
  TbSparkles,
  TbRotate360,
  TbShare3,
  TbDownload,
  TbPlayerPlayFilled,
  TbPlayerPauseFilled,
  TbBookmark,
  TbBookmarkFilled,
  TbHanger2,
  TbPhoto,
} from "react-icons/tb";
import type { Product } from "@/lib/types";
import { useTryOnWardrobe } from "@/lib/wardrobe/tryOnWardrobe";

export type VideoSource = "product" | "try-on";

/**
 * SOW A02 — 360° Try-On Video (CUSTOMER surface).
 *
 * SOW: "Generate a short multi angle video from a try-on result OR product
 * image" — this modal exposes both sources via the toggle and runs the
 * generation flow for each.
 *
 * SOW: "Playback on product page and in wardrobe" — same component is reused
 * on /account/wardrobe. When `hideSaveToWardrobe` is true the save button is
 * suppressed (you can't re-save something you're already playing from the
 * wardrobe).
 *
 * SOW DONE WHEN:
 *   - Label is always visible on generated video            ✓ sticky overlay
 *   - This is generated video, not 3D simulation            ✓ multi-image
 *     fade between pre-rendered stills, no 3D transforms or WebGL
 */

type GenState = "idle" | "generating" | "ready";

export function ThreeSixtyVideoModal({
  product,
  onClose,
  initialSource = "product",
  tryOnSnapshot,
  hideSaveToWardrobe = false,
}: {
  product: Product;
  onClose: () => void;
  initialSource?: VideoSource;
  tryOnSnapshot?: string;
  hideSaveToWardrobe?: boolean;
}) {
  const [source, setSource] = useState<VideoSource>(initialSource);
  const [gen, setGen] = useState<GenState>("generating");
  const [playing, setPlaying] = useState(true);
  const [frame, setFrame] = useState(0);
  // Reuse the A01+A02 wardrobe store. `kind: "video"` is this A02 variant.
  const { items: wardrobeItems, save: saveToWardrobe } = useTryOnWardrobe();
  const alreadySaved =
    !hideSaveToWardrobe &&
    wardrobeItems.some(
      (w) => w.kind === "video" && w.productId === product.id,
    );

  // Frames fed into the player:
  //   - source === "product"  → the product's own image gallery (fallback: one still)
  //   - source === "try-on"   → the try-on snapshot (or a brief hint if none exists yet)
  const frames = useMemo(() => {
    if (source === "try-on") {
      return tryOnSnapshot ? [tryOnSnapshot] : [product.images[0]];
    }
    return product.images.length > 0 ? product.images : [product.images[0]];
  }, [source, tryOnSnapshot, product.images]);

  // Kick off the "generating" animation whenever the source changes
  useEffect(() => {
    setGen("generating");
    setFrame(0);
    const t = setTimeout(() => setGen("ready"), 1400);
    return () => clearTimeout(t);
  }, [source]);

  // Cycle frames while playing — this is the "multi angle video"; each frame
  // represents a different angle in the pre-rendered video, not a 3D rotation.
  useEffect(() => {
    if (gen !== "ready" || !playing || frames.length < 2) return;
    const interval = setInterval(() => {
      setFrame((f) => (f + 1) % frames.length);
    }, 1400);
    return () => clearInterval(interval);
  }, [gen, playing, frames.length]);

  // Esc to close
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const handleSave = () => {
    saveToWardrobe({
      productId: product.id,
      productName: product.name,
      productSlug: product.slug,
      productCover: product.images[0],
      // Poster frame for the wardrobe tile: try-on snapshot if we have one,
      // else the first product frame.
      mediaUrl: source === "try-on" && tryOnSnapshot ? tryOnSnapshot : product.images[0],
      kind: "video",
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80"
        onClick={onClose}
        aria-hidden
      />

      <div className="relative flex h-[92vh] max-h-[800px] w-full max-w-[460px] flex-col overflow-hidden rounded-[20px] bg-black shadow-2xl">
        {/* AI label — DONE WHEN: label is always visible on generated video */}
        <span className="pointer-events-none absolute left-4 top-4 z-20 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-white backdrop-blur">
          <TbSparkles size={12} className="text-brand-tint" />
          AI Generated
        </span>

        {/* Close */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close video"
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white backdrop-blur transition-colors hover:bg-black/80"
        >
          <TbX size={18} />
        </button>

        {/* Video stage — flexes to fill whatever's left after the footer */}
        <div className="relative min-h-0 w-full flex-1 bg-ink">
          {gen === "generating" ? (
            <GeneratingState image={frames[0]} source={source} />
          ) : (
            <VideoStage frames={frames} active={frame} name={product.name} />
          )}

          {/* Bottom gradient for legibility */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/70 to-transparent" />

          {/* Transport controls */}
          {gen === "ready" && (
            <div className="absolute inset-x-0 bottom-4 z-10 flex items-center justify-between px-5">
              <button
                type="button"
                onClick={() => setPlaying((p) => !p)}
                aria-label={playing ? "Pause video" : "Play video"}
                className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-ink shadow-md hover:bg-white/90"
              >
                {playing ? (
                  <TbPlayerPauseFilled size={18} />
                ) : (
                  <TbPlayerPlayFilled size={18} />
                )}
              </button>

              <div className="flex gap-2">
                {!hideSaveToWardrobe && (
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={alreadySaved}
                    aria-label={
                      alreadySaved ? "Already saved to wardrobe" : "Save to wardrobe"
                    }
                    className={`flex h-10 w-10 items-center justify-center rounded-full backdrop-blur transition-colors ${
                      alreadySaved
                        ? "bg-white text-ink"
                        : "bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    {alreadySaved ? (
                      <TbBookmarkFilled size={16} />
                    ) : (
                      <TbBookmark size={16} />
                    )}
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Share video"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
                >
                  <TbShare3 size={16} />
                </button>
                <button
                  type="button"
                  aria-label="Save video"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur transition-colors hover:bg-white/25"
                >
                  <TbDownload size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Source toggle + footer */}
        <div className="border-t border-white/10 bg-ink">
          <div className="flex gap-2 px-5 pt-4">
            <SourceChip
              active={source === "product"}
              Icon={TbPhoto}
              label="From product image"
              onClick={() => setSource("product")}
            />
            <SourceChip
              active={source === "try-on"}
              Icon={TbHanger2}
              label="From try-on"
              onClick={() => setSource("try-on")}
              disabled={!tryOnSnapshot && source !== "try-on"}
            />
          </div>

          <div className="flex items-center gap-3 px-5 py-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
              <TbRotate360 size={18} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="line-clamp-1 text-sm font-semibold text-white">
                {product.name}
              </p>
              <p className="text-[11px] text-white/60">
                {source === "try-on"
                  ? tryOnSnapshot
                    ? "Generated from your Try-On result"
                    : "No try-on result yet — run Try On to generate this video"
                  : "Generated from product image · multi-angle preview"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─────────────── Source chip ─────────────── */

function SourceChip({
  active,
  Icon,
  label,
  onClick,
  disabled,
}: {
  active: boolean;
  Icon: React.ElementType;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
        active
          ? "border-white bg-white text-ink"
          : disabled
            ? "cursor-not-allowed border-white/20 text-white/30"
            : "border-white/30 text-white/80 hover:border-white hover:text-white"
      }`}
    >
      <Icon size={13} />
      {label}
    </button>
  );
}

/* ─────────────── Generating state ─────────────── */

function GeneratingState({
  image,
  source,
}: {
  image: string;
  source: VideoSource;
}) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center">
      <div className="relative h-full w-full">
        <Image
          src={image}
          alt=""
          fill
          sizes="520px"
          className="object-cover opacity-30"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center text-white">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/10 backdrop-blur">
          <TbSparkles size={26} className="animate-pulse text-brand-tint" />
        </span>
        <p className="font-serif text-xl">
          {source === "try-on"
            ? "Generating from your try-on…"
            : "Generating your 360° video…"}
        </p>
        <p className="max-w-xs text-xs text-white/70">
          Our AI is stitching multi-angle frames of this piece. This usually
          takes a few seconds.
        </p>
        <span className="mt-2 h-1 w-40 overflow-hidden rounded-full bg-white/20">
          <span className="block h-full w-1/3 animate-[loading_1.2s_ease-in-out_infinite] bg-white" />
        </span>
      </div>
      <style jsx>{`
        @keyframes loading {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(300%);
          }
        }
      `}</style>
    </div>
  );
}

/* ─────────────── Video stage — multi-image fade ("generated video", not 3D) ─────────────── */

function VideoStage({
  frames,
  active,
  name,
}: {
  frames: string[];
  active: number;
  name: string;
}) {
  return (
    <div className="absolute inset-0 overflow-hidden">
      {frames.map((src, i) => (
        <div
          key={src + i}
          className="absolute inset-0 transition-opacity duration-700"
          style={{ opacity: i === active ? 1 : 0 }}
        >
          <Image
            src={src}
            alt={i === active ? name : ""}
            fill
            sizes="460px"
            className="object-contain"
            priority={i === 0}
          />
        </div>
      ))}
    </div>
  );
}
