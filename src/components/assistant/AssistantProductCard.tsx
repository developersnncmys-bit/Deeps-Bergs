"use client";

import Image from "next/image";
import Link from "next/link";
import { TbLayoutGrid, TbMessage } from "react-icons/tb";
import type { AssistantProductCard } from "@/lib/assistant/engine";

/**
 * Rich product card shown inside an assistant message (SOW A06).
 * One hero on the left, a 2×2 grid of related pieces on the right, plus
 * a "View Items" overlay and an "Ask More" button that fires another
 * assistant query about this piece.
 */
export function AssistantProductCardView({
  card,
  onAskMore,
  onClose,
}: {
  card: AssistantProductCard;
  onAskMore: (q: string) => void;
  onClose: () => void;
}) {
  const { hero, related, description } = card;

  return (
    <div className="w-full overflow-hidden rounded-[18px] border border-line bg-white">
      <div className="grid grid-cols-[1.4fr_1fr] gap-2 p-2">
        {/* Hero */}
        <Link
          href={`/p/${hero.slug}`}
          onClick={onClose}
          className="group relative block aspect-[4/5] overflow-hidden rounded-[12px] bg-surface"
        >
          <Image
            src={hero.images[0]}
            alt={hero.name}
            fill
            sizes="220px"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        {/* Related 2×2 grid */}
        <div className="relative grid aspect-square grid-cols-2 grid-rows-2 gap-2">
          {related.slice(0, 4).map((r) => (
            <Link
              key={r.id}
              href={`/p/${r.slug}`}
              onClick={onClose}
              className="group relative overflow-hidden rounded-[10px] bg-surface"
            >
              <Image
                src={r.images[0]}
                alt={r.name}
                fill
                sizes="110px"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </Link>
          ))}
          {/* View all overlay — centred over the grid like the Maya ref */}
          {related.length > 0 && (
            <Link
              href={`/p/${hero.slug}`}
              onClick={onClose}
              className="absolute left-1/2 top-1/2 inline-flex -translate-x-1/2 -translate-y-1/2 items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-semibold text-ink shadow-md backdrop-blur hover:bg-white"
            >
              <TbLayoutGrid size={12} />
              View items
            </Link>
          )}
        </div>
      </div>

      <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-1">
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-1 font-serif text-base text-ink">
            {hero.name}
          </h3>
          {description && (
            <p className="mt-1 line-clamp-2 text-[12px] text-ink-muted">
              {description}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onAskMore(`Tell me more about ${hero.name}`)}
          className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-tint px-3 py-1.5 text-[11px] font-semibold text-brand-dark transition-colors hover:bg-brand-tint/70"
        >
          <TbMessage size={12} />
          Ask more
        </button>
      </div>
    </div>
  );
}
