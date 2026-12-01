"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  TbCrown,
  TbSparkles,
  TbTruckDelivery,
  TbRotate2,
  TbPercentage,
  TbCamera,
  TbHeadset,
  TbCircleCheckFilled,
  TbCheck,
  TbX,
  TbInfoCircle,
  TbLoader2,
  TbCreditCard,
  TbDeviceMobile,
  TbReceipt,
  TbDownload,
  TbRefresh,
} from "react-icons/tb";
import { formatINR } from "@/lib/utils";
import {
  TIER_SPECS,
  benefitsActive,
  cancelMembership,
  resumeMembership,
  useMembership,
  type BillingCycle,
  type Invoice,
  type InvoiceStatus,
  type MembershipRecord,
  type PaymentMethod,
  type TierKey,
} from "@/lib/membership/store";
import { SubscribeModal } from "@/components/account/SubscribeModal";
import { UpdatePaymentModal } from "@/components/account/UpdatePaymentModal";

interface TierDisplay {
  key: TierKey;
  name: string;
  tagline: string;
  color: string;
  textOnColor: string;
  benefits: {
    Icon: React.ElementType;
    title: string;
    detail: string;
  }[];
}

const TIERS: TierDisplay[] = [
  {
    key: "silver",
    name: "Silver",
    tagline: "Dip into the catalogue",
    color: "#c9c2b8",
    textOnColor: "#1a1a1a",
    benefits: [
      { Icon: TbPercentage, title: "10% off every rental", detail: "" },
      { Icon: TbTruckDelivery, title: "Free standard shipping", detail: "no minimums" },
      { Icon: TbCamera, title: "2 try-on credits", detail: "per month" },
      { Icon: TbSparkles, title: "Member-only sale previews", detail: "" },
    ],
  },
  {
    key: "gold",
    name: "Gold",
    tagline: "The members' favourite",
    color: "#c9a96a",
    textOnColor: "#1a1a1a",
    benefits: [
      { Icon: TbPercentage, title: "20% off every rental", detail: "" },
      { Icon: TbTruckDelivery, title: "Free express shipping", detail: "both ways" },
      { Icon: TbCamera, title: "8 try-on credits", detail: "per month" },
      { Icon: TbSparkles, title: "48-hour early access", detail: "to new drops" },
      { Icon: TbHeadset, title: "Priority chat support", detail: "" },
    ],
  },
  {
    key: "platinum",
    name: "Platinum",
    tagline: "White-glove couture",
    color: "#1a1a1a",
    textOnColor: "#f1ead9",
    benefits: [
      { Icon: TbPercentage, title: "30% off every rental", detail: "" },
      { Icon: TbTruckDelivery, title: "Free same-day shipping", detail: "7 cities" },
      { Icon: TbCamera, title: "Unlimited try-ons", detail: "" },
      { Icon: TbRotate2, title: "Rental deposit waived", detail: "up to ₹25,000" },
      { Icon: TbSparkles, title: "7-day early access", detail: "to new drops" },
      { Icon: TbHeadset, title: "Dedicated stylist on WhatsApp", detail: "" },
    ],
  },
];

