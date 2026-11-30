"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  TbCheck,
  TbArrowRight,
  TbPackage,
  TbHanger,
  TbCreditCard,
  TbCoin,
  TbTruckDelivery,
  TbTruckReturn,
  TbAlertTriangle,
  TbHelp,
} from "react-icons/tb";
import {
  createTicket,
  TICKET_CATEGORIES,
  type TicketCategory,
} from "@/lib/tickets/storage";

type Props = {
  defaults?: {
    orderId?: string;
    rentalId?: string;
    category?: string;
    subject?: string;
  };
};

const CATEGORY_META: Record<
  TicketCategory,
  { label: string; icon: React.ReactNode }
> = {
  order: { label: "Order", icon: <TbPackage size={18} /> },
  rental: { label: "Rental", icon: <TbHanger size={18} /> },
  payment: { label: "Payment", icon: <TbCreditCard size={18} /> },
  refund: { label: "Refund", icon: <TbCoin size={18} /> },
  delivery: { label: "Delivery", icon: <TbTruckDelivery size={18} /> },
  return: { label: "Return", icon: <TbTruckReturn size={18} /> },
  damage: { label: "Damage", icon: <TbAlertTriangle size={18} /> },
  other: { label: "Other", icon: <TbHelp size={18} /> },
};

function toCategory(raw: string | undefined): TicketCategory {
  return (TICKET_CATEGORIES as readonly string[]).includes(raw ?? "")
    ? (raw as TicketCategory)
    : "order";
}

export function RaiseTicketForm({ defaults }: Props) {
  const router = useRouter();
  const [category, setCategory] = useState<TicketCategory>(
    toCategory(defaults?.category),
  );
  const [subject, setSubject] = useState(defaults?.subject ?? "");
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const canSubmit = subject.trim().length > 2 && body.trim().length > 5;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    const ticket = createTicket({
      subject: subject.trim(),
      category,
      body: body.trim(),
      orderId: defaults?.orderId,
      rentalId: defaults?.rentalId,
    });
    setSubmittedId(ticket.id);
  };

  if (submittedId) {
    return (
      <div className="flex flex-col gap-5 border border-line bg-white p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-brand text-white">
            <TbCheck size={22} strokeWidth={2.5} />
          </div>
          <div>
            <h3 className="font-serif text-xl text-ink">
              Ticket {submittedId} received.
            </h3>
            <p className="mt-1 text-sm text-ink-muted">
              A support agent will reply in the conversation thread shortly.
              You can follow the thread from your account.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => router.push(`/account/support/${submittedId}`)}
            className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a]"
          >
            Open conversation <TbArrowRight size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              setSubject("");
              setBody("");
              setSubmittedId(null);
              setSubmitting(false);
            }}
            className="inline-flex items-center gap-2 border border-line-strong px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-surface"
          >
            Raise another
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={submit}
      className="flex flex-col gap-6 border border-line bg-white p-6 sm:p-8"
    >
      <Field label="Category" required>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {TICKET_CATEGORIES.map((c) => {
            const active = category === c;
            const meta = CATEGORY_META[c];
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`flex flex-col items-center gap-1.5 border px-3 py-3 text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-white"
                    : "border-line text-ink-muted hover:border-ink hover:text-ink"
                }`}
              >
                <span
                  className={active ? "text-white" : "text-ink-muted"}
                  aria-hidden
                >
                  {meta.icon}
                </span>
                {meta.label}
              </button>
            );
          })}
        </div>
      </Field>

      {(defaults?.orderId || defaults?.rentalId) && (
        <div className="flex items-center gap-2 border border-line bg-surface px-3 py-2 text-xs text-ink-muted">
          <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
            Linked
          </span>
          <span className="font-mono text-ink">
            {defaults.orderId
              ? `Order #${defaults.orderId}`
              : `Rental ${defaults.rentalId}`}
          </span>
        </div>
      )}

      <Field label="Subject" required>
        <input
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="One-line summary"
          className="h-11 w-full border border-line bg-white px-3 text-sm text-ink outline-none focus:border-ink"
          required
        />
      </Field>

      <Field label="Describe the issue" required>
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          rows={6}
          placeholder="Share dates, order IDs, or anything else that helps us help you."
          className="w-full border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
          required
        />
      </Field>

      <div className="flex items-center justify-end gap-3 border-t border-line pt-5">
        <button
          type="submit"
          disabled={!canSubmit || submitting}
          className="inline-flex items-center gap-2 bg-ink px-6 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a] disabled:bg-[#d4d4d4]"
        >
          {submitting ? "Sending…" : "Submit ticket"}{" "}
          <TbArrowRight size={14} />
        </button>
      </div>
    </form>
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
