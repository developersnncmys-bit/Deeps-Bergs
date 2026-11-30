// Tiny utilities. Keep this file dependency-free.

export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function pluralize(n: number, singular: string, plural = singular + "s"): string {
  return `${n} ${n === 1 ? singular : plural}`;
}

/**
 * Display helper for variant sizes. In Indian ethnic wear "Free" is the
 * conventional label for one-size / free-size pieces (sarees, dupattas,
 * drapes). Spell it out as "Free Size" in the UI so new shoppers aren't
 * confused, while keeping the stored value as "Free" so cart/order keys
 * don't change.
 */
export function formatSize(size: string): string {
  return size === "Free" ? "Free Size" : size;
}
