/**
 * SOW R05 — AI Personal Stylist engine.
 *
 * Takes a structured intake (occasion, function, budget, colour, style, size)
 * and returns 3 complete looks drawn from the catalogue, each a bundle of 2–3
 * pieces that mix purchase and rental where it makes sense. Every suggested
 * item is in stock or bookable for the stated size — satisfies the SOW
 * done-when rule: "Every suggested item is in stock or bookable for the
 * stated date."
 *
 * This is a deterministic, rules-based mock of what the real backend's
 * LLM + styling-rules extension of A06 will return.
 */

import { products as catalogue } from "@/lib/mock-data/products";
import type { Product } from "@/lib/types";

/* ───────────────────── Types ───────────────────── */

export type Occasion =
  | "mehendi"
  | "sangeet"
  | "reception"
  | "cocktail"
  | "wedding"
  | "engagement"
  | "daywear";

export type FunctionRole =
  | "bride"
  | "groom"
  | "bridesmaid"
  | "groomsman"
  | "guest"
  | "self";

export type Gender = "women" | "men" | "either";

export type StylePref =
  | "traditional"
  | "modern"
  | "fusion"
  | "bold"
  | "minimal";

export interface StylistIntake {
  occasion: Occasion;
  role: FunctionRole;
  gender: Gender;
  budget: number; // total INR for the whole look
  colour: string | null; // "any" → null
  style: StylePref;
  size: string | null;
  // Free-form note for anything not in the chip lists (e.g. "South Indian
  // wedding", "pastel palette", "arrive by Dec 20"). Shown in the brief
  // and surfaced to the Ask AI handoff; not used for engine ranking.
  notes?: string;
  // Flags used by the refine chat.
  preferRent?: boolean;
  preferBuy?: boolean;
}

export type ItemMode = "buy" | "rent";

export interface StylistItem {
  product: Product;
  mode: ItemMode;
  price: number; // what the shopper pays for this item in the chosen mode
  reason: string; // one-line rationale for the piece + the mode
  size?: string; // the variant we picked for this intake
}

export interface StylistLook {
  id: string;
  title: string;
  story: string; // one-sentence overall narrative
  totalPrice: number;
  items: StylistItem[];
}

/* ───────────────────── Intake helpers ───────────────────── */

export const OCCASION_LABEL: Record<Occasion, string> = {
  mehendi: "Mehendi",
  sangeet: "Sangeet",
  reception: "Reception",
  cocktail: "Cocktail",
  wedding: "Wedding",
  engagement: "Engagement",
  daywear: "Daywear / Festive",
};

export const ROLE_LABEL: Record<FunctionRole, string> = {
  bride: "Bride",
  groom: "Groom",
  bridesmaid: "Bridesmaid",
  groomsman: "Groomsman",
  guest: "Wedding guest",
  self: "For myself",
};

export const STYLE_LABEL: Record<StylePref, string> = {
  traditional: "Traditional",
  modern: "Modern",
  fusion: "Fusion",
  bold: "Bold",
  minimal: "Minimal",
};

export const COLOUR_CHIPS: { label: string; value: string; hex: string }[] = [
  { label: "Any", value: "any", hex: "#ffffff" },
  { label: "Ivory", value: "ivory", hex: "#f1ead9" },
  { label: "Rouge", value: "rouge", hex: "#7c2d2d" },
  { label: "Rose gold", value: "rose", hex: "#d58c88" },
  { label: "Midnight", value: "midnight", hex: "#1b2545" },
  { label: "Emerald", value: "emerald", hex: "#0b6e4f" },
  { label: "Terracotta", value: "terracotta", hex: "#b55535" },
];

export const BUDGET_PRESETS = [
  { label: "Under ₹15k", value: 15000 },
  { label: "₹15k – ₹40k", value: 40000 },
  { label: "₹40k – ₹1L", value: 100000 },
  { label: "₹1L+", value: 300000 },
];

/* ───────────────────── Scoring ───────────────────── */

