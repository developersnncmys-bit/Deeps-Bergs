"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  TbBrandInstagram,
  TbLink,
  TbCopy,
  TbCheck,
  TbShare3,
  TbTag,
} from "react-icons/tb";
import type { Creator, Product } from "@/lib/types";
import { formatINR } from "@/lib/utils";
import {
  setAttribution,
  logCreatorClick,
} from "@/lib/creators/attribution";
import {
  CURATION_EVENT,
  effectiveCuratedIds,
} from "@/lib/creators/curation";
import { products as allProducts } from "@/lib/mock-data";

export function CreatorStorefront({
  creator,
  products,
}: {
  creator: Creator;
  products: Product[];
}) {
  const [origin, setOrigin] = useState("deepsbergs.in");
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  // Server-rendered `products` reflects the mock seed. Once mounted we
  // re-resolve from the creator's self-serve curation (localStorage), so a
  // signed-in creator sees their edit reflected immediately.
  const [effectiveProducts, setEffectiveProducts] = useState<Product[]>(products);

  useEffect(() => {
    const byId = new Map(allProducts.map((p) => [p.id, p]));
    const resolve = () => {
      const ids = effectiveCuratedIds(creator.handle, creator.productIds);
      setEffectiveProducts(
        ids.map((id) => byId.get(id)).filter((p): p is Product => !!p),
      );
    };
    resolve();
    window.addEventListener(CURATION_EVENT, resolve);
    window.addEventListener("storage", resolve);
    return () => {
      window.removeEventListener(CURATION_EVENT, resolve);
      window.removeEventListener("storage", resolve);
    };
  }, [creator.handle, creator.productIds]);

  // Visiting the storefront directly also counts as a creator-driven touch —
  // persist attribution so any onward PDP add-to-cart stays credited to them.
  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.host || "deepsbergs.in");
    }
    setAttribution(creator.handle, creator.code);
    logCreatorClick(creator.handle, `/creators/${creator.handle}`);
  }, [creator.handle, creator.code]);

  const affiliateLink = useMemo(
    () => `https://${origin}/?ref=${creator.handle}`,
    [origin, creator.handle],
  );

  const copy = async (text: string, which: "link" | "code") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    if (which === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    }
  };

  const share = async () => {
    const text = `Shop ${creator.name}'s edit on Deeps & Bergs — use code ${creator.code}`;
    if (typeof navigator !== "undefined" && "share" in navigator) {
      try {
        await navigator.share({
          title: `${creator.name} · Deeps & Bergs`,
          text,
          url: affiliateLink,
        });
        return;
      } catch {
        /* user cancelled */
      }
    }
    copy(affiliateLink, "link");
  };

  return (
    <div className="bg-bg text-ink">
      {/* Cover hero */}
      <section className="relative h-[60vh] min-h-[480px] w-full overflow-hidden bg-ink">
        {creator.video ? (
          <video
            src={creator.video}
            poster={creator.cover}
            autoPlay
            loop
            muted
            playsInline
            className="h-full w-full object-cover opacity-80"
          />
        ) : (
          <Image
            src={creator.cover}
            alt={creator.name}
            fill
            sizes="100vw"
            className="object-cover opacity-80"
            priority
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        <div className="absolute inset-x-0 bottom-0 px-6 pb-10 lg:px-10 lg:pb-16">
          <div className="mx-auto flex max-w-[1340px] items-end justify-between gap-6">
            <div className="flex items-end gap-4 text-white">
              <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full ring-2 ring-white/80 sm:h-24 sm:w-24">
                <Image
                  src={creator.avatar}
                  alt={creator.name}
                  fill
                  sizes="96px"
                  className="object-cover"
                />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.3em] text-white/70">
                  @{creator.handle}
                </p>
                <h1
                  style={{ fontFamily: "var(--font-raleway)" }}
                  className="mt-1 text-3xl sm:text-4xl lg:text-5xl"
                >
                  {creator.name}
                </h1>
                {creator.tagline && (
                  <p className="mt-2 max-w-md text-sm text-white/80 sm:text-base">
                    {creator.tagline}
                  </p>
                )}
              </div>
            </div>
            <div className="hidden items-center gap-5 text-white/80 lg:flex">
              {creator.followers && (
                <Stat label="Audience" value={creator.followers} />
              )}
              {creator.since && (
                <Stat label="Creator since" value={String(creator.since)} />
              )}
              <Stat label="Pieces curated" value={String(effectiveProducts.length)} />
            </div>
          </div>
        </div>
      </section>

      {/* Affiliate strip */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-[1340px] gap-4 px-6 py-6 lg:grid-cols-[1fr_1fr_auto] lg:items-center lg:gap-6 lg:px-10">
          <button
            type="button"
            onClick={() => copy(creator.code, "code")}
            className="flex items-center justify-between gap-3 border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-ink"
          >
            <div className="flex items-center gap-3">
              <TbTag size={18} className="text-brand-dark" />
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
                  Discount code
                </p>
                <p className="mt-0.5 font-serif text-lg text-ink">
                  {creator.code}
                </p>
              </div>
            </div>
            <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">
              {copiedCode ? (
                <>
                  <TbCheck size={14} /> Copied
                </>
              ) : (
                <>
                  <TbCopy size={14} /> Copy
                </>
              )}
            </span>
          </button>

          <button
            type="button"
            onClick={() => copy(affiliateLink, "link")}
            className="flex items-center justify-between gap-3 border border-line bg-surface px-4 py-3 text-left transition-colors hover:border-ink"
          >
            <div className="flex min-w-0 items-center gap-3">
              <TbLink size={18} className="text-brand-dark" />
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
                  Affiliate link
                </p>
                <p className="mt-0.5 truncate text-sm text-ink">
                  {affiliateLink}
                </p>
              </div>
            </div>
            <span className="flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">
              {copiedLink ? (
                <>
                  <TbCheck size={14} /> Copied
                </>
              ) : (
                <>
                  <TbCopy size={14} /> Copy
                </>
              )}
            </span>
          </button>

          <div className="flex items-center gap-2">
            {creator.instagram && (
              <a
                href={`https://instagram.com/${creator.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center gap-2 border border-line-strong px-4 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-surface"
              >
                <TbBrandInstagram size={16} /> Instagram
              </a>
            )}
            <button
              type="button"
              onClick={share}
              className="inline-flex h-11 items-center gap-2 bg-ink px-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#2a2a2a]"
            >
              <TbShare3 size={16} /> Share
            </button>
          </div>
        </div>
      </section>

      {/* Curated edit */}
      <section className="mx-auto max-w-[1340px] px-6 py-16 lg:px-10 lg:py-24">
        <header className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              The edit
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
              Curated by {creator.name.split(" ")[0]}.
            </h2>
          </div>
          <p className="hidden text-sm text-ink-muted sm:block">
            Every piece below is tagged to @{creator.handle}. Click through to
            shop with their code applied.
          </p>
        </header>

        {effectiveProducts.length === 0 ? (
          <div className="border border-line bg-white p-10 text-center text-sm text-ink-muted">
            This creator hasn&apos;t published any pieces yet. Check back soon.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {effectiveProducts.map((p) => (
              <CreatorProductCard
                key={p.id}
                product={p}
                creatorHandle={creator.handle}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-l border-white/20 pl-5">
      <p
        className="text-xl font-bold"
        style={{ fontFamily: "var(--font-philosopher)" }}
      >
        {value}
      </p>
      <p className="mt-1 text-[10px] uppercase tracking-[0.25em] text-white/60">
        {label}
      </p>
    </div>
  );
}

function CreatorProductCard({
  product,
  creatorHandle,
}: {
  product: Product;
  creatorHandle: string;
}) {
  const minRent = product.rentalPricing?.[0];
  const canRent = product.mode === "rent" || product.mode === "both";
  const href = `/p/${product.slug}?ref=${creatorHandle}`;

  return (
    <Link href={href} className="group flex flex-col gap-3">
      <div className="relative aspect-[3/4] overflow-hidden bg-surface">
        <Image
          src={product.images[0]}
          alt={product.name}
          fill
          sizes="(min-width: 1024px) 280px, 45vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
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
            <span className="font-semibold text-ink">
              {formatINR(product.price)}
            </span>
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
