import { notFound } from "next/navigation";
import { products } from "@/lib/mock-data";
import { contemporaryOccasions, findOccasion } from "@/lib/occasions";
import { OccasionPage } from "@/components/shop/OccasionPage";

export function generateStaticParams() {
  return contemporaryOccasions.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const occasion = findOccasion(slug);
  if (!occasion) return { title: "Occasion · Deeps & Bergs" };
  return {
    title: `${occasion.label} · Deeps & Bergs`,
    description: occasion.tagline,
  };
}

export default async function OccasionRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const occasion = findOccasion(slug);
  if (!occasion) notFound();

  // Case-insensitive match against the product's occasion[] tags. Only
  // Contemporary-section products are shown — the mega-menu scopes it there.
  const items = products.filter(
    (p) =>
      p.sectionId === "contemporary" &&
      p.occasion?.some((o) => o.toLowerCase() === occasion.label.toLowerCase()),
  );

  return <OccasionPage occasion={occasion} items={items} />;
}
