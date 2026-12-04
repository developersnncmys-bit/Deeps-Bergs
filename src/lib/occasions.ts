/**
 * Occasion registry for Contemporary section mega-menu.
 *
 * The product catalogue stores occasion tags as strings on each Product
 * (e.g. `occasion: ["Daywear", "Festive"]`). This file maps URL-safe slugs
 * to the canonical tag, display metadata and a hero image so every
 * /occasion/[slug] landing can render without a database.
 *
 * Add a new row here + list the slug in generateStaticParams to extend.
 */

export interface OccasionMeta {
  slug: string;
  label: string; // canonical tag used on Product.occasion
  tagline: string;
  heroImage: string;
}

export const contemporaryOccasions: OccasionMeta[] = [
  {
    slug: "daywear",
    label: "Daywear",
    tagline:
      "Easy-wearing kurtas, co-ords and separates — the pieces you reach for mid-week.",
    heroImage: "/images/category/co-ord.png",
  },
  {
    slug: "festive",
    label: "Festive",
    tagline:
      "Sarees, Anarkalis and lehengas for the diyas-and-dinner nights of the year.",
    heroImage: "/images/rental/festive.png",
  },
  {
    slug: "workwear",
    label: "Workwear",
    tagline:
      "Tailoring that carries from the desk to drinks without a second look.",
    heroImage: "/images/category/shirts.png",
  },
  {
    slug: "brunch",
    label: "Brunch",
    tagline:
      "Easy daywear with just enough polish for a slow Sunday afternoon.",
    heroImage: "/images/category/kurtas-sets.png",
  },
  {
    slug: "evening",
    label: "Evening",
    tagline:
      "Low-light pieces — crepe, silk and sharper tailoring for cocktail hour.",
    heroImage: "/images/category/dresses.png",
  },
];

export function findOccasion(slug: string): OccasionMeta | undefined {
  return contemporaryOccasions.find((o) => o.slug === slug);
}
