"use client";

import { useState } from "react";
import Link from "next/link";
import { TbArrowRight, TbCheck } from "react-icons/tb";
import { createTicket } from "@/lib/tickets/storage";

type FormState = {
  name: string;
  email: string;
  topic: string;
  message: string;
};

const INITIAL: FormState = {
  name: "",
  email: "",
  topic: "General enquiry",
  message: "",
};

const TOPICS = [
  "General enquiry",
  "Feedback",
  "Press / editorial",
  "Wholesale",
  "Partnership",
  "Careers",
  "Other",
];

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const canSubmit =
    form.name.trim().length > 1 &&
    /@/.test(form.email) &&
    form.message.trim().length > 5;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    // Route into the same ticketing store so replies land under /account/support.
    const ticket = createTicket({
      subject: `${form.topic} — ${form.name.trim()}`,
      category: "other",
      body: `From: ${form.name.trim()} <${form.email.trim()}>\nTopic: ${form.topic}\n\n${form.message.trim()}`,
    });
    setSubmittedId(ticket.id);
  };

  if (submittedId) {
    return (
      <div className="flex flex-col gap-5 border border-line bg-surface p-6">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-brand text-white">
            <TbCheck size={20} strokeWidth={2.5} />
          </span>
          <div>
            <p className="font-serif text-lg text-ink">
              Thanks — we&apos;ve got it.
            </p>
            <p className="mt-1 text-sm text-ink-muted">
              Your note is now ticket{" "}
              <span className="font-mono text-ink">{submittedId}</span>. A
              reply is on its way, and the thread lives under My Support.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/account/support/${submittedId}`}
            className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a]"
          >
            Open the conversation <TbArrowRight size={14} />
          </Link>
          <button
            type="button"
            onClick={() => {
              setForm(INITIAL);
              setSubmittedId(null);
            }}
            className="inline-flex items-center gap-2 border border-line-strong bg-white px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-surface"
          >
            Send another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name" required>
          <input
            type="text"
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className={inputCls}
            placeholder="Full name"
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
      </div>

      <Field label="Topic">
        <select
          value={form.topic}
          onChange={(e) => update("topic", e.target.value)}
          className={inputCls}
        >
          {TOPICS.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Message" required>
        <textarea
          value={form.message}
          onChange={(e) => update("message", e.target.value)}
          rows={5}
          className="w-full border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
          placeholder="Share the context — dates, references, links — whatever helps us help you."
          required
        />
      </Field>

      <div className="flex items-center justify-end gap-3 border-t border-line pt-4">
        <button
          type="submit"
          disabled={!canSubmit}
          className="inline-flex items-center gap-2 bg-ink px-6 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a] disabled:bg-[#d4d4d4]"
        >
          Send message <TbArrowRight size={14} />
        </button>
      </div>
    </form>
  );
}

const inputCls =
  "h-11 w-full border border-line bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-ink-subtle focus:border-ink";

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