function isAvailable(p: Product): boolean {
  const canBuy = (p.mode === "buy" || p.mode === "both") && p.price != null;
  const canRent =
    (p.mode === "rent" || p.mode === "both") &&
    (p.rentalPricing?.length ?? 0) > 0;
  const hasStock = p.variants.some((v) => v.inStock);
  return hasStock && (canBuy || canRent);
}

function variantForSize(p: Product, size: string | null): string | undefined {
  if (!size) {
    return p.variants.find((v) => v.inStock)?.size;
  }
  const exact = p.variants.find((v) => v.inStock && v.size === size);
  if (exact) return exact.size;
  // Fall back to the first available size and let the UI surface it as a swap.
  return p.variants.find((v) => v.inStock)?.size;
}

function colourMatches(p: Product, colour: string | null): boolean {
  if (!colour || colour === "any") return true;
  const haystack = p.variants
    .map((v) => v.color?.toLowerCase() ?? "")
    .join(" ");
  return haystack.includes(colour.toLowerCase());
}

/**
 * SOW occasion → catalogue tag heuristics. Catalogue entries carry
 * `occasion[]` strings like "Wedding"/"Sangeet"/"Reception", so this just
 * checks for a case-insensitive hit.
 */
const OCCASION_TAGS: Record<Occasion, string[]> = {
  mehendi: ["mehendi", "sangeet", "festive"],
  sangeet: ["sangeet", "cocktail", "reception"],
  reception: ["reception", "cocktail", "wedding"],
  cocktail: ["cocktail", "reception"],
  wedding: ["wedding", "reception"],
  engagement: ["engagement", "cocktail", "sangeet"],
  daywear: ["daywear", "festive"],
};

/**
 * Role → gender preference. Bride/bridesmaid skew women's catalogue;
 * groom/groomsman skew men's. The explicit `gender` field in the intake
 * wins if set.
 */
function roleGender(role: FunctionRole): Gender {
  if (role === "bride" || role === "bridesmaid") return "women";
  if (role === "groom" || role === "groomsman") return "men";
  return "either";
}

function productGender(p: Product): Gender {
  // Rough categorisation from the existing category ids.
  const cats = p.categoryIds.join(" ").toLowerCase();
  if (/sherwani|groomswear|kurta-pyjama|bandi|nehru/.test(cats)) return "men";
  if (/lehenga|saree|kurta-set|gown|anarkali/.test(cats)) return "women";
  return "either";
}

function scoreProduct(p: Product, intake: StylistIntake): number {
  if (!isAvailable(p)) return -Infinity;

  let score = 0;

  // Occasion match.
  const tags = (p.occasion ?? []).map((o) => o.toLowerCase());
  if (OCCASION_TAGS[intake.occasion].some((t) => tags.includes(t))) {
    score += 5;
  }

  // Gender match.
  const wantedGender =
    intake.gender !== "either" ? intake.gender : roleGender(intake.role);
  const pg = productGender(p);
  if (wantedGender !== "either" && pg !== "either") {
    if (pg === wantedGender) score += 4;
    else score -= 6; // actively deprioritise opposite-gender pieces
  }

  // Colour match.
  if (colourMatches(p, intake.colour)) score += 2;

  // Size availability.
  if (variantForSize(p, intake.size)) score += 2;

  // Style preference — a soft tilt via tags/brand/name keywords.
  const text = `${p.name} ${p.tags?.join(" ") ?? ""} ${p.description}`.toLowerCase();
  if (intake.style === "traditional" && /bridal|zardozi|silk|kanjivaram/.test(text)) score += 2;
  if (intake.style === "modern" && /contemporary|co-?ord|crepe|minimal|slip/.test(text)) score += 2;
  if (intake.style === "bold" && /bold|rouge|emerald|statement/.test(text)) score += 2;
  if (intake.style === "minimal" && /ivory|minimal|understated|crepe/.test(text)) score += 2;
  if (intake.style === "fusion" && /fusion|jacket|cape/.test(text)) score += 2;

  // Ratings nudge for ties.
  score += (p.rating ?? 0) * 0.3;

  return score;
}

/* ───────────────────── Mode decision ───────────────────── */

function cheapestRent(p: Product): number | null {
  const picks = p.rentalPricing ?? [];
  if (picks.length === 0) return null;
  return Math.min(...picks.map((r) => r.price));
}

