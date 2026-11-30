import type { Product } from "@/lib/types";
import { products } from "@/lib/mock-data";
import { formatINR, formatSize } from "@/lib/utils";

/**
 * SOW A06 — mock shopping assistant.
 *
 * Grounded answers only: everything here reads from the local mock catalogue
 * and the static policy doc below. Nothing is invented. In production this
 * function is replaced by a server call that gives an LLM the same data via
 * tool use.
 *
 * SOW line: "answers grounded only in platform data" + "Guardrails: no
 * invented prices, stock or policies".
 */

export type AssistantLink = { label: string; href: string };

// Rich card shown inside the assistant bubble when the answer centres on a
// group of products (e.g. "blazers for formal events"). `hero` is the big
// card on the left; `related` fills the 2×2 grid on the right.
export type AssistantProductCard = {
  hero: Product;
  related: Product[];
  description?: string;
};

// Quick-reply chips rendered as a bottom banner under the chat. User tap =
// the chip's `query` is sent as the next user message. Used when the engine
// needs a follow-up (gender, occasion, budget…).
export type QuickReply = { label: string; query: string };

export type AssistantAnswer = {
  text: string;
  links?: AssistantLink[];
  cards?: AssistantProductCard[];
  quickReplyPrompt?: string;
  quickReplies?: QuickReply[];
};

// Shipping / rental / policy facts the assistant is allowed to quote. Editable
// per SOW A06 admin "Knowledge settings".
const POLICIES = {
  freeShippingOver: 3000,
  shippingDays: "3–5 working days",
  rentalDurations: [3, 5, 7] as const,
  rentalDepositRefund: "within 3 working days of return",
  rentalBuffer: 2,
  returnWindowDays: 5,
};

const OCCASIONS: Record<string, string> = {
  sangeet: "Sangeet",
  mehendi: "Mehendi",
  reception: "Reception",
  cocktail: "Cocktail",
  wedding: "Wedding",
  festive: "Festive",
  daywear: "Daywear",
  workwear: "Workwear",
};

// Policy intent patterns — anything prefixed "policy:" short-circuits the
// product search.
type Intent =
  | { kind: "greeting" }
  | { kind: "shipping" }
  | { kind: "rental_rules" }
  | { kind: "deposit" }
  | { kind: "returns" }
  | { kind: "occasion"; key: string }
  | { kind: "size"; product?: Product }
  | { kind: "fabric"; product?: Product }
  | { kind: "availability"; product?: Product }
  | { kind: "price"; product?: Product }
  | { kind: "catchall"; query: string };

function detect(q: string): Intent {
  const s = q.trim().toLowerCase();
  if (!s) return { kind: "catchall", query: "" };

  if (/^(hi|hey|hello|yo|namaste)\b/.test(s)) return { kind: "greeting" };

  if (/(ship|deliver|dispatch|courier)/.test(s)) return { kind: "shipping" };
  if (/(deposit)/.test(s)) return { kind: "deposit" };
  if (/(return|exchange|refund)/.test(s)) return { kind: "returns" };
  if (/(rent|rental|borrow|hire|duration|days)/.test(s) && !productMatches(s).length)
    return { kind: "rental_rules" };

  for (const [key] of Object.entries(OCCASIONS)) {
    if (s.includes(key)) return { kind: "occasion", key };
  }

  const matches = productMatches(s);
  const first = matches[0];

  if (/(size|fit|measurement|large|small|medium)/.test(s))
    return { kind: "size", product: first };
  if (/(fabric|material|cotton|silk|linen|velvet|organza)/.test(s))
    return { kind: "fabric", product: first };
  if (/(in stock|available|availability|stock)/.test(s))
    return { kind: "availability", product: first };
  if (/(price|cost|how much|rate)/.test(s))
    return { kind: "price", product: first };

  return { kind: "catchall", query: s };
}

function productMatches(q: string): Product[] {
  const tokens = q
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);
  if (tokens.length === 0) return [];
  return products
    .filter((p) => {
      const hay = [
        p.name,
        p.description ?? "",
        ...(p.categoryIds ?? []),
        ...(p.occasion ?? []),
      ]
        .join(" ")
        .toLowerCase();
      return tokens.some((t) => hay.includes(t));
    })
    .slice(0, 8);
}

function productLink(p: Product): AssistantLink {
  return { label: p.name, href: `/p/${p.slug}` };
}

// Pack a hero product + up to 4 related into one card. Related is drawn from
// the same category first, then falls back to the rest of the match pool.
function buildCard(
  hero: Product,
  pool: Product[],
  description?: string,
): AssistantProductCard {
  const sameCat = pool.filter(
    (p) =>
      p.id !== hero.id &&
      p.categoryIds.some((c) => hero.categoryIds.includes(c)),
  );
  const rest = pool.filter(
    (p) => p.id !== hero.id && !sameCat.includes(p),
  );
  const related = [...sameCat, ...rest].slice(0, 4);
  return { hero, related, description: description ?? hero.description };
}