export function MembershipPanel() {
  const { membership, ready } = useMembership();
  const [cycle, setCycle] = useState<BillingCycle>("annual");
  const [subscribeTier, setSubscribeTier] = useState<TierKey | null>(null);
  const [subscribeCycle, setSubscribeCycle] = useState<BillingCycle>("annual");
  const [cancelOpen, setCancelOpen] = useState(false);
  const [updatePaymentOpen, setUpdatePaymentOpen] = useState(false);

  useEffect(() => {
    if (membership) {
      setCycle(membership.cycle);
    }
  }, [membership]);

  if (!ready) {
    return <div className="min-h-[60vh]" aria-busy="true" />;
  }

  // Not subscribed yet — show the plans + intro copy
  if (!membership || membership.status === "lapsed") {
    return (
      <div className="space-y-8">
        <header>
          <h1 className="font-serif text-3xl text-ink sm:text-4xl">Membership</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {membership?.status === "lapsed"
              ? "Your previous membership has lapsed — rejoin to unlock the benefits again."
              : "Members-only pricing, deposit waivers, priority try-ons and early access to new drops."}
          </p>
        </header>

        <CompareSection
          currentTier={null}
          cycle={cycle}
          setCycle={setCycle}
          onChoose={(t, c) => {
            setSubscribeTier(t);
            setSubscribeCycle(c);
          }}
        />

        <SubscribeModal
          open={subscribeTier !== null}
          tier={subscribeTier}
          cycle={subscribeCycle}
          onClose={() => setSubscribeTier(null)}
        />
      </div>
    );
  }

  const spec = TIER_SPECS[membership.tier];
  const display = TIERS.find((t) => t.key === membership.tier)!;
  const renewsAt = new Date(membership.renewsAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const creditsLabel =
    spec.tryOnCreditsPerMonth >= 999 ? "Unlimited" : spec.tryOnCreditsPerMonth;
  const creditsLeft =
    spec.tryOnCreditsPerMonth >= 999 ? "∞" : membership.tryOnCreditsLeft;
  const creditsPct =
    spec.tryOnCreditsPerMonth >= 999
      ? 100
      : (membership.tryOnCreditsLeft / membership.tryOnCreditsTotal) * 100;

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">Membership</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Members-only pricing, deposit waivers, priority try-ons and early
          access to new drops.
        </p>
      </header>

      {/* Cancelled-but-active banner — benefits run until renewsAt */}
      {membership.status === "cancelled" && (
        <div className="flex items-start justify-between gap-4 border border-[#fcd9c7] bg-[#fff7ed] p-4 text-sm text-[#9a3412] sm:p-5">
          <div className="flex items-start gap-2">
            <TbInfoCircle size={18} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Membership cancelled</p>
              <p className="mt-0.5 text-xs">
                Your {display.name} benefits continue until{" "}
                <span className="font-semibold">{renewsAt}</span>. After that,
                you&apos;ll move to the free tier.
              </p>
            </div>
          </div>
          <ResumeButton />
        </div>
      )}

      {/* Current tier card */}
      <section
        className="relative overflow-hidden border border-line p-6 sm:p-8"
        style={{
          background: `linear-gradient(135deg, ${display.color}22 0%, #ffffff 60%)`,
        }}
      >
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <span
              className="flex h-14 w-14 items-center justify-center rounded-full"
              style={{ backgroundColor: display.color, color: display.textOnColor }}
            >
              <TbCrown size={24} />
            </span>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
                Your membership
              </p>
              <p className="mt-1 font-serif text-3xl text-ink">{display.name}</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {membership.cycle === "annual" ? "Annual plan" : "Monthly plan"} ·{" "}
                {membership.status === "cancelled" ? "Lapses" : "Renews"} on {renewsAt}
              </p>
            </div>
          </div>

          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              Try-on credits left
            </p>
            <p
              className="mt-1 text-2xl font-bold text-ink"
              style={{ fontFamily: "var(--font-philosopher)" }}
            >
              {creditsLeft}
              <span className="text-base font-normal text-ink-muted"> / {creditsLabel}</span>
            </p>
            <div className="mt-2 h-1.5 w-40 overflow-hidden rounded-full bg-line sm:ml-auto">
              <div
                className="h-full bg-ink"
                style={{ width: `${creditsPct}%` }}
              />
            </div>
          </div>
        </div>

        <ul className="mt-6 grid gap-x-6 gap-y-2 border-t border-line/50 pt-5 text-sm sm:grid-cols-2">
          {display.benefits.map((b) => (
            <li key={b.title} className="flex items-start gap-3">
              <TbCircleCheckFilled
                size={16}
                className="mt-0.5 shrink-0"
                style={{ color: "var(--color-success)" }}
              />
              <span className="text-ink">
                <span className="font-semibold">{b.title}</span>
                {b.detail && (
                  <>
                    {" "}
                    <span className="text-ink-muted">{b.detail}</span>
                  </>
                )}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <CompareSection
        currentTier={membership.tier}
        cycle={cycle}
        setCycle={setCycle}
        onChoose={(t, c) => {
          setSubscribeTier(t);
          setSubscribeCycle(c);
        }}
      />

      {/* Manage billing — payment method, next charge, cancel */}
      <section className="border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          {/* Payment method card */}
          <div className="flex items-start gap-4">
            <PaymentMethodIcon method={membership.paymentMethod} />
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
                Payment method
              </p>
              <p className="mt-1 font-semibold text-ink">
                {paymentMethodLabel(membership.paymentMethod)}
              </p>
              {membership.paymentMethod?.kind === "card" &&
                membership.paymentMethod.expiryMonth &&
                membership.paymentMethod.expiryYear && (
                  <p className="mt-0.5 text-xs text-ink-muted">
                    Expires{" "}
                    {String(membership.paymentMethod.expiryMonth).padStart(2, "0")}/
                    {String(membership.paymentMethod.expiryYear).slice(-2)}
                  </p>
                )}
              <p className="mt-2 text-sm text-ink">
                {membership.status === "cancelled" ? (
                  <>
                    No further charges — membership ends on{" "}
                    <span className="font-semibold">{renewsAt}</span>.
                  </>
                ) : (
                  <>
                    Next payment of{" "}
                    <span className="font-semibold">
                      {formatINR(membership.priceAtRenewal)}
                    </span>{" "}
                    on {renewsAt}.
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="flex shrink-0 flex-col gap-3 sm:items-end">
            <button
              type="button"
              onClick={() => setUpdatePaymentOpen(true)}
              className="inline-flex items-center gap-2 border border-ink px-5 py-2.5 text-xs font-bold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-white"
            >
              <TbRefresh size={13} />
              Update payment method
            </button>
            {membership.status === "active" && (
              <button
                type="button"
                onClick={() => setCancelOpen(true)}
                className="text-xs font-semibold uppercase tracking-wider text-ink-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Cancel membership
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Billing history */}
      <BillingHistorySection invoices={membership.invoices ?? []} />

      <SubscribeModal
        open={subscribeTier !== null}
        tier={subscribeTier}
        cycle={subscribeCycle}
        onClose={() => setSubscribeTier(null)}
      />
      <UpdatePaymentModal
        open={updatePaymentOpen}
        current={membership.paymentMethod}
        onClose={() => setUpdatePaymentOpen(false)}
      />
      {cancelOpen && (
        <CancelMembershipModal
          membership={membership}
          onClose={() => setCancelOpen(false)}
        />
      )}
    </div>
  );
}

/* ─────────── Compare plans card ─────────── */

function CompareSection({
  currentTier,
  cycle,
  setCycle,
  onChoose,
}: {
  currentTier: TierKey | null;
  cycle: BillingCycle;
  setCycle: (c: BillingCycle) => void;
  onChoose: (tier: TierKey, cycle: BillingCycle) => void;
}) {
  return (
    <section>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-serif text-2xl text-ink">
            {currentTier ? "Compare plans" : "Choose your plan"}
          </h2>
          <p className="mt-1 text-sm text-ink-muted">
            {currentTier
              ? "Upgrade or downgrade any time — we prorate the switch."
              : "One subscription, three tiers. Cancel from your account at any time."}
          </p>
        </div>
        <div className="inline-flex self-start rounded-full border border-ink p-0.5 text-xs font-semibold sm:self-auto">
          <button
            type="button"
            onClick={() => setCycle("monthly")}
            className={`rounded-full px-4 py-1.5 transition-colors ${cycle === "monthly" ? "bg-ink text-white" : "text-ink hover:bg-bg"}`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setCycle("annual")}
            className={`rounded-full px-4 py-1.5 transition-colors ${cycle === "annual" ? "bg-ink text-white" : "text-ink hover:bg-bg"}`}
          >
            Annual
            <span className="ml-1 text-[10px] font-bold text-brand-dark">− 17%</span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        {TIERS.map((tier) => {
          const spec = TIER_SPECS[tier.key];
          const isCurrent = currentTier === tier.key;
          const currentRank = currentTier ? TIER_SPECS[currentTier].rank : 0;
          const isUpgrade = spec.rank > currentRank;
          const price = cycle === "annual" ? spec.annual : spec.monthly;
          return (
            <article
              key={tier.key}
              className={`relative flex flex-col overflow-hidden border bg-white transition-colors ${
                isCurrent ? "border-ink shadow-lg" : "border-line"
              }`}
            >
              {isCurrent && (
                <span className="absolute right-4 top-4 rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                  Current
                </span>
              )}

              <div
                className="px-6 pb-5 pt-6"
                style={{ backgroundColor: `${tier.color}18` }}
              >
                <div className="flex items-center gap-2">
                  <span
                    className="flex h-8 w-8 items-center justify-center rounded-full"
                    style={{
                      backgroundColor: tier.color,
                      color: tier.textOnColor,
                    }}
                  >
                    <TbCrown size={16} />
                  </span>
                  <p className="font-serif text-xl text-ink">{tier.name}</p>
                </div>
                <p className="mt-2 text-xs text-ink-muted">{tier.tagline}</p>
                <p className="mt-4 flex items-baseline gap-1">
                  <span
                    className="text-3xl font-bold text-ink"
                    style={{ fontFamily: "var(--font-philosopher)" }}
                  >
                    {formatINR(price)}
                  </span>
                  <span className="text-xs text-ink-muted">
                    / {cycle === "annual" ? "year" : "month"}
                  </span>
                </p>
              </div>

              <ul className="flex-1 space-y-3 px-6 py-5 text-sm">
                {tier.benefits.map((b) => (
                  <li key={b.title} className="flex items-start gap-2">
                    <TbCheck size={16} className="mt-0.5 shrink-0 text-ink" />
                    <span className="text-ink">
                      <span className="font-semibold">{b.title}</span>
                      {b.detail && (
                        <>
                          {" "}
                          <span className="text-ink-muted">· {b.detail}</span>
                        </>
                      )}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="border-t border-line p-5">
                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => onChoose(tier.key, cycle)}
                  className={`w-full py-3 text-xs font-bold uppercase tracking-[0.2em] transition-colors ${
                    isCurrent
                      ? "cursor-default border border-line-strong bg-white text-ink-muted"
                      : isUpgrade
                        ? "bg-ink text-white hover:bg-[#3a3a3a]"
                        : "border border-ink text-ink hover:bg-ink hover:text-white"
                  }`}
                >
                  {isCurrent
                    ? "Current plan"
                    : currentTier == null
                      ? `Join ${tier.name}`
                      : isUpgrade
                        ? `Upgrade to ${tier.name}`
                        : `Switch to ${tier.name}`}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

/* ─────────── Resume button (inside the cancelled banner) ─────────── */

function ResumeButton() {
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        try {
          await resumeMembership();
        } finally {
          setBusy(false);
        }
      }}
      className="shrink-0 border border-[#9a3412] bg-white px-4 py-2 text-[11px] font-bold uppercase tracking-[0.18em] text-[#9a3412] transition-colors hover:bg-[#9a3412] hover:text-white disabled:opacity-60"
    >
      {busy ? <TbLoader2 size={14} className="animate-spin" /> : "Resume"}
    </button>
  );
}

/* ─────────── Cancel membership modal ─────────── */

function CancelMembershipModal({
  membership,
  onClose,
}: {
  membership: MembershipRecord;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  const display = TIERS.find((t) => t.key === membership.tier)!;
  const renewsAt = new Date(membership.renewsAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  if (!mounted) return null;

  const onConfirm = async () => {
    setBusy(true);
    try {
      await cancelMembership();
      onClose();
    } finally {
      setBusy(false);
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Cancel membership"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[16px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f3f3f3]"
        >
          <TbX size={16} />
        </button>

        <div className="p-6 sm:p-7">
          <h2 className="font-serif text-xl text-ink">Cancel {display.name}?</h2>
          <p className="mt-3 text-sm text-ink-muted">
            You can keep enjoying {display.name} benefits — rental discounts,
            try-on credits, free shipping — until{" "}
            <span className="font-semibold text-ink">{renewsAt}</span>. No
            future charges, and nothing happens today.
          </p>

          <ul className="mt-5 space-y-2 text-sm">
            <li className="flex items-start gap-2 text-ink">
              <TbCheck size={16} className="mt-0.5 shrink-0 text-[#2a7a3a]" />
              Benefits remain active until {renewsAt}
            </li>
            <li className="flex items-start gap-2 text-ink">
              <TbCheck size={16} className="mt-0.5 shrink-0 text-[#2a7a3a]" />
              No further billing
            </li>
            <li className="flex items-start gap-2 text-ink-muted">
              <TbInfoCircle size={16} className="mt-0.5 shrink-0" />
              You can resume any time before {renewsAt}
            </li>
          </ul>

          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
            >
              Keep {display.name}
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={onConfirm}
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center justify-center gap-2 bg-[#b91c1c] px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#991b1b] disabled:opacity-60"
            >
              {busy && <TbLoader2 size={14} className="animate-spin" />}
              Confirm cancellation
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ─────────── Payment method + billing history helpers ─────────── */

function paymentMethodLabel(m?: PaymentMethod): string {
  if (!m) return "Razorpay";
  if (m.kind === "card")
    return `${m.brand ?? "Card"} •••• ${m.last4 ?? "0000"}`;
  return `UPI · ${m.upiId ?? "—"}`;
}

function PaymentMethodIcon({ method }: { method?: PaymentMethod }) {
  const Icon = method?.kind === "upi" ? TbDeviceMobile : TbCreditCard;
  return (
    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#f3f3f3] text-ink">
      <Icon size={22} />
    </span>
  );
}

const STATUS_STYLE: Record<
  InvoiceStatus,
  { label: string; className: string }
> = {
  paid: {
    label: "Paid",
    className: "bg-[#ecfdf5] text-[#047857]",
  },
  failed: {
    label: "Failed",
    className: "bg-[#fef2f2] text-[#b91c1c]",
  },
  refunded: {
    label: "Refunded",
    className: "bg-[#f3f3f3] text-ink-muted",
  },
};

function BillingHistorySection({ invoices }: { invoices: Invoice[] }) {
  // Newest first. Non-mutating sort so the stored order isn't disturbed.
  const sorted = [...invoices].sort(
    (a, b) => new Date(b.paidAt).getTime() - new Date(a.paidAt).getTime(),
  );

  const onDownload = (inv: Invoice) => {
    // Mock invoice — a text blob with the basic breakdown. Real impl calls
    // the backend to fetch a GST-compliant PDF (SOW C03 — "GST invoice").
    const lines = [
      `DEEPS & BERGS — TAX INVOICE`,
      `Invoice ID : ${inv.id}`,
      `Issued     : ${formatInvoiceDate(inv.paidAt)}`,
      `Period     : ${formatInvoiceDate(inv.periodStart)} — ${formatInvoiceDate(inv.periodEnd)}`,
      `Plan       : ${inv.tier.toUpperCase()} (${inv.cycle})`,
      `Method     : ${inv.method}`,
      `Status     : ${inv.status.toUpperCase()}`,
      ``,
      `Amount     : ₹${inv.amount.toLocaleString("en-IN")}`,
    ].join("\n");
    const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${inv.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="border border-line bg-white">
      <div className="flex items-center justify-between border-b border-line px-6 py-4 sm:px-8">
        <div className="flex items-center gap-2">
          <TbReceipt size={16} className="text-ink-muted" />
          <p className="text-sm font-semibold text-ink">Billing history</p>
        </div>
        <p className="text-xs text-ink-muted">
          {sorted.length} {sorted.length === 1 ? "invoice" : "invoices"}
        </p>
      </div>

      {sorted.length === 0 ? (
        <p className="px-6 py-10 text-center text-sm text-ink-muted">
          Invoices will appear here after your first payment.
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {sorted.map((inv) => {
            const tone = STATUS_STYLE[inv.status];
            return (
              <li
                key={inv.id}
                className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-8"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-ink">
                      {inv.id}
                    </span>
                    <span
                      className={
                        "inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] " +
                        tone.className
                      }
                    >
                      {tone.label}
                    </span>
                  </div>
                  <p className="text-xs text-ink-muted">
                    {formatInvoiceDate(inv.paidAt)} ·{" "}
                    <span className="capitalize">{inv.cycle}</span>{" "}
                    {TIER_SPECS[inv.tier].name} · {inv.method}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-semibold text-ink">
                    {formatINR(inv.amount)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDownload(inv)}
                    className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:border-ink"
                  >
                    <TbDownload size={12} />
                    Invoice
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function formatInvoiceDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}
