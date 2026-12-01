"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  TbX,
  TbLoader2,
  TbCake,
  TbCalendarHeart,
  TbArrowLeft,
} from "react-icons/tb";
import {
  requestOtp,
  updateProfile,
  verifyPhoneChange,
  type AuthUser,
} from "@/lib/auth";

type Stage = "form" | "otp";

const RESEND_SECONDS = 30;

function splitName(name?: string): { first: string; last: string } {
  if (!name) return { first: "", last: "" };
  const parts = name.trim().split(/\s+/);
  const first = parts.shift() ?? "";
  const last = parts.join(" ");
  return { first, last };
}

/** Strip the +91 prefix so the input shows the 10-digit mobile only. */
function toLocalPhone(phone?: string): string {
  if (!phone) return "";
  return phone.replace(/\D/g, "").replace(/^91/, "").slice(-10);
}

export function EditProfileModal({
  open,
  user,
  onClose,
}: {
  open: boolean;
  user: AuthUser;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<Stage>("form");

  const initial = splitName(user.name);
  const [first, setFirst] = useState(initial.first);
  const [last, setLast] = useState(initial.last);
  const [email, setEmail] = useState(user.email ?? "");
  const [phone, setPhone] = useState(toLocalPhone(user.phone));
  const [birthday, setBirthday] = useState(user.birthday ?? "");
  const [anniversary, setAnniversary] = useState(user.anniversary ?? "");

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // OTP state (only when phone changed)
  const [code, setCode] = useState("");
  const [resendIn, setResendIn] = useState(0);
  const resendTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => setMounted(true), []);

  // Hydrate defaults when the modal reopens on a different user.
  useEffect(() => {
    if (!open) return;
    setStage("form");
    const next = splitName(user.name);
    setFirst(next.first);
    setLast(next.last);
    setEmail(user.email ?? "");
    setPhone(toLocalPhone(user.phone));
    setBirthday(user.birthday ?? "");
    setAnniversary(user.anniversary ?? "");
    setError(null);
    setCode("");
    setResendIn(0);
  }, [open, user]);

  // Lock scroll + ESC close while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, busy, onClose]);

  const startResendCountdown = () => {
    setResendIn(RESEND_SECONDS);
    if (resendTimer.current) clearInterval(resendTimer.current);
    resendTimer.current = setInterval(() => {
      setResendIn((s) => {
        if (s <= 1) {
          if (resendTimer.current) clearInterval(resendTimer.current);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const originalLocalPhone = toLocalPhone(user.phone);
  const phoneChanged = phone !== originalLocalPhone;

  const persistNonPhoneFields = () => {
    const fullName = [first.trim(), last.trim()].filter(Boolean).join(" ");
    updateProfile({
      name: fullName || undefined,
      email: email.trim() || undefined,
      birthday: birthday || undefined,
      anniversary: anniversary || undefined,
    });
  };

  const onSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Minimal validation. Backend will do the strict checks.
    if (phone && phone.length !== 10) {
      setError("Enter a valid 10-digit mobile number.");
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }

    setBusy(true);
    try {
      if (phoneChanged && phone) {
        // Send an OTP to the new number and hop to the verify step.
        await requestOtp(`+91${phone}`);
        persistNonPhoneFields(); // non-sensitive fields save right away
        setStage("otp");
        startResendCountdown();
      } else {
        persistNonPhoneFields();
        onClose();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  };

  const onVerifyOtp = async () => {
    setError(null);
    setBusy(true);
    try {
      await verifyPhoneChange(`+91${phone}`, code);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Verification failed");
    } finally {
      setBusy(false);
    }
  };

  const onResendOtp = async () => {
    if (resendIn > 0) return;
    setError(null);
    setBusy(true);
    try {
      await requestOtp(`+91${phone}`);
      startResendCountdown();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't send OTP");
    } finally {
      setBusy(false);
    }
  };

  if (!mounted || !open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit profile"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-sm"
      onClick={() => !busy && onClose()}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-[16px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-line px-6 py-4">
          <div className="flex items-center gap-2">
            {stage === "otp" && (
              <button
                type="button"
                onClick={() => setStage("form")}
                aria-label="Back"
                className="flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-[#f3f3f3] hover:text-ink"
              >
                <TbArrowLeft size={16} />
              </button>
            )}
            <h2 className="font-serif text-xl text-ink">
              {stage === "form" ? "Edit profile" : "Verify new number"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            disabled={busy}
            className="flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f3f3f3] disabled:opacity-60"
          >
            <TbX size={16} />
          </button>
        </header>

        {stage === "form" ? (
          <form
            onSubmit={onSubmitForm}
            className="flex max-h-[70vh] flex-col gap-5 overflow-y-auto px-6 py-6 sm:px-7"
          >
            <div className="grid grid-cols-2 gap-3">
              <TextField
                label="First name"
                value={first}
                onChange={setFirst}
                autoComplete="given-name"
              />
              <TextField
                label="Last name"
                value={last}
                onChange={setLast}
                autoComplete="family-name"
              />
            </div>

            <TextField
              label="Email"
              type="email"
              value={email}
              onChange={setEmail}
              autoComplete="email"
              placeholder="you@example.com"
            />

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Mobile number
              </label>
              <div className="flex items-stretch border border-line bg-white focus-within:border-ink">
                <span className="flex items-center border-r border-line bg-[#f3f3f3] px-3 text-sm text-ink">
                  +91
                </span>
                <input
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  maxLength={10}
                  value={phone}
                  onChange={(e) =>
                    setPhone(e.target.value.replace(/\D/g, ""))
                  }
                  placeholder="98765 43210"
                  className="min-w-0 flex-1 bg-transparent px-3 py-3 text-sm text-ink outline-none placeholder:text-ink-subtle"
                />
              </div>
              {phoneChanged && (
                <p className="mt-1.5 text-[11px] text-brand-dark">
                  We&apos;ll send a 6-digit OTP to this number to confirm the change.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <DateField
                label="Birthday"
                icon={<TbCake size={16} />}
                value={birthday}
                onChange={setBirthday}
              />
              <DateField
                label="Anniversary"
                icon={<TbCalendarHeart size={16} />}
                value={anniversary}
                onChange={setAnniversary}
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div className="mt-2 flex items-center justify-end gap-2 border-t border-line pt-5">
              <button
                type="button"
                onClick={onClose}
                disabled={busy}
                className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink disabled:opacity-60"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                style={{ fontFamily: "var(--font-raleway)" }}
                className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
              >
                {busy && <TbLoader2 size={14} className="animate-spin" />}
                {phoneChanged ? "Send OTP" : "Save changes"}
              </button>
            </div>
          </form>
        ) : (
          <div className="flex flex-col gap-5 px-6 py-6 sm:px-7">
            <p className="text-sm text-ink-muted">
              OTP sent to{" "}
              <span className="font-semibold text-ink">+91 {phone}</span>.
              Enter the 6-digit code to confirm the number change.
            </p>

            <div>
              <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                6-digit code
              </label>
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="● ● ● ● ● ●"
                className="w-full border border-line bg-white px-3 py-3 text-center text-lg font-semibold tracking-[0.5em] text-ink outline-none focus:border-ink"
              />
              <div className="mt-2 flex items-center justify-between text-xs text-ink-muted">
                <span>
                  {resendIn > 0
                    ? `Resend in ${resendIn}s`
                    : "Didn't receive it?"}
                </span>
                <button
                  type="button"
                  disabled={resendIn > 0 || busy}
                  onClick={onResendOtp}
                  className="font-semibold text-brand-dark underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-ink-subtle disabled:no-underline"
                >
                  Resend OTP
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {error}
              </p>
            )}

            <div className="flex items-center justify-end gap-2 border-t border-line pt-4">
              <button
                type="button"
                onClick={() => setStage("form")}
                disabled={busy}
                className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
              >
                Back
              </button>
              <button
                type="button"
                onClick={onVerifyOtp}
                disabled={busy || code.length !== 6}
                style={{ fontFamily: "var(--font-raleway)" }}
                className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark disabled:opacity-60"
              >
                {busy && <TbLoader2 size={14} className="animate-spin" />}
                Verify &amp; save
              </button>
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  autoComplete,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
  autoComplete?: string;
  placeholder?: string;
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
        className="w-full border border-line bg-white px-3 py-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-subtle focus:border-ink"
      />
    </div>
  );
}

function DateField({
  label,
  icon,
  value,
  onChange,
}: {
  label: string;
  icon: React.ReactNode;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
        {icon}
        {label}
      </label>
      <input
        type="date"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-line bg-white px-3 py-3 text-sm text-ink outline-none transition-colors focus:border-ink"
      />
    </div>
  );
}