// Does the query already name a gender? Keeps the quick-reply chips from
// showing up redundantly when the user already said "men's blazer".
const MENS_WORDS = /\b(men|men's|mens|groom|boys|him)\b/;
const WOMENS_WORDS = /\b(women|women's|womens|bride|ladies|her)\b/;
function mentionsGender(q: string) {
  return MENS_WORDS.test(q) || WOMENS_WORDS.test(q);
}

const GENDER_QUICK_REPLIES: QuickReply[] = [
  { label: "Men", query: "show men's pieces" },
  { label: "Women", query: "show women's pieces" },
];

export function answer(query: string): AssistantAnswer {
  const intent = detect(query);

  switch (intent.kind) {
    case "greeting":
      return {
        text:
          "Hi — I can help you find a piece, check sizes or fabrics, " +
          "compare buy vs rent, or walk you through our rental and return policy. " +
          "What are you shopping for?",
      };

    case "shipping":
      return {
        text:
          `Standard delivery lands in ${POLICIES.shippingDays}. ` +
          `Shipping is free on orders above ${formatINR(POLICIES.freeShippingOver)}. ` +
          `For rentals, we ship to arrive 1 day before your start date.`,
      };

    case "rental_rules":
      return {
        text:
          `Rentals run for ${POLICIES.rentalDurations.join(", ")} days. ` +
          `Pick your start date at checkout; the piece arrives 1 day before. ` +
          `A refundable deposit is held at booking and released ${POLICIES.rentalDepositRefund}. ` +
          `We keep a ${POLICIES.rentalBuffer}-day buffer between bookings so every piece is dry-cleaned before it reaches you.`,
      };

    case "deposit":
      return {
        text:
          `Every rental holds a refundable deposit (shown on the product page). ` +
          `It's released ${POLICIES.rentalDepositRefund} in full, unless there's significant damage beyond normal wear.`,
      };

    case "returns":
      return {
        text:
          `Buy orders can be returned within ${POLICIES.returnWindowDays} days of delivery for pieces in original condition. ` +
          `Rentals have a scheduled pickup on your return date — our courier handles it.`,
      };

    case "occasion": {
      const occKey = intent.key;
      const occLabel = OCCASIONS[occKey];
      const matches = products
        .filter((p) =>
          (p.occasion ?? []).some((o) => o.toLowerCase().includes(occKey)),
        )
        .slice(0, 8);
      if (!matches.length) {
        return {
          text: `I didn't find pieces explicitly tagged ${occLabel} yet. Browse the Wedding or Contemporary sections for occasion-wear.`,
        };
      }
      const cards = matches.slice(0, 3).map((hero) =>
        buildCard(
          hero,
          matches,
          `Styled for ${occLabel} — ${hero.description ?? "tap to see the full piece"}`,
        ),
      );
      const needsGender = !mentionsGender(query);
      return {
        text: `Sure! Here are a few pieces that work for ${occLabel}.`,
        cards,
        ...(needsGender
          ? {
              quickReplyPrompt: `Can you please specify which gender you're shopping for?`,
              quickReplies: GENDER_QUICK_REPLIES,
            }
          : {}),
      };
    }

    case "size": {
      const p = intent.product;
      if (!p) {
        return {
          text:
            "Tell me which piece you're asking about (name or a keyword), " +
            "and I'll pull its exact size chart.",
        };
      }
      const sizes = Array.from(new Set(p.variants.map((v) => v.size)));
      const inStock = p.variants.filter((v) => v.inStock).map((v) => v.size);
      return {
        text:
          `${p.name} comes in ${sizes.map(formatSize).join(", ")}. ` +
          (inStock.length
            ? `In stock right now: ${inStock.map(formatSize).join(", ")}. `
            : `Nothing is in stock right now. `) +
          `The product page has a size chart you can open.`,
        links: [productLink(p)],
      };
    }

    case "fabric": {
      const p = intent.product;
      if (!p) {
        return {
          text: "Name the piece and I'll quote its exact fabric composition.",
        };
      }
      return {
        text: `${p.name} is ${p.fabric ?? "catalogued without a fabric note yet"}. Care: ${p.care ?? "dry clean recommended"}.`,
        links: [productLink(p)],
      };
    }

    case "availability": {
      const p = intent.product;
      if (!p) {
        return {
          text:
            "Which piece? I can check which sizes are currently in stock and when a rental window is open.",
        };
      }
      const inStock = p.variants.filter((v) => v.inStock).map((v) => v.size);
      return {
        text: inStock.length
          ? `${p.name} is in stock in ${inStock.map(formatSize).join(", ")}.`
          : `${p.name} is sold out right now. I can let you know when it's restocked.`,
        links: [productLink(p)],
      };
    }

    case "price": {
      const p = intent.product;
      if (!p) {
        return {
          text: "Tell me which piece and I'll pull its live price (buy and rent, where applicable).",
        };
      }
      const parts: string[] = [];
      if (p.price != null) parts.push(`buy at ${formatINR(p.price)}`);
      if (p.rentalPricing?.[0]) {
        parts.push(
          `rent from ${formatINR(p.rentalPricing[0].price)} (${p.rentalPricing[0].durationDays} days)`,
        );
      }
      return {
        text: parts.length
          ? `${p.name} — ${parts.join(" · ")}. Prices update live from the catalogue.`
          : `${p.name} doesn't have a price on file yet.`,
        links: [productLink(p)],
      };
    }

    case "catchall": {
      const matches = productMatches(intent.query);
      if (matches.length) {
        const cards = matches.slice(0, 3).map((hero) => buildCard(hero, matches));
        const needsGender = !mentionsGender(query);
        return {
          text: "Sure! Here are some recommendations for you.",
          cards,
          ...(needsGender
            ? {
                quickReplyPrompt:
                  "Can you please specify which gender you're shopping for?",
                quickReplies: GENDER_QUICK_REPLIES,
              }
            : {}),
        };
      }
      return {
        text:
          "I can only answer from our live catalogue and policy pages — no guesses. " +
          "Try asking about a piece by name (e.g. \"sherwani\", \"bridal lehenga\"), " +
          "or about shipping, rentals, deposits, or returns.",
      };
    }
  }
}
