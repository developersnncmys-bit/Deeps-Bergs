"use client";

import { useEffect, useState } from "react";
import {
  TbBell,
  TbMail,
  TbMessage2,
  TbBrandWhatsapp,
  TbDeviceMobile,
  TbCheck,
  TbRotate2,
} from "react-icons/tb";
import {
  CATEGORY_DESCRIPTION,
  CATEGORY_LABEL,
  CHANNEL_LABEL,
  defaultPrefs,
  loadPrefs,
  savePrefs,
  setChannel,
  type NotificationCategory,
  type NotificationChannel,
  type NotificationPrefs,
} from "@/lib/notifications/prefs";

const CATEGORIES: NotificationCategory[] = [
  "orders",
  "rentals",
  "payment",
  "delivery",
  "returns",
  "support",
  "marketing",
];

const CHANNELS: NotificationChannel[] = ["email", "sms", "whatsapp", "push"];

const CHANNEL_ICON: Record<NotificationChannel, React.ElementType> = {
  email: TbMail,
  sms: TbMessage2,
  whatsapp: TbBrandWhatsapp,
  push: TbDeviceMobile,
};

export function NotificationsPanel() {
  const [prefs, setPrefs] = useState<NotificationPrefs>(defaultPrefs);
  const [savedAt, setSavedAt] = useState<number | null>(null);

  useEffect(() => {
    setPrefs(loadPrefs());
  }, []);

  // Debounced auto-save — toggles feel instant but we only hit storage
  // once the user stops clicking.
  useEffect(() => {
    const id = setTimeout(() => {
      savePrefs(prefs);
      setSavedAt(Date.now());
    }, 300);
    return () => clearTimeout(id);
  }, [prefs]);

  const toggle = (cat: NotificationCategory, ch: NotificationChannel) => {
    setPrefs((p) => setChannel(p, cat, ch, !p[cat][ch]));
  };

  const resetDefaults = () => {
    if (
      window.confirm(
        "Reset all notification preferences to defaults? Marketing stays off.",
      )
    ) {
      setPrefs(defaultPrefs());
    }
  };

  const justSaved = savedAt && Date.now() - savedAt < 2000;

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink sm:text-4xl">
            Notifications
          </h1>
          <p className="mt-1 max-w-xl text-sm text-ink-muted">
            Pick which channels we use for each kind of update. Transactional
            events (orders, rentals, payments) are on by default. Marketing is
            off until you opt in.
          </p>
        </div>
        <div className="flex items-center gap-3">
          {justSaved && (
            <span className="inline-flex items-center gap-1.5 text-xs text-[#047857]">
              <TbCheck size={14} />
              Saved
            </span>
          )}
          <button
            type="button"
            onClick={resetDefaults}
            className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:border-ink hover:text-ink"
          >
            <TbRotate2 size={13} />
            Reset
          </button>
        </div>
      </header>

      {/* Desktop grid: rows = categories, columns = channels */}
      <div className="hidden overflow-x-auto border border-line bg-white sm:block">
        <table className="w-full min-w-[640px] text-sm">
          <thead>
            <tr className="border-b border-line bg-brand-tint/40 text-left">
              <th className="px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
                Category
              </th>
              {CHANNELS.map((ch) => {
                const Icon = CHANNEL_ICON[ch];
                return (
                  <th
                    key={ch}
                    className="px-4 py-3 text-center text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Icon size={13} />
                      {CHANNEL_LABEL[ch]}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {CATEGORIES.map((cat, idx) => (
              <tr
                key={cat}
                className={idx % 2 ? "bg-bg/40" : ""}
              >
                <td className="px-5 py-4 align-top">
                  <p className="font-semibold text-ink">
                    {CATEGORY_LABEL[cat]}
                  </p>
                  <p className="mt-0.5 text-xs text-ink-muted">
                    {CATEGORY_DESCRIPTION[cat]}
                  </p>
                </td>
                {CHANNELS.map((ch) => (
                  <td key={ch} className="px-4 py-4 text-center">
                    <ToggleBox
                      checked={prefs[cat][ch]}
                      onChange={() => toggle(cat, ch)}
                      ariaLabel={`${CATEGORY_LABEL[cat]} via ${CHANNEL_LABEL[ch]}`}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile list: one card per category, channels as inline toggles */}
      <div className="space-y-3 sm:hidden">
        {CATEGORIES.map((cat) => (
          <div key={cat} className="border border-line bg-white p-4">
            <p className="font-semibold text-ink">{CATEGORY_LABEL[cat]}</p>
            <p className="mt-0.5 text-xs text-ink-muted">
              {CATEGORY_DESCRIPTION[cat]}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {CHANNELS.map((ch) => {
                const Icon = CHANNEL_ICON[ch];
                const on = prefs[cat][ch];
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => toggle(cat, ch)}
                    aria-pressed={on}
                    className={
                      "flex items-center justify-between gap-2 border px-3 py-2 text-xs font-semibold transition-colors " +
                      (on
                        ? "border-ink bg-ink text-white"
                        : "border-line bg-white text-ink-muted hover:border-ink")
                    }
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <Icon size={13} />
                      {CHANNEL_LABEL[ch]}
                    </span>
                    {on ? <TbCheck size={13} /> : null}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <p className="mt-6 text-xs text-ink-muted">
        Transactional messages about something you booked or ordered may still
        go out over at least one channel even if you turn all four off, so
        your deliveries and rentals don&apos;t silently fail.
      </p>
    </div>
  );
}

function ToggleBox({
  checked,
  onChange,
  ariaLabel,
}: {
  checked: boolean;
  onChange: () => void;
  ariaLabel: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={onChange}
      className={
        "inline-flex h-5 w-9 items-center rounded-full border transition-colors " +
        (checked
          ? "border-ink bg-ink"
          : "border-line bg-white hover:border-ink")
      }
    >
      <span
        className={
          "ml-0.5 inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform " +
          (checked ? "translate-x-4 bg-white" : "translate-x-0 bg-ink-muted")
        }
      />
    </button>
  );
}

// Re-export the icon used in AccountNav + anywhere the preferences entry
// needs an icon. Keeps the dependency graph obvious.
export { TbBell as NotificationsIcon };
