import { creators, products } from "@/lib/mock-data";
import { CreatorStorefront } from "@/components/creators/CreatorStorefront";
import type { Creator } from "@/lib/types";

export function generateStaticParams() {
  return creators.map((c) => ({ handle: c.handle }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const creator = creators.find((c) => c.handle === handle);
  const name = creator?.name ?? `@${handle}`;
  return {
    title: `${name} · Deeps & Bergs`,
    description:
      creator?.tagline ??
      `Shop the edit curated by ${name} on Deeps & Bergs.`,
  };
}

/**
 * Build a placeholder Creator record for handles that aren't in the mock
 * seed yet — e.g. a signed-in applicant whose handle was synthesised from
 * their name/email on the Creator Dashboard. CreatorStorefront reconciles
 * display fields (real name, Instagram, etc.) client-side from the
 * applications store; this gives it something to render in the meantime.
 */
function synthesizeCreator(handle: string): Creator {
  const prettyName = handle
    .split(/[.\-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
  return {
    id: `pending-${handle}`,
    handle,
    name: prettyName || handle,
    bio: "Storefront coming together — follow along for the first drop.",
    avatar: "/images/3d/women-model/w-v1.png",
    cover: "/images/chapterv1.png",
    productIds: [],
    tagline: "Curated edit coming soon.",
    code: `${handle.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8) || "CREATOR"}10`,
    commissionRate: 12,
  };
}

export default async function CreatorStorefrontPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const existing = creators.find((c) => c.handle === handle);

  // Fallback: an applicant / newly-signed-up creator whose handle is derived
  // on the fly in the dashboard. Render a placeholder storefront instead of
  // 404 so the "View storefront" button never dead-ends.
  const creator = existing ?? synthesizeCreator(handle);

  const byId = new Map(products.map((p) => [p.id, p]));
  const curated = creator.productIds
    .map((id) => byId.get(id))
    .filter((p): p is NonNullable<typeof p> => p !== undefined);

  return <CreatorStorefront creator={creator} products={curated} />;
}