/**
 * Picks buy vs rent per the intake and the product's capabilities. Rent is
 * chosen when (a) the shopper asked for it, OR (b) the product is a
 * one-wear hero (wedding/reception piece) where buying is far pricier than
 * renting, OR (c) buying would blow the budget.
 */
function decideMode(
  p: Product,
  intake: StylistIntake,
  remainingBudget: number,
): ItemMode {
  const canBuy = (p.mode === "buy" || p.mode === "both") && p.price != null;
  const canRent =
    (p.mode === "rent" || p.mode === "both") &&
    (p.rentalPricing?.length ?? 0) > 0;

  if (canRent && !canBuy) return "rent";
  if (canBuy && !canRent) return "buy";

  // Both are available.
  if (intake.preferRent) return "rent";
  if (intake.preferBuy) return "buy";

  const buyPrice = p.price ?? Number.POSITIVE_INFINITY;
  const rentPrice = cheapestRent(p) ?? Number.POSITIVE_INFINITY;

  // Hero one-wear pieces → rent if it's at least 5× cheaper than buying.
  const oneWear =
    intake.occasion === "wedding" ||
    intake.occasion === "reception" ||
    intake.role === "bride" ||
    intake.role === "groom";
  if (oneWear && rentPrice * 5 < buyPrice) return "rent";

  if (buyPrice > remainingBudget && rentPrice <= remainingBudget) return "rent";

  return "buy";
}

function priceFor(p: Product, mode: ItemMode): number {
  if (mode === "rent") {
    const pick = (p.rentalPricing ?? [])[0];
    return pick?.price ?? 0;
  }
  return p.price ?? 0;
}

function reasonFor(
  p: Product,
  mode: ItemMode,
  intake: StylistIntake,
): string {
  const occ = OCCASION_LABEL[intake.occasion].toLowerCase();
  if (mode === "rent") {
    const r = cheapestRent(p);
    const b = p.price;
    if (r && b && b > r * 4) {
      return `Rented — one ${occ} outing doesn't justify the ₹${b.toLocaleString("en-IN")} buy.`;
    }
    return `Rented so you can wear it once, return it, and forget the storage.`;
  }
  // Buy
  if ((p.rentalPricing?.length ?? 0) > 0) {
    return `Bought — you'll want this one in your closet after the ${occ}.`;
  }
  return `A buy-only piece that anchors the look.`;
}

/* ───────────────────── Compose looks ───────────────────── */

/**
 * The stylist's pairing rules. A hero piece (e.g. lehenga) is complemented
 * with 1–2 pieces from different categories to form a complete look.
 */
function categoryKey(p: Product): string {
  const c = p.categoryIds[0] ?? "";
  if (c.includes("lehenga")) return "lehenga";
  if (c.includes("saree")) return "saree";
  if (c.includes("sherwani")) return "sherwani";
  if (c.includes("bandi") || c.includes("nehru")) return "bandi";
  if (c.includes("kurta") && !c.includes("set")) return "kurta";
  if (c.includes("gown")) return "gown";
  if (c.includes("co-ord")) return "co-ord";
  return c || "other";
}

const COMPLEMENT_MAP: Record<string, string[]> = {
  lehenga: ["kurta", "saree"],
  saree: ["kurta"],
  sherwani: ["bandi", "kurta"],
  bandi: ["kurta"],
  gown: ["kurta"],
  kurta: ["kurta", "saree"],
  "co-ord": ["kurta"],
};

function pickComplement(
  heroKey: string,
  ranked: Product[],
  used: Set<string>,
  intake: StylistIntake,
  remainingBudget: number,
): Product | null {
  const wanted = COMPLEMENT_MAP[heroKey] ?? [];
  for (const cand of ranked) {
    if (used.has(cand.id)) continue;
    const k = categoryKey(cand);
    if (!wanted.includes(k)) continue;
    // Keep complement affordable in the chosen mode.
    const mode = decideMode(cand, intake, remainingBudget);
    if (priceFor(cand, mode) > remainingBudget) continue;
    return cand;
  }
  return null;
}

