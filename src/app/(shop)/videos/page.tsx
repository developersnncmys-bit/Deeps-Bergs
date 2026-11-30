"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TbPlayerPlayFilled } from "react-icons/tb";
import { reels, type Reel } from "@/lib/mock-data/reels";
import { ReelPlayer } from "@/components/reels/ReelPlayer";

/**
 * SOW B02 — full shoppable reel feed. Pinterest-style masonry of reel
 * posters; tapping any opens the vertical ReelPlayer with swipe navigation,
 * mute persistence, and in-video products half-sheet.
 */
export default function VideosPage() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <div className="bg-white pb-20">
      <nav className="mx-auto max-w-[1500px] px-4 pt-8 text-[11px] uppercase tracking-[0.2em] text-ink-muted sm:px-6 lg:px-10">
        <Link href="/" className="hover:text-ink">
          Home
        </Link>
        <span className="mx-2 text-ink-subtle">/</span>
        <span className="text-ink">Videos</span>
      </nav>

      <header className="pb-6 pt-8 text-center">
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-muted">
          Shoppable video
        </p>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">
          Shop the Reels
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
          Brand drops and creator looks in a vertical feed. Tap any reel to
          play — scroll or swipe up for the next.
        </p>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 sm:px-6 lg:px-10">
        <div className="columns-2 gap-4 sm:columns-3 sm:gap-5 lg:columns-4 lg:gap-6">
          {reels.map((r, i) => (
            <FeedTile key={r.id} reel={r} onOpen={() => setOpenIndex(i)} />
          ))}
        </div>
      </div>

      {openIndex != null && (
        <ReelPlayer
          reels={reels}
          startIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </div>
  );
}

function FeedTile({ reel, onOpen }: { reel: Reel; onOpen: () => void }) {
  const first = reel.taggedProducts[0];
  return (
    <article className="group relative mb-4 inline-block w-full break-inside-avoid overflow-hidden rounded-[var(--radius-xl)] bg-surface sm:mb-5 lg:mb-6">
      <div className="relative aspect-[3/5] w-full">
        <Image
          src={reel.poster}
          alt={reel.label}
          fill
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/20" />

        {reel.source.kind === "brand" ? (
          <span className="absolute left-3 top-3 z-10 rounded-[4px] bg-ink px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white shadow-sm">
            Brand
          </span>
        ) : (
          <span className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white bg-transparent py-1 pl-1 pr-3 text-[11px] font-semibold text-white">
            <span className="relative h-5 w-5 overflow-hidden rounded-full">
              <Image src={reel.source.avatar} alt="" fill sizes="20px" className="object-cover" />
            </span>
            {reel.source.handle}
          </span>
        )}

        <span className="pointer-events-none absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg">
          <TbPlayerPlayFilled size={18} />
        </span>

        <button
          type="button"
          onClick={onOpen}
          aria-label={`Watch ${reel.label}`}
          className="absolute inset-0 z-10"
        />

        <div className="pointer-events-none absolute inset-x-3 bottom-[62px] z-10 text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
          <p className="line-clamp-2 text-[12px] leading-[1.4] text-white/95">
            {reel.caption}
          </p>
        </div>

        <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center gap-2 rounded-[6px] bg-white/95 py-1.5 pl-1.5 pr-2 shadow-lg backdrop-blur">
          <span className="relative h-8 w-8 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-black/5">
            <Image src={first.thumb} alt="" fill sizes="32px" className="object-cover" />
          </span>
          <span className="flex min-w-0 flex-col leading-tight">
            <span className="truncate text-[12px] font-semibold text-ink">
              {first.name}
            </span>
            <span className="text-[11px] text-ink-muted">
              {first.priceLabel}
            </span>
          </span>
        </div>
      </div>
    </article>
  );
}
