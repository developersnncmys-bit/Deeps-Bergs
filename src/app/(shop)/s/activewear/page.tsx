import type { Metadata } from "next";
import { products } from "@/lib/mock-data";
import { SectionLanding } from "@/components/shop/SectionLanding";

export const metadata: Metadata = {
  title: "Activewear · Deeps & Bergs",
  description:
    "Studio-to-street essentials — every piece across category, activity, and collection.",
};

export default function ActivewearSectionPage() {
  const items = products.filter((p) => p.sectionId === "activewear");

  return (
    <SectionLanding
      eyebrow="Activewear"
      title="Move. Rest. Repeat."
      tagline="Studio-to-street essentials across every category, activity, and collection."
      items={items}
    />
  );
}
