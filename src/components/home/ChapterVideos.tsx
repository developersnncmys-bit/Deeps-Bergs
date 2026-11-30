"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { TbPlayerPlayFilled } from "react-icons/tb";
import { Container } from "@/components/ui/Container";
import { reels, type Reel } from "@/lib/mock-data/reels";
import { ReelPlayer } from "@/components/reels/ReelPlayer";

const AUTO_SCROLL_MS = 1800;

export function ChapterVideos() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  // Arm the auto-scroll only once the strip is on screen.
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (paused || openIndex != null || !inView) return;
    const el = scrollRef.current;
    if (!el) return;

    const id = window.setInterval(() => {
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
      if (atEnd) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        el.scrollBy({ left: el.clientWidth / 4 + 20, behavior: "smooth" });
      }
    }, AUTO_SCROLL_MS);

    return () => window.clearInterval(id);
  }, [paused, openIndex, inView]);

  return (
    <section
      id="chapter-videos"
      className="scroll-mt-20 border-t border-line bg-white py-16 sm:py-20 lg:py-24"
    >
      <Container>
        <div className="mb-8 flex flex-col items-center gap-3 text-center sm:mb-12">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-muted">
            Shoppable Video
          </p>
          <h2 className="font-sans text-2xl uppercase tracking-[0.15em] text-ink sm:text-3xl">
            Shop the Reels
          </h2>
          <p className="mx-auto max-w-md text-sm text-ink-muted">
            Brand drops and creator looks in a vertical feed. Every garment is
            tagged — tap the product to view or hit + to drop it in your bag.
          </p>
          <Link
            href="/videos"
            className="mt-1 inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-ink underline-offset-[6px] hover:text-brand hover:underline"
          >
            Open the full feed →
          </Link>
        </div>
      </Container>

      <div className="relative">
        <div
          ref={scrollRef}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          className="no-scrollbar overflow-x-auto scroll-smooth"
        >
          <div className="flex gap-4 px-4 sm:gap-5 sm:px-6 lg:gap-6 lg:px-10">
            {reels.map((r, i) => (
              <ReelTile key={r.id} reel={r} onOpen={() => setOpenIndex(i)} />
            ))}
            <div className="w-4 shrink-0 sm:w-6 lg:w-10" aria-hidden />
          </div>
        </div>
      </div>

      {openIndex != null && (
        <ReelPlayer
          reels={reels}
          startIndex={openIndex}
          onClose={() => setOpenIndex(null)}
        />
      )}
    </section>
  );
}

function ReelTile({ reel, onOpen }: { reel: Reel; onOpen: () => void }) {
  const first = reel.taggedProducts[0];
  return (
    <article className="group relative aspect-[2/3] w-[82vw] shrink-0 snap-start overflow-hidden rounded-[var(--radius-xl)] bg-surface sm:w-[52vw] lg:w-[22vw]">
      <Image
        src={reel.poster}
        alt={reel.label}
        fill
        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 52vw, 82vw"
        className="object-cover transition-transform duration-500 group-hover:scale-105"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-black/20" />

      {/* Source chip */}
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

      {/* Caption */}
      <div className="pointer-events-none absolute inset-x-3 bottom-[70px] z-10 text-white drop-shadow-[0_1px_8px_rgba(0,0,0,0.6)]">
        <p className="line-clamp-2 text-[12.5px] leading-[1.4] text-white/95">
          {reel.caption}
        </p>
      </div>

      {/* Mini product teaser — tapping opens the reel (products sheet is inside) */}
      <div className="pointer-events-none absolute inset-x-3 bottom-3 z-10 flex items-center gap-2 rounded-[6px] bg-white/95 py-1.5 pl-1.5 pr-2 shadow-lg backdrop-blur">
        <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-[4px] ring-1 ring-black/5">
          <Image src={first.thumb} alt="" fill sizes="36px" className="object-cover" />
        </span>
        <span className="flex min-w-0 flex-col leading-tight">
          <span className="truncate text-[12px] font-semibold text-ink">
            {first.name}
          </span>
          <span className="text-[11px] text-ink-muted">{first.priceLabel}</span>
        </span>
      </div>
    </article>
  );
}
