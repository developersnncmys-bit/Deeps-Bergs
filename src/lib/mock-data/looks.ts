import type { Look } from "@/lib/types";

/**
 * Hand-curated looks. The stylist (admin) picks each piece AND decides whether
 * it's part of this look as a rental or a purchase (SOW B01 — "Looks can mix
 * rental and purchase items"). A statement lehenga comes in as a rental; a
 * smaller accessory comes in as a buy. The customer doesn't flip these on the
 * frontend — the business has already picked.
 */
export const looks: Look[] = [
  {
    id: "l-001",
    slug: "sangeet-ready",
    name: "Sangeet Ready",
    coverImage: "/images/rental/sangeet.png",
    sectionId: "wedding",
    productIds: ["p-001", "p-006"],
    items: [
      // Heavy occasion lehenga — rental.
      { productId: "p-001", mode: "rent" },
      // Statement saree the customer might want to keep — buy.
      { productId: "p-006", mode: "buy" },
    ],
    tags: ["Bridal", "Evening"],
  },
  {
    id: "l-002",
    slug: "reception-gold",
    name: "Reception Gold",
    coverImage: "/images/rental/reception.png",
    sectionId: "wedding",
    productIds: ["p-006"],
    items: [{ productId: "p-006", mode: "buy" }],
    tags: ["Bridal", "Reception"],
  },
  {
    id: "l-003",
    slug: "grooms-night",
    name: "Groom's Night",
    coverImage: "/images/category/groomswear.png",
    sectionId: "wedding",
    productIds: ["p-003", "p-013"],
    items: [
      // Sherwani (heavy, one-night piece) — rental.
      { productId: "p-003", mode: "rent" },
      // Bandi (reusable, pairs with other outfits) — buy.
      { productId: "p-013", mode: "buy" },
    ],
    tags: ["Groom", "Night"],
  },
  {
    id: "l-004",
    slug: "mehendi-morning",
    name: "Mehendi Morning",
    coverImage: "/images/rental/Mehendi.png",
    sectionId: "contemporary",
    productIds: ["p-007"],
    items: [{ productId: "p-007", mode: "buy" }],
    tags: ["Festive", "Morning"],
  },
  {
    id: "l-005",
    slug: "cocktail-hour",
    name: "Cocktail Hour",
    coverImage: "/images/rental/cocktail.png",
    sectionId: "contemporary",
    productIds: ["p-008"],
    items: [{ productId: "p-008", mode: "buy" }],
    tags: ["Evening", "Cocktail"],
  },
  {
    id: "l-006",
    slug: "daywear-edit",
    name: "Daywear Edit",
    coverImage: "/images/category/co-ord.png",
    sectionId: "contemporary",
    productIds: ["p-009", "p-011", "p-012"],
    items: [
      { productId: "p-009", mode: "buy" },
      { productId: "p-011", mode: "buy" },
      { productId: "p-012", mode: "buy" },
    ],
    tags: ["Daywear"],
  },
];
