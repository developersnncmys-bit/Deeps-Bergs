/**
 * SOW R01 — Courier and Logistics Integration.
 *
 * Mock of Shiprocket's "get shipping rates" endpoint. The real backend will
 * post pincode + weight + sections to Shiprocket and surface the returned
 * rates verbatim; until then we derive a rate from the destination's zone
 * so the checkout UX is real: the shipping line moves when the shopper
 * types a different pincode, and free-shipping/subtotal thresholds behave
 * like production.
 *
 * Swap `computeShippingRate()` for `fetch('/api/shipping/rates')` later —
 * the checkout layer doesn't need to change.
 */

// From 1st digit of pincode (India Post zone).
export type ShipZone =
  | "metro" // Mumbai, Delhi, Bengaluru, Chennai, Kolkata, Hyderabad
  | "zonal" // Same-zone, non-metro
  | "national" // Any other part of India
  | "remote"; // NE, A&N, J&K/Ladakh, remote hill districts

interface ZoneBand {
  base: number; // flat INR for the first ~0.5 kg
  perKg: number; // additional INR per kg beyond that
  etaDays: [number, number]; // min/max business days
}

const BANDS: Record<ShipZone, ZoneBand> = {
  metro: { base: 79, perKg: 25, etaDays: [1, 3] },
  zonal: { base: 109, perKg: 35, etaDays: [2, 4] },
  national: { base: 149, perKg: 45, etaDays: [3, 6] },
  remote: { base: 229, perKg: 65, etaDays: [5, 9] },
};

// Free shipping above this subtotal (matches the static banner on checkout).
export const FREE_SHIPPING_ABOVE = 3000;

// Metro pincode prefixes (3-digit buckets). Keep this small and unambiguous.
const METRO_PREFIXES = [
  "110", // Delhi
  "400", // Mumbai
  "560", // Bengaluru
  "600", // Chennai
  "700", // Kolkata
  "500", // Hyderabad
  "411", // Pune
];

// Remote state prefixes (first digit / first-2-digit heuristic).
const REMOTE_PREFIXES_2 = [
  "79", // Arunachal Pradesh, Nagaland, Manipur, Mizoram, Tripura, Meghalaya
  "78", // Assam
  "74", // J&K / Ladakh (partial)
  "19", // Ladakh (19xxxx)
  "74", // J&K (also)
  "73", // J&K (also)
  "18", // J&K / Himachal border
  "74", // dup ok
];
const REMOTE_PREFIXES_3 = [
  "744", // Andaman & Nicobar
  "682", // Lakshadweep (approx)
];

export function pincodeZone(pincode: string): ShipZone | null {
  const pin = (pincode ?? "").trim();
  if (!/^\d{6}$/.test(pin)) return null;
  const p3 = pin.slice(0, 3);
  const p2 = pin.slice(0, 2);

  if (METRO_PREFIXES.includes(p3)) return "metro";
  if (REMOTE_PREFIXES_3.includes(p3)) return "remote";
  if (REMOTE_PREFIXES_2.includes(p2)) return "remote";
  // Anything else — call it national. Zonal is a future refinement when we
  // know the pickup pincode (warehouse) and can compare zones.
  return "national";
}

/**
 * Returned to the checkout for display. `free: true` means the subtotal
 * tripped the threshold; we still compute what the rate would have been so
 * the UI can show "You saved ₹149".
 */
export interface ShippingQuote {
  rate: number;
  free: boolean;
  savedByThreshold: number;
  etaDays: [number, number];
  zone: ShipZone | null;
}

export function computeShippingRate(
  subtotal: number,
  pincode: string,
  totalWeightKg = 1,
): ShippingQuote {
  const zone = pincodeZone(pincode);
  if (!zone) {
    // No valid pincode yet — fall back to national ETA for the UI.
    return {
      rate: 0,
      free: false,
      savedByThreshold: 0,
      etaDays: BANDS.national.etaDays,
      zone: null,
    };
  }

  const band = BANDS[zone];
  const extraKg = Math.max(0, totalWeightKg - 0.5);
  const rawRate = Math.round(band.base + extraKg * band.perKg);

  if (subtotal >= FREE_SHIPPING_ABOVE) {
    return {
      rate: 0,
      free: true,
      savedByThreshold: rawRate,
      etaDays: band.etaDays,
      zone,
    };
  }

  return {
    rate: rawRate,
    free: false,
    savedByThreshold: 0,
    etaDays: band.etaDays,
    zone,
  };
}

/**
 * Rough per-order weight so the rate moves with cart size. The real backend
 * will read weight-per-SKU from the catalogue; here we use a conservative
 * default so test carts don't all return the same number.
 */
export function estimateCartWeightKg(itemCount: number): number {
  // 0.5 kg packaging + 0.6 kg per item (indian ethnic wear averages).
  return Math.max(0.5, 0.5 + itemCount * 0.6);
}

export function formatEta([min, max]: [number, number]): string {
  if (min === max) return `${min} working day${min === 1 ? "" : "s"}`;
  return `${min}–${max} working days`;
}
