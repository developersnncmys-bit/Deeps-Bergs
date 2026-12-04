// Shared domain types for the DBF website.
// These mirror the backend contracts loosely — when the real API arrives,
// re-export the generated types from here so the rest of the app doesn't shift.

export type SectionId = "wedding" | "contemporary" | "activewear";

export interface Section {
  id: SectionId;
  name: string;
  tagline: string;
  heroImage?: string;
}

export interface Category {
  id: string;
  sectionId: SectionId;
  name: string;
  slug: string;
  parentId?: string;
  image?: string;
}

export type ProductMode = "buy" | "rent" | "both";

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  colorHex?: string;
  sku: string;
  inStock: boolean;
  stockCount?: number;
}

export interface RentalPiece {
  id: string;
  productId: string;
  state: "ready" | "returned" | "inspection" | "cleaning" | "repair";
}

export interface RentalPricing {
  durationDays: number;
  price: number;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand?: string;
  sectionId: SectionId;
  categoryIds: string[];
  mode: ProductMode;
  images: string[];
  description: string;
  fabric?: string;
  care?: string;
  occasion?: string[];
  variants: ProductVariant[];
  // Purchase
  price?: number;
  mrp?: number;
  // Rental
  rentalPricing?: RentalPricing[];
  rentalDeposit?: number;
  bufferDays?: number;
  // Meta
  tags?: string[];
  rating?: number;
  reviewCount?: number;
  // Explicit gender — overrides the category-based heuristic in ShopCategory.
  // Omit for truly unisex pieces.
  gender?: "Men" | "Women";
}

// SOW C06 — customer-written product reviews with photos. Admin moderation
// happens in the admin app; this surface is the customer side only.
export interface Review {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  authorName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  title?: string;
  body: string;
  photos: string[]; // data URLs from the upload input
  createdAt: string; // ISO
  updatedAt?: string; // ISO
  // Moderation status mirrors the admin queue. Customer edits send the review
  // back to "pending" so the admin can re-check it.
  status: "pending" | "published" | "rejected";
}

// Curated cross-category edits (SOW C01 — "collections").
// A collection is a hand-picked list of products that may span sections and
// categories (e.g. "Festive Edit 2026", "Modern Bride"). Distinct from a Look,
// which represents a single styled outfit.
export interface Collection {
  id: string;
  slug: string;
  name: string;
  tagline?: string;
  heroImage?: string;
  productIds: string[];
}

// Each entry in a look pins a product to one commerce mode. SOW B01 — "Looks
// can mix rental and purchase items" — means the composition mixes the two,
// not that the customer picks per piece. The admin's look builder decides
// whether this specific piece in this specific look is a rental or a buy.
export interface LookItem {
  productId: string;
  mode: "buy" | "rent";
}

export interface Look {
  id: string;
  slug: string;
  name: string;
  coverImage: string;
  sectionId: SectionId;
  // Legacy — a flat product id list. New looks should populate `items` below;
  // keep this around for counts + older consumers.
  productIds: string[];
  // Authoritative item list with per-item buy/rent mode. If unset, fall back
  // to `productIds` with each product's default mode.
  items?: LookItem[];
  tags?: string[];
}

export interface Address {
  id: string;
  name: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault?: boolean;
}

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "packed"
  | "shipped"
  | "delivered"
  | "returned"
  | "cancelled";

export interface OrderEvent {
  at: string;
  status: OrderStatus;
  note?: string;
}

export interface OrderLine {
  productId: string;
  variantId: string;
  name: string;
  image: string;
  qty: number;
  price: number;
  kind: "buy" | "rent";
  rental?: {
    startDate: string;
    durationDays: number;
    deposit: number;
    returnDate: string;
  };
}

export interface Order {
  id: string;
  placedAt: string;
  status: OrderStatus;
  lines: OrderLine[];
  address: Address;
  subtotal: number;
  shipping: number;
  discount: number;
  tax: number;
  total: number;
  timeline: OrderEvent[];
  tracking?: { courier: string; awb: string; url?: string };
  attribution?: OrderAttribution;
  // SOW R04 — audit fields so the ledger can reconcile earn/redeem back to
  // a specific order and reverse both on cancellation.
  pointsEarned?: number;
  pointsRedeemed?: number;
  referralCodeUsed?: string;
}

export type MembershipTier = "silver" | "gold" | "platinum";

export interface Membership {
  tier: MembershipTier;
  cycle: "monthly" | "annual";
  renewsAt: string;
  tryOnCreditsLeft: number;
  benefits: string[];
}

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  addresses: Address[];
  membership?: Membership;
  loyaltyPoints: number;
}

export interface Creator {
  id: string;
  handle: string;
  name: string;
  bio: string;
  avatar: string;
  cover: string;
  video?: string;
  productIds: string[];
  // SOW B03 — Creator Commerce. Storefront + payout fields.
  tagline?: string;
  since?: number; // year joined
  instagram?: string;
  followers?: string; // display string e.g. "48.2k"
  // Admin-set in the real system; mocked here per creator.
  code: string; // unique discount code
  commissionRate: number; // percentage (e.g. 12 means 12%)
}

/**
 * SOW B03 — last-click attribution. When a shopper lands on any page via
 * ?ref=<handle>, we persist the handle and (optional) discount code to
 * localStorage; checkout attaches it to the Order so the creator dashboard
 * can reconcile commission later.
 */
export interface OrderAttribution {
  creatorHandle: string;
  code?: string;
  capturedAt: string; // ISO — last-click window starts here
}
