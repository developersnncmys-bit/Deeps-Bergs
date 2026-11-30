import { notFound } from "next/navigation";
import { LookDetail } from "@/components/looks/LookDetail";
import { looks, products } from "@/lib/mock-data";

export function generateStaticParams() {
  return looks.map((l) => ({ slug: l.slug }));
}

export default async function LookPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const look = looks.find((l) => l.slug === slug);
  if (!look) notFound();

  // Preserve the author's ordering (productIds) rather than re-sorting by catalogue.
  const byId = new Map(products.map((p) => [p.id, p]));
  const lookProducts = look.productIds
    .map((id) => byId.get(id))
    .filter((p): p is NonNullable<typeof p> => p !== undefined);

  return <LookDetail look={look} products={lookProducts} />;
}
