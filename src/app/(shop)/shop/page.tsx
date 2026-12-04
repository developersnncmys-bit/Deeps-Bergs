import { Suspense } from "react";
import type { SectionId } from "@/lib/types";
import { products, categories } from "@/lib/mock-data";
import { ShopAllCatalog } from "@/components/shop/ShopAllCatalog";

const VALID_SECTIONS: SectionId[] = ["wedding", "contemporary", "activewear"];

/**
 * SOW C01 — "Three shopping sections with categories... Sort by relevance,
 * price, newest, popularity". Mega-menu occasion/section tiles deep-link
 * into the shop with pre-applied filters via ?section= and ?occasion=.
 * Reading searchParams is dynamic under Cache Components, so the resolver
 * sits inside a Suspense boundary and the shell prerenders statically.
 */
export default function ShopAllPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; occasion?: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1400px] px-4 py-12">
          <div className="h-10 w-64 animate-pulse bg-line" />
        </div>
      }
    >
      <ShopResolver searchParams={searchParams} />
    </Suspense>
  );
}

async function ShopResolver({
  searchParams,
}: {
  searchParams: Promise<{ section?: string; occasion?: string }>;
}) {
  const { section, occasion } = await searchParams;
  const initialSection =
    section && VALID_SECTIONS.includes(section as SectionId)
      ? (section as SectionId)
      : null;
  return (
    <ShopAllCatalog
      items={products}
      categories={categories}
      initialSection={initialSection}
      initialOccasion={occasion ?? null}
    />
  );
}