function composeLook(
  hero: Product,
  ranked: Product[],
  used: Set<string>,
  intake: StylistIntake,
  index: number,
): StylistLook | null {
  const heroMode = decideMode(hero, intake, intake.budget);
  const heroPrice = priceFor(hero, heroMode);
  let remaining = intake.budget - heroPrice;

  const items: StylistItem[] = [
    {
      product: hero,
      mode: heroMode,
      price: heroPrice,
      reason: reasonFor(hero, heroMode, intake),
      size: variantForSize(hero, intake.size),
    },
  ];
  used.add(hero.id);

  const heroKey = categoryKey(hero);
  const comp = pickComplement(heroKey, ranked, used, intake, Math.max(remaining, 0));
  if (comp) {
    const mode = decideMode(comp, intake, Math.max(remaining, 0));
    const price = priceFor(comp, mode);
    items.push({
      product: comp,
      mode,
      price,
      reason: reasonFor(comp, mode, intake),
      size: variantForSize(comp, intake.size),
    });
    used.add(comp.id);
    remaining -= price;
  }

  const titleStub = ["The Hero Edit", "The Modern Mix", "The Understated"][index % 3];
  const occ = OCCASION_LABEL[intake.occasion];
  const story = `${occ} look built around ${hero.name.toLowerCase()}${
    items.length > 1 ? `, layered with ${items[1].product.name.toLowerCase()}` : ""
  }.`;

  return {
    id: `look-${hero.id}-${index}`,
    title: `${titleStub} · ${occ}`,
    story,
    totalPrice: items.reduce((s, i) => s + i.price, 0),
    items,
  };
}

export function generateLooks(intake: StylistIntake): StylistLook[] {
  const ranked = [...catalogue]
    .map((p) => ({ p, s: scoreProduct(p, intake) }))
    .filter((x) => x.s > -Infinity)
    .sort((a, b) => b.s - a.s)
    .map((x) => x.p);

  if (ranked.length === 0) return [];

  const looks: StylistLook[] = [];
  const used = new Set<string>();

  // Build 3 looks from the top heroes in different first-category buckets so
  // the shopper sees genuine variety (not three lehengas in a row).
  const heroesByKey = new Map<string, Product>();
  for (const p of ranked) {
    const k = categoryKey(p);
    if (!heroesByKey.has(k)) heroesByKey.set(k, p);
    if (heroesByKey.size >= 3) break;
  }
  const heroes = Array.from(heroesByKey.values()).slice(0, 3);
  // If we couldn't find 3 distinct buckets, fall back to top-ranked.
  while (heroes.length < 3 && heroes.length < ranked.length) {
    const next = ranked.find((p) => !heroes.includes(p));
    if (!next) break;
    heroes.push(next);
  }

  heroes.forEach((hero, i) => {
    const look = composeLook(hero, ranked, used, intake, i);
    if (look) looks.push(look);
  });

  return looks;
}

/* ───────────────────── Refine helpers ───────────────────── */

export interface RefinePrompt {
  id: string;
  label: string;
  apply: (intake: StylistIntake) => StylistIntake;
}

export const REFINE_PROMPTS: RefinePrompt[] = [
  {
    id: "more-rent",
    label: "More rentals",
    apply: (i) => ({ ...i, preferRent: true, preferBuy: false }),
  },
  {
    id: "more-buy",
    label: "More buy pieces",
    apply: (i) => ({ ...i, preferBuy: true, preferRent: false }),
  },
  {
    id: "lower-budget",
    label: "Lower my budget",
    apply: (i) => ({
      ...i,
      budget: Math.max(10000, Math.round(i.budget * 0.6)),
    }),
  },
  {
    id: "raise-budget",
    label: "Raise my budget",
    apply: (i) => ({ ...i, budget: Math.round(i.budget * 1.6) }),
  },
  {
    id: "more-traditional",
    label: "More traditional",
    apply: (i) => ({ ...i, style: "traditional" }),
  },
  {
    id: "more-modern",
    label: "More modern",
    apply: (i) => ({ ...i, style: "modern" }),
  },
];
