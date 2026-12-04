export type ReelTaggedProduct = {
  id: string;        // used for cart source attribution
  slug: string;      // used to deep-link to the PDP
  name: string;
  priceLabel: string;
  thumb: string;
  sizes: string[];
  mode: "buy" | "rent";
};

export type ReelSource =
  | { kind: "brand" }
  | { kind: "creator"; handle: string; avatar: string };

export type Reel = {
  id: string;
  poster: string;
  video?: string;
  label: string;
  caption: string;
  source: ReelSource;
  taggedProducts: ReelTaggedProduct[];
};

/**
 * Mock reel feed. Shared by the homepage strip, the full `/videos` page, and
 * the `ReelPlayer` modal. Swap for an API call in production.
 */
export const reels: Reel[] = [
  {
    id: "v-001",
    poster: "/images/rental/cocktail.png",
    video: "/images/try-on.mp4",
    label: "Party ready",
    caption:
      "That bronze-hour glow ✨ styled this tissue saree three ways — swipe for the drape. #DBFParty",
    source: { kind: "brand" },
    taggedProducts: [
      {
        id: "p-022",
        slug: "saffron-draped-saree",
        name: "Bronze tissue saree",
        priceLabel: "₹22,500",
        thumb: "/images/rental/cocktail.png",
        sizes: ["S", "M", "L"],
        mode: "buy",
      },
    ],
  },
  {
    id: "v-002",
    poster: "/images/category/bridal.png",
    video: "/images/try-on.mp4",
    label: "Bridal trial",
    caption:
      "Peach, pearls & zardozi — my try-on day for this one took 4 hours and I'd do it again 🤍 #BridalDiaries",
    source: {
      kind: "creator",
      handle: "@ananya.k",
      avatar: "/images/rental/wedding-guest.png",
    },
    taggedProducts: [
      {
        id: "p-001",
        slug: "amara-bridal-lehenga",
        name: "Peach bridal lehenga",
        priceLabel: "₹58,000",
        thumb: "/images/category/bridal.png",
        sizes: ["XS", "S", "M"],
        mode: "buy",
      },
    ],
  },
  {
    id: "v-003",
    poster: "/images/rental/sangeet.png",
    video: "/images/try-on.mp4",
    label: "Rent the set",
    caption:
      "Wine sequins for sangeet night — rented for 4 days, no storage, no dry-clean bill. Worth it.",
    source: { kind: "brand" },
    taggedProducts: [
      {
        id: "p-013",
        slug: "wine-velvet-bandi",
        name: "Wine sequin lehenga — rent",
        priceLabel: "₹4,800 / 4d",
        thumb: "/images/rental/sangeet.png",
        sizes: ["S", "M", "L"],
        mode: "rent",
      },
    ],
  },
  {
    id: "v-004",
    poster: "/images/category/sherwanis.png",
    video: "/images/try-on.mp4",
    label: "Menswear drop",
    caption:
      "The ivory sherwani I'm wearing to my cousin's reception. Clean cut, no overdone bling. #GroomFit",
    source: {
      kind: "creator",
      handle: "@rahul.m",
      avatar: "/images/category/groomswear.png",
    },
    taggedProducts: [
      {
        id: "p-003",
        slug: "midnight-sherwani",
        name: "Ivory sherwani",
        priceLabel: "₹42,000",
        thumb: "/images/category/sherwanis.png",
        sizes: ["38", "40", "42"],
        mode: "buy",
      },
    ],
  },
  {
    id: "v-005",
    poster: "/images/rental/Mehendi.png",
    video: "/images/try-on.mp4",
    label: "Mehendi morning",
    caption:
      "Marigold organza + fresh gajra = the easiest mehendi look I've styled all season 🌼 tap the tag to shop.",
    source: {
      kind: "creator",
      handle: "@studio.ira",
      avatar: "/images/category/co-ord.png",
    },
    taggedProducts: [
      {
        id: "p-007",
        slug: "emerald-silk-kurta",
        name: "Marigold organza set",
        priceLabel: "₹26,500",
        thumb: "/images/rental/Mehendi.png",
        sizes: ["S", "M", "L"],
        mode: "buy",
      },
    ],
  },
  {
    id: "v-006",
    poster: "/images/rental/reception.png",
    video: "/images/try-on.mp4",
    label: "Reception shine",
    caption:
      "Reception-ready in under a minute — this champagne drape saree comes pre-pinned. No safety pins, promise.",
    source: { kind: "brand" },
    taggedProducts: [
      {
        id: "p-006",
        slug: "rose-gold-bridal-saree",
        name: "Champagne drape saree",
        priceLabel: "₹38,000",
        thumb: "/images/rental/reception.png",
        sizes: ["Free"],
        mode: "buy",
      },
    ],
  },
  {
    id: "v-007",
    poster: "/images/rental/festive.png",
    video: "/images/try-on.mp4",
    label: "Festive edit",
    caption:
      "Jade kurta set for the pooja, roti & gossip combo. Light, breathable, pocketed. (yes, pockets) 💚",
    source: {
      kind: "creator",
      handle: "@maya.r",
      avatar: "/images/category/kurtas-sets.png",
    },
    taggedProducts: [
      {
        id: "p-019",
        slug: "pastel-chikankari-kurta-set",
        name: "Jade kurta set",
        priceLabel: "₹14,800",
        thumb: "/images/category/kurtas-sets.png",
        sizes: ["S", "M", "L"],
        mode: "buy",
      },
    ],
  },
  {
    id: "v-008",
    poster: "/images/category/co-ord.png",
    video: "/images/try-on.mp4",
    label: "Daywear drop",
    caption:
      "Everyday linen, done deliberately. The co-ord set I'm basically living in this week. #DaywearDrop",
    source: { kind: "brand" },
    taggedProducts: [
      {
        id: "p-018",
        slug: "olive-linen-co-ord",
        name: "Linen co-ord set",
        priceLabel: "₹9,500",
        thumb: "/images/category/co-ord.png",
        sizes: ["S", "M", "L"],
        mode: "buy",
      },
    ],
  },
];
