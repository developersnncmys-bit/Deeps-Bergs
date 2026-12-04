import { notFound } from "next/navigation";
import { products } from "@/lib/mock-data";
import { ActivityPage } from "@/components/shop/ActivityPage";

/** Activities surfaced in the Activewear mega-menu. Each one matches a value
 *  stored on `product.occasion` so the catalog already carries the data. */
const ACTIVITIES: Record<
  string,
  {
    name: string;
    tagline: string;
    hero: string;
    occasion: string;
  }
> = {
  yoga: {
    name: "Yoga",
    tagline: "Second-skin stretch, breathable fabrics, nothing to tug on.",
    hero: "/images/yoga/yoga1.png",
    occasion: "Yoga",
  },
  run: {
    name: "Run",
    tagline: "Light, fast, sweat-wicking. Built for pace.",
    hero: "/images/run/run1.png",
    occasion: "Run",
  },
  // Lounge intentionally omitted — it lives under Category (`/c/lounge`),
  // not Activity, since it's a wardrobe category not a training mode.
  workout: {
    name: "Workout",
    tagline: "Compression where you need it, free range where you don't.",
    hero: "/images/workout/workout1.png",
    occasion: "Workout",
  },
};

export function generateStaticParams() {
  return Object.keys(ACTIVITIES).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activity = ACTIVITIES[slug];
  if (!activity) return { title: "Activewear · Deeps & Bergs" };
  return {
    title: `${activity.name} · Deeps & Bergs`,
    description: activity.tagline,
  };
}

export default async function ActivityRoute({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const activity = ACTIVITIES[slug];
  if (!activity) notFound();

  const items = products.filter((p) => p.occasion?.includes(activity.occasion));

  return (
    <ActivityPage
      name={activity.name}
      tagline={activity.tagline}
      hero={activity.hero}
      items={items}
    />
  );
}
