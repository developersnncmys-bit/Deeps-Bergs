"use client";

import { useState } from "react";
import Link from "next/link";
import { TbCheck, TbArrowRight, TbMail } from "react-icons/tb";
import { Button } from "@/components/ui/Button";
import { addApplication } from "@/lib/creators/applications";

type FormState = {
  name: string;
  email: string;
  phone: string;
  instagram: string;
  city: string;
  focus: string;
  followerRange: string;
};

const INITIAL: FormState = {
  name: "",
  email: "",
  phone: "",
  instagram: "",
  city: "",
  focus: "",
  followerRange: "<10k",
};

const FOLLOWER_RANGES = ["<10k", "10k–50k", "50k–250k", "250k+"] as const;

const FOCUS_OPTIONS = [
  "Bridal",
  "Groomswear",
  "Contemporary daywear",
  "Co-ords & lounge",
  "Activewear",
  "Reception & festive",
  "Styling / editorial",
  "Other",
];

export function CreatorApplicationForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const canSubmit =
    agreed &&
    form.name.trim().length > 1 &&
    /@/.test(form.email) &&
    form.phone.trim().length >= 10 &&
    form.instagram.trim().length > 1 &&
    form.city.trim().length > 1 &&
    form.focus.trim().length > 1;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    addApplication({
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      instagram: form.instagram.replace(/^@/, "").trim(),
      city: form.city.trim(),
      focus: form.focus.trim(),
      followerRange: form.followerRange,
    });
    setSubmitted(true);
  };

  if (submitted) {
    return <SubmittedState email={form.email.trim()} />;
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-10">
      <Section label="01" title="About you">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Full name" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              className={inputCls}
              placeholder="Ananya Kapoor"
              required
            />
          </Field>
          <Field label="City" required>
            <input
              type="text"
              value={form.city}
              onChange={(e) => update("city", e.target.value)}
              className={inputCls}
              placeholder="Bengaluru"
              required
            />
          </Field>
          <Field label="Email" required>
            <input
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              className={inputCls}
              placeholder="you@email.com"
              required
            />
          </Field>
          <Field label="Phone" required>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => update("phone", e.target.value)}
              className={inputCls}
              placeholder="+91 98765 43210"
              required
            />
          </Field>
        </div>
      </Section>

      <Section label="02" title="Your audience">
        <div className="grid gap-4 sm:grid-cols-[1.4fr_1fr]">
          <Field label="Instagram handle" required>
            <div className="flex h-11 items-center border border-line bg-white transition-colors focus-within:border-ink">
              <span className="pl-3 pr-2 text-sm text-ink-muted">@</span>
              <input
                type="text"
                value={form.instagram}
                onChange={(e) =>
                  update("instagram", e.target.value.replace(/^@/, ""))
                }
                className="h-full flex-1 bg-transparent pr-3 text-sm text-ink outline-none placeholder:text-ink-subtle"
                placeholder="your.handle"
                required
              />
            </div>
          </Field>
          <Field label="Follower range">
            <select
              value={form.followerRange}
              onChange={(e) => update("followerRange", e.target.value)}
              className={inputCls}
            >
              {FOLLOWER_RANGES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </Field>
        </div>
      </Section>

      <Section label="03" title="Your style">
        <Field label="Primary focus" required>
          <div className="flex flex-wrap gap-2">
            {FOCUS_OPTIONS.map((opt) => {
              const active = form.focus === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => update("focus", opt)}
                  className={`border px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line text-ink-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </Field>
      </Section>

      <div className="flex flex-col gap-5 border-t border-line pt-6">
        <label className="flex items-start gap-3 text-xs text-ink-muted">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-ink"
            required
          />
          <span>
            I&apos;ve read the{" "}
            <Link href="/creators" className="underline underline-offset-2 hover:text-ink">
              Creator Programme terms
            </Link>{" "}
            and understand commission is reconciled with each order and reversed on cancellation or return.
          </span>
        </label>

        <div className="flex items-center justify-between gap-3">
          <Link
            href="/creators"
            className="text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted hover:text-ink"
          >
            Cancel
          </Link>
          <Button type="submit" disabled={!canSubmit} size="lg">
            Submit application <TbArrowRight size={16} />
          </Button>
        </div>
      </div>
    </form>
  );
}

/* ─────────────── Thank-you state ─────────────── */

function SubmittedState({ email }: { email: string }) {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-start gap-4 border border-line bg-white p-6">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-white">
          <TbCheck size={22} strokeWidth={2.5} />
        </div>
        <div>
          <h3 className="font-serif text-2xl text-ink">
            Application received.
          </h3>
          <p className="mt-1 text-sm text-ink-muted">
            A confirmation is on its way to{" "}
            <span className="font-semibold text-ink">{email}</span>.
          </p>
        </div>
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-dark">
          What happens next
        </p>
        <ol className="mt-4 flex flex-col gap-4">
          <NextStep
            n="01"
            title="We review your profile"
            body="Our partnerships team reads every application. Decisions land within 48 hours."
          />
          <NextStep
            n="02"
            title="Onboarding email"
            body="If approved, you'll receive your storefront URL, your unique discount code, and dashboard credentials."
          />
          <NextStep
            n="03"
            title="Storefront goes live"
            body="deepsbergs.in/creators/your-handle publishes automatically. Share it anywhere — every click is tracked."
          />
          <NextStep
            n="04"
            title="Earnings & monthly payout"
            body="Watch the dashboard reconcile orders in real time. Commission settles once a month via NEFT/UPI."
          />
        </ol>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <Link
          href="/creators"
          className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a]"
        >
          Back to programme
        </Link>
        <a
          href="mailto:creators@deepsbergs.in"
          className="inline-flex items-center gap-2 border border-line-strong px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-surface"
        >
          <TbMail size={14} /> Email the team
        </a>
      </div>
    </div>
  );
}

/* ─────────────── Atoms ─────────────── */

const inputCls =
  "h-11 w-full border border-line bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-subtle focus:border-ink";

function Section({
  label,
  title,
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-baseline gap-4">
        <span className="font-serif text-xl text-ink-subtle">{label}</span>
        <h3 className="font-serif text-xl text-ink">{title}</h3>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
        {label} {required && <span className="text-danger">*</span>}
      </span>
      {children}
    </label>
  );
}

function NextStep({
  n,
  title,
  body,
}: {
  n: string;
  title: string;
  body: string;
}) {
  return (
    <li className="flex items-start gap-4 border border-line bg-white p-5">
      <span className="font-serif text-xl text-ink-subtle">{n}</span>
      <div>
        <p className="font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-sm text-ink-muted">{body}</p>
      </div>
    </li>
  );
}
