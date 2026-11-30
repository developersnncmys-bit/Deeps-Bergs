"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TbArrowLeft,
  TbUserCircle,
  TbHeadset,
  TbRobot,
  TbCircleX,
  TbSend,
} from "react-icons/tb";
import {
  addCustomerReply,
  closeTicket,
  getTicket,
  type Ticket,
} from "@/lib/tickets/storage";

const AUTHOR_META = {
  customer: {
    label: "You",
    Icon: TbUserCircle,
    align: "right" as const,
    bubble: "bg-ink text-white",
  },
  agent: {
    label: "Support",
    Icon: TbHeadset,
    align: "left" as const,
    bubble: "bg-surface text-ink border border-line",
  },
  system: {
    label: "System",
    Icon: TbRobot,
    align: "left" as const,
    bubble: "bg-transparent border border-dashed border-line text-ink-muted",
  },
};

export function TicketDetailClient({ id }: { id: string }) {
  const [ticket, setTicket] = useState<Ticket | null | undefined>(undefined);
  const [reply, setReply] = useState("");

  useEffect(() => {
    const found = getTicket(id);
    setTicket(found ?? null);
  }, [id]);

  const refresh = () => setTicket(getTicket(id) ?? null);

  const submitReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reply.trim()) return;
    addCustomerReply(id, reply);
    setReply("");
    refresh();
  };

  const close = () => {
    if (!confirm("Close this ticket? You can reply to reopen it.")) return;
    closeTicket(id);
    refresh();
  };

  if (ticket === undefined) {
    return <div className="min-h-[50vh] animate-pulse bg-surface" />;
  }

  if (ticket === null) {
    return (
      <div className="space-y-4">
        <Link
          href="/account/support"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-ink"
        >
          <TbArrowLeft size={14} /> Back to tickets
        </Link>
        <p className="font-serif text-xl text-ink">Ticket not found.</p>
        <p className="text-sm text-ink-muted">
          It may have been resolved and archived. Start a new one from{" "}
          <Link href="/support" className="underline">
            the help page
          </Link>
          .
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link
        href="/account/support"
        className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-ink-muted hover:text-ink"
      >
        <TbArrowLeft size={14} /> Back to tickets
      </Link>

      {/* Header */}
      <header className="border border-line bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs text-ink-muted">{ticket.id}</span>
          <span className="rounded border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-ink-muted">
            {ticket.category}
          </span>
          <StatusPill status={ticket.status} />
          {ticket.priority === "high" && (
            <span className="rounded border border-[#b91c1c]/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#b91c1c]">
              Priority
            </span>
          )}
        </div>
        <h1 className="mt-3 font-serif text-2xl text-ink sm:text-3xl">
          {ticket.subject}
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          Opened{" "}
          {new Date(ticket.createdAt).toLocaleString("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
          })}
          {ticket.orderId && (
            <>
              {" · "}
              <Link
                href={`/account/orders/${ticket.orderId}`}
                className="underline underline-offset-2 hover:text-ink"
              >
                Order #{ticket.orderId}
              </Link>
            </>
          )}
          {ticket.rentalId && <> · Rental {ticket.rentalId}</>}
        </p>
      </header>

      {/* Transcript (if the ticket came from assistant handoff) */}
      {ticket.assistantTranscript && (
        <details className="border border-line bg-surface p-4 text-xs text-ink-muted">
          <summary className="cursor-pointer font-semibold text-ink">
            Assistant transcript (shared with agent)
          </summary>
          <pre className="mt-3 whitespace-pre-wrap font-sans text-xs text-ink-muted">
            {ticket.assistantTranscript}
          </pre>
        </details>
      )}

      {/* Conversation */}
      <section className="border border-line bg-white p-4 sm:p-6">
        <ul className="flex flex-col gap-4">
          {ticket.messages.map((m) => {
            const meta = AUTHOR_META[m.author];
            const Icon = meta.Icon;
            const isRight = meta.align === "right";
            return (
              <li
                key={m.id}
                className={`flex items-end gap-3 ${isRight ? "flex-row-reverse" : ""}`}
              >
                <span
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink-muted`}
                  aria-hidden
                >
                  <Icon size={16} />
                </span>
                <div
                  className={`max-w-[75%] px-4 py-3 text-sm ${meta.bubble}`}
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] opacity-70">
                    {m.author === "agent" && m.agentName
                      ? m.agentName
                      : meta.label}
                    {" · "}
                    {new Date(m.at).toLocaleTimeString("en-IN", {
                      hour: "numeric",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">{m.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* Reply form */}
      {ticket.status !== "closed" ? (
        <form
          onSubmit={submitReply}
          className="border border-line bg-white p-5 sm:p-6"
        >
          <label className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
            Your reply
          </label>
          <textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={4}
            placeholder="Add a reply, question, or follow-up detail."
            className="mt-2 w-full border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-ink"
          />
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
            <button
              type="button"
              onClick={close}
              className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted hover:text-[#b91c1c]"
            >
              <TbCircleX size={14} /> Close ticket
            </button>
            <button
              type="submit"
              disabled={!reply.trim()}
              className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a] disabled:bg-[#d4d4d4]"
            >
              <TbSend size={14} /> Send reply
            </button>
          </div>
        </form>
      ) : (
        <div className="border border-dashed border-line bg-surface p-5 text-center text-sm text-ink-muted">
          This ticket is closed. Open a new one if you need more help.
        </div>
      )}
    </div>
  );
}

function StatusPill({ status }: { status: Ticket["status"] }) {
  const map = {
    open: "bg-[#eef2ff] text-[#3730a3]",
    "awaiting-customer": "bg-[#fff7ed] text-[#c2410c]",
    resolved: "bg-[#ecfdf5] text-[#047857]",
    closed: "bg-[#f3f3f3] text-ink-muted",
  };
  const label = {
    open: "Open",
    "awaiting-customer": "Awaiting you",
    resolved: "Resolved",
    closed: "Closed",
  }[status];
  return (
    <span
      className={
        "rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] " +
        map[status]
      }
    >
      {label}
    </span>
  );
}
