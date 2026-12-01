"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  TbX,
  TbLoader2,
  TbCreditCard,
  TbDeviceMobile,
  TbShieldCheck,
} from "react-icons/tb";
import {
  updatePaymentMethod,
  type PaymentMethod,
  type PaymentMethodKind,
} from "@/lib/membership/store";

type Stage = "form" | "saving";

export function UpdatePaymentModal({
  open,
  current,
  onClose,
}: {
  open: boolean;
  current?: PaymentMethod;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [kind, setKind] = useState<PaymentMethodKind>(current?.kind ?? "card");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [name, setName] = useState("");
  const [upiId, setUpiId] = useState(current?.upiId ?? "");
  const [stage, setStage] = useState<Stage>("form");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    if (!open) return;
    setKind(current?.kind ?? "card");
    setCardNumber("");
    setExpiry("");
    setCvc("");
    setName("");
    setUpiId(current?.upiId ?? "");
    setStage("form");
    setError(null);
  }, [open, current]);

  // Lock scroll + ESC close
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && stage !== "saving") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, stage, onClose]);

  const detectBrand = (
    num: string,
  ): PaymentMethod["brand"] => {
    const n = num.replace(/\D/g, "");
    if (!n) return "Visa";
    if (n.startsWith("4")) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(n)) return "Mastercard";
    if (/^3[47]/.test(n)) return "Amex";
    if (/^(60|65|81|82)/.test(n)) return "RuPay";
    return "Visa";
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let next: PaymentMethod;
    if (kind === "card") {
      const digits = cardNumber.replace(/\D/g, "");
      if (digits.length < 12 || digits.length > 19) {
        setError("Enter a valid card number.");
        return;
      }
      const match = expiry.match(/^(\d{2})\s*\/\s*(\d{2})$/);
      if (!match) {
        setError("Expiry must be MM/YY.");
        return;
      }
      const mm = parseInt(match[1], 10);
      const yy = parseInt(match[2], 10);
      if (mm < 1 || mm > 12) {
        setError("Invalid expiry month.");
        return;
      }
      if (!/^\d{3,4}$/.test(cvc)) {
        setError("Invalid CVC.");
        return;
      }
      next = {
        kind: "card",
        brand: detectBrand(digits),
        last4: digits.slice(-4),
        expiryMonth: mm,
        expiryYear: 2000 + yy,
      };
    } else {
      if (!/^[\w.-]+@[\w.-]+$/.test(upiId.trim())) {
        setError("Enter a valid UPI ID (e.g. name@okhdfcbank).");
        return;
      }
      next = { kind: "upi", upiId: upiId.trim() };
    }

    setStage("saving");
    try {
      await updatePaymentMethod(next);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save card");
      setStage("form");
    }
  };

  if (!mounted || !open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Update payment method"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={() => stage !== "saving" && onClose()}
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-[16px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <h2 className="font-serif text-xl text-ink">Update payment method</h2>
          <button
            type="button"
            onClick={onClose}
            disabled={stage === "saving"}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f3f3f3] disabled:opacity-60"
          >
            <TbX size={16} />
          </button>
        </header>

        <form onSubmit={onSubmit} className="flex flex-col gap-5 px-6 py-6 sm:px-7">
          {/* Kind picker */}
          <div className="grid grid-cols-2 gap-2">
            <KindButton
              active={kind === "card"}
              onClick={() => setKind("card")}
              icon={<TbCreditCard size={18} />}
              label="Card"
            />
            <KindButton
              active={kind === "upi"}
              onClick={() => setKind("upi")}
              icon={<TbDeviceMobile size={18} />}
              label="UPI"
            />
          </div>

          {kind === "card" ? (
            <div className="flex flex-col gap-4">
              <Field
                label="Card number"
                value={cardNumber}
                onChange={(v) =>
                  setCardNumber(
                    v
                      .replace(/\D/g, "")
                      .slice(0, 19)
                      .replace(/(\d{4})(?=\d)/g, "$1 "),
                  )
                }
                autoComplete="cc-number"
                placeholder="4242 4242 4242 4242"
                inputMode="numeric"
              />
              <div className="grid grid-cols-2 gap-3">
                <Field
                  label="Expiry (MM/YY)"
                  value={expiry}
                  onChange={(v) => {
                    const digits = v.replace(/\D/g, "").slice(0, 4);
                    setExpiry(
                      digits.length > 2
                        ? `${digits.slice(0, 2)}/${digits.slice(2)}`
                        : digits,
                    );
                  }}
                  autoComplete="cc-exp"
                  placeholder="12/29"
                  inputMode="numeric"
                />
                <Field
                  label="CVC"
                  value={cvc}
                  onChange={(v) => setCvc(v.replace(/\D/g, "").slice(0, 4))}
                  autoComplete="cc-csc"
                  placeholder="123"
                  inputMode="numeric"
                  type="password"
                />
              </div>
              <Field
                label="Name on card"
                value={name}
                onChange={setName}
                autoComplete="cc-name"
                placeholder="Priya Sharma"
              />
            </div>
          ) : (
            <Field
              label="UPI ID"
              value={upiId}
              onChange={setUpiId}
              placeholder="priya@okhdfcbank"
            />
          )}

          {error && (
            <p
              role="alert"
              className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
            >
              {error}
            </p>
          )}

          <p className="flex items-center gap-1.5 text-[11px] text-ink-muted">
            <TbShieldCheck size={12} />
            Secured by Razorpay. We never store full card numbers.
          </p>

          <div className="flex items-center justify-end gap-2 border-t border-line pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={stage === "saving"}
              className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={stage === "saving"}
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
            >
              {stage === "saving" && (
                <TbLoader2 size={14} className="animate-spin" />
              )}
              Save
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}

function KindButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        "flex items-center justify-center gap-2 rounded-[10px] border py-3 text-sm font-medium transition-colors " +
        (active
          ? "border-ink bg-ink text-white"
          : "border-line text-ink hover:border-ink")
      }
    >
      {icon}
      {label}
    </button>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  placeholder,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
  inputMode?: "numeric" | "text";
}) {
  return (
    <div>
      <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
        {label}
      </label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        placeholder={placeholder}
        inputMode={inputMode}
        className="w-full border border-line bg-white px-3 py-3 text-sm text-ink outline-none placeholder:text-ink-subtle focus:border-ink"
      />
    </div>
  );
}
