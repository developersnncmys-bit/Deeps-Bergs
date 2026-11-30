"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  TbX,
  TbCheck,
  TbLoader2,
  TbShieldCheck,
  TbCrown,
  TbMoodHeart,
} from "react-icons/tb";
import {
  subscribe,
  switchTier,
  TIER_SPECS,
  type BillingCycle,
  type TierKey,
  useMembership,
} from "@/lib/membership/store";
import { openAuth, useAuth } from "@/lib/auth";
import { formatINR } from "@/lib/utils";

type Stage = "confirm" | "paying" | "success" | "error";

export function SubscribeModal({
  open,
  tier,
  cycle,
  onClose,
}: {
  open: boolean;
  tier: TierKey | null;
  cycle: BillingCycle;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<Stage>("confirm");
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const { membership } = useMembership();
  const router = useRouter();

  const onSeeMembership = () => {
    onClose();
    // Defer so the parent state update (closing the modal) commits before
    // the router kicks off navigation — avoids the occasional "button does
    // nothing" repro where the child unmounts before push() fires.
    setTimeout(() => router.push("/account/membership"), 0);
  };

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (open) {
      setStage("confirm");
      setError(null);
    }
  }, [open, tier, cycle]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stage !== "paying") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, stage, onClose]);

  if (!mounted || !open || !tier) return null;

  const spec = TIER_SPECS[tier];
  const price = cycle === "annual" ? spec.annual : spec.monthly;
  // Switching tier within the same cycle = prorated change, not a fresh charge.
  const isTierSwitch =
    membership != null && membership.status !== "lapsed" && membership.tier !== tier;

  const onConfirm = async () => {
    if (!user) {
      // Need to be signed in to carry a membership — kick to auth modal.
      onClose();
      openAuth();
      return;
    }
    setStage("paying");
    setError(null);
    try {
      if (isTierSwitch) {
        await switchTier(tier);
      } else {
        await subscribe(tier, cycle);
      }
      setStage("success");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Payment failed");
      setStage("error");
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Subscribe to membership"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={() => stage !== "paying" && onClose()}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[16px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        {stage !== "paying" && stage !== "success" && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f3f3f3]"
          >
            <TbX size={16} />
          </button>
        )}

        {stage === "confirm" && (
          <ConfirmStage
            tier={tier}
            cycle={cycle}
            price={price}
            isTierSwitch={isTierSwitch}
            onConfirm={onConfirm}
            onClose={onClose}
          />
        )}
        {stage === "paying" && <PayingStage />}
        {stage === "success" && (
          <SuccessStage
            tier={tier}
            isTierSwitch={isTierSwitch}
            onSeeMembership={onSeeMembership}
          />
        )}
        {stage === "error" && (
          <ErrorStage
            message={error ?? "Something went wrong"}
            onRetry={onConfirm}
            onClose={onClose}
          />
        )}
      </div>
    </div>,
    document.body,
  );
}

/* ─────────── Stages ─────────── */

function ConfirmStage({
  tier,
  cycle,
  price,
  isTierSwitch,
  onConfirm,
  onClose,
}: {
  tier: TierKey;
  cycle: BillingCycle;
  price: number;
  isTierSwitch: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const spec = TIER_SPECS[tier];
  const cadence = cycle === "annual" ? "year" : "month";
  return (
    <div className="p-6 sm:p-7">
      <header className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#fdeee8] text-brand-dark">
          <TbCrown size={20} />
        </span>
        <div>
          <h2 className="font-serif text-xl text-ink">
            {isTierSwitch ? `Switch to ${spec.name}?` : `Join as ${spec.name}`}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {isTierSwitch
              ? "We'll prorate the switch against your current plan."
              : `Billed ${cycle === "annual" ? "once a year" : "every month"} · cancel anytime.`}
          </p>
        </div>
      </header>

      <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex items-center justify-between text-ink-muted">
          <dt>{spec.name} · {cycle === "annual" ? "Annual" : "Monthly"}</dt>
          <dd className="font-semibold text-ink">
            {formatINR(price)}{" "}
            <span className="text-xs text-ink-muted">/{cadence}</span>
          </dd>
        </div>
        <div className="flex items-center justify-between text-ink-muted">
          <dt>Try-on credits</dt>
          <dd className="text-ink">
            {spec.tryOnCreditsPerMonth >= 999
              ? "Unlimited"
              : `${spec.tryOnCreditsPerMonth} / month`}
          </dd>
        </div>
        <div className="flex items-center justify-between border-t border-line pt-3 font-semibold text-ink">
          <dt>You pay today</dt>
          <dd>{isTierSwitch ? "Prorated" : formatINR(price)}</dd>
        </div>
      </dl>

      <p className="mt-4 flex items-center gap-2 text-[11px] text-ink-muted">
        <TbShieldCheck size={13} />
        Secure payment via Razorpay. Benefits unlock immediately.
      </p>

      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
        >
          Not now
        </button>
        <button
          type="button"
          onClick={onConfirm}
          style={{ fontFamily: "var(--font-raleway)" }}
          className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark"
        >
          {isTierSwitch ? "Confirm switch" : "Confirm & pay"}
        </button>
      </div>
    </div>
  );
}

function PayingStage() {
  return (
    <div className="flex flex-col items-center gap-4 px-8 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fdeee8] text-brand-dark">
        <TbLoader2 size={28} className="animate-spin" />
      </span>
      <div>
        <p
          style={{ fontFamily: "var(--font-raleway)" }}
          className="text-base font-semibold text-ink"
        >
          Processing payment
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Confirming with Razorpay — this takes a moment.
        </p>
      </div>
    </div>
  );
}

function SuccessStage({
  tier,
  isTierSwitch,
  onSeeMembership,
}: {
  tier: TierKey;
  isTierSwitch: boolean;
  onSeeMembership: () => void;
}) {
  const spec = TIER_SPECS[tier];
  return (
    <div className="flex flex-col items-center gap-4 px-8 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f5ea] text-[#2a7a3a]">
        <TbCheck size={30} strokeWidth={2.5} />
      </span>
      <div>
        <h2
          style={{ fontFamily: "var(--font-raleway)" }}
          className="text-xl font-medium text-ink"
        >
          Welcome to {spec.name}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {isTierSwitch
            ? `You're now on the ${spec.name} plan — benefits update right away.`
            : "Benefits are live. Rental discounts apply at checkout automatically."}
        </p>
      </div>
      <span className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
        <TbMoodHeart size={13} />
        Glad to have you in the circle.
      </span>
      <button
        type="button"
        onClick={onSeeMembership}
        style={{ fontFamily: "var(--font-raleway)" }}
        className="mt-2 inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark"
      >
        See my membership
      </button>
    </div>
  );
}

function ErrorStage({
  message,
  onRetry,
  onClose,
}: {
  message: string;
  onRetry: () => void;
  onClose: () => void;
}) {
  return (
    <div className="p-6 sm:p-7">
      <h2 className="font-serif text-xl text-ink">Payment didn&apos;t go through</h2>
      <p className="mt-2 text-sm text-ink-muted">{message}</p>
      <div className="mt-5 flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
        >
          Close
        </button>
        <button
          type="button"
          onClick={onRetry}
          style={{ fontFamily: "var(--font-raleway)" }}
          className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
