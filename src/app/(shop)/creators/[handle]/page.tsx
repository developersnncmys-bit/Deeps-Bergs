import { notFound } from "next/navigation";
import { creators, products } from "@/lib/mock-data";
import { CreatorStorefront } from "@/components/creators/CreatorStorefront";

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
  if (!creator) return { title: "Creator · Deeps & Bergs" };
  return {
    title: `${creator.name} · Deeps & Bergs`,
    description:
      creator.tagline ??
      `Shop the edit curated by ${creator.name} on Deeps & Bergs.`,
  };
}

export default async function CreatorStorefrontPage({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const { handle } = await params;
  const creator = creators.find((c) => c.handle === handle);
  if (!creator) notFound();

  const byId = new Map(products.map((p) => [p.id, p]));
  const curated = creator.productIds
    .map((id) => byId.get(id))
    .filter((p): p is NonNullable<typeof p> => p !== undefined);

  return <CreatorStorefront creator={creator} products={curated} />;
}
