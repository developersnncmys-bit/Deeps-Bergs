import type { Creator } from "@/lib/types";

/**
 * SOW B03 — mocked creator roster. In the real system, the admin approval
 * flow writes these records and sets commission rates per creator.
 * The signed-in creator for /creators/dashboard is picked via
 * getCurrentCreatorHandle() — swap for the auth claim when the API lands.
 */
export const creators: Creator[] = [
  {
    id: "c-001",
    handle: "ananya.k",
    name: "Ananya Kapoor",
    bio: "Bridal stylist · 12 looks curated",
    tagline: "Bridal couture, modern silhouettes.",
    avatar: "/images/rental/wedding-guest.png",
    cover: "/images/category/bridal.png",
    video: "/images/try-on.mp4",
    productIds: ["p-001", "p-006"],
    since: 2024,
    instagram: "ananya.k.styles",
    followers: "48.2k",
    code: "ANANYA10",
    commissionRate: 12,
  },
  {
    id: "c-002",
    handle: "rahul.m",
    name: "Rahul Mehta",
    bio: "Menswear editor · 8 looks curated",
    tagline: "Grooms, groomsmen, and everything black-tie.",
    avatar: "/images/category/groomswear.png",
    cover: "/images/category/sherwanis.png",
    productIds: ["p-003"],
    since: 2025,
    instagram: "rahul.mehta",
    followers: "22.6k",
    code: "RAHUL8",
    commissionRate: 10,
  },
  {
    id: "c-003",
    handle: "studio.ira",
    name: "Studio Ira",
    bio: "Daywear capsule · 14 looks curated",
    tagline: "Easy daywear and modern co-ords.",
    avatar: "/images/category/co-ord.png",
    cover: "/images/rental/cocktail.png",
    productIds: ["p-002", "p-004"],
    since: 2024,
    instagram: "studio.ira",
    followers: "31.1k",
    code: "IRA12",
    commissionRate: 11,
  },
  {
    id: "c-004",
    handle: "maya.r",
    name: "Maya Rao",
    bio: "Active & lounge · 6 looks curated",
    tagline: "Move-well basics and loungewear.",
    avatar: "/images/category/kurtas-sets.png",
    cover: "/images/rental/sangeet.png",
    productIds: ["p-005"],
    since: 2025,
    instagram: "maya.rao",
    followers: "17.4k",
    code: "MAYA10",
    commissionRate: 9,
  },
  {
    id: "c-005",
    handle: "priya.s",
    name: "Priya Sharma",
    bio: "Reception specialist · 9 looks curated",
    tagline: "Reception gowns and festive sarees.",
    avatar: "/images/category/sarees.png",
    cover: "/images/rental/reception.png",
    productIds: ["p-002"],
    since: 2024,
    instagram: "priya.sharma",
    followers: "63.8k",
    code: "PRIYA15",
    commissionRate: 13,
  },
  {
    id: "c-006",
    handle: "aarav.k",
    name: "Aarav Khanna",
    bio: "Sherwani editor · 7 looks curated",
    tagline: "Sherwanis, bandis, and festive menswear.",
    avatar: "/images/category/sherwanis.png",
    cover: "/images/rental/Mehendi.png",
    productIds: ["p-003"],
    since: 2025,
    instagram: "aarav.k",
    followers: "11.9k",
    code: "AARAV10",
    commissionRate: 10,
  },
];

/**
 * Pick the "signed-in" creator for the dashboard preview. Hard-coded to the
 * first roster entry until a real auth claim is wired through useAuth().
 */
export function getCurrentCreatorHandle(): string {
  return creators[0].handle;
}

export function findCreator(handle: string): Creator | undefined {
  return creators.find((c) => c.handle === handle);
}
