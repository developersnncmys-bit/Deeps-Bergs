"use client";

/**
 * SOW C07 — notification channel preferences. Customer-side store only;
 * the backend reads these flags to decide whether to send a given
 * transactional or marketing message over each channel.
 *
 * Done-when contract: "Opted-out channels are never used for marketing."
 * We default the marketing row to all-off so users opt in explicitly.
 */

export type NotificationChannel = "email" | "sms" | "whatsapp" | "push";

export type NotificationCategory =
  | "orders"
  | "rentals"
  | "payment"
  | "delivery"
  | "returns"
  | "support"
  | "marketing";

export type NotificationPrefs = Record<
  NotificationCategory,
  Record<NotificationChannel, boolean>
>;

const KEY = "dbf.notifications.prefs.v1";

export const CATEGORY_LABEL: Record<NotificationCategory, string> = {
  orders: "Order updates",
  rentals: "Rental alerts",
  payment: "Payment & refunds",
  delivery: "Delivery",
  returns: "Returns & exchanges",
  support: "Support tickets",
  marketing: "Offers & new drops",
};

export const CATEGORY_DESCRIPTION: Record<NotificationCategory, string> = {
  orders: "Confirmations, status changes, cancellations.",
  rentals: "Bookings, due dates, return reminders, deposit updates.",
  payment: "Receipts, refunds, failed charges.",
  delivery: "Courier pickup, out-for-delivery, delivered.",
  returns: "Return initiated, picked up, refunded.",
  support: "Replies on tickets you raised.",
  marketing: "New drops, edits, seasonal offers. Off by default.",
};

export const CHANNEL_LABEL: Record<NotificationChannel, string> = {
  email: "Email",
  sms: "SMS",
  whatsapp: "WhatsApp",
  push: "Push",
};

// Transactional categories default on across channels; marketing is off so
// the "opted-out channels are never used for marketing" contract holds
// without the user touching anything.
function transactionalRow(): Record<NotificationChannel, boolean> {
  return { email: true, sms: true, whatsapp: true, push: true };
}

function marketingRow(): Record<NotificationChannel, boolean> {
  return { email: false, sms: false, whatsapp: false, push: false };
}

export function defaultPrefs(): NotificationPrefs {
  return {
    orders: transactionalRow(),
    rentals: transactionalRow(),
    payment: transactionalRow(),
    delivery: transactionalRow(),
    returns: transactionalRow(),
    support: transactionalRow(),
    marketing: marketingRow(),
  };
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadPrefs(): NotificationPrefs {
  if (!isBrowser()) return defaultPrefs();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultPrefs();
    const parsed = JSON.parse(raw) as Partial<NotificationPrefs>;
    // Shallow-merge with defaults so a shipped-later new category/channel
    // doesn't blow up for customers with an older saved object.
    const base = defaultPrefs();
    (Object.keys(base) as NotificationCategory[]).forEach((cat) => {
      const row = parsed[cat];
      if (row) {
        (Object.keys(base[cat]) as NotificationChannel[]).forEach((ch) => {
          if (typeof row[ch] === "boolean") base[cat][ch] = row[ch]!;
        });
      }
    });
    return base;
  } catch {
    return defaultPrefs();
  }
}

export function savePrefs(prefs: NotificationPrefs) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(prefs));
    window.dispatchEvent(new CustomEvent("dbf-notification-prefs-changed"));
  } catch {
    /* ignore quota / serialization */
  }
}

export function setChannel(
  prefs: NotificationPrefs,
  category: NotificationCategory,
  channel: NotificationChannel,
  value: boolean,
): NotificationPrefs {
  return {
    ...prefs,
    [category]: { ...prefs[category], [channel]: value },
  };
}
