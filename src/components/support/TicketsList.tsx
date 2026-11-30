"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  TbHeadset,
  TbChevronRight,
  TbMessageCircle,
  TbAlertCircle,
  TbCircleCheckFilled,
  TbCirclePlus,
} from "react-icons/tb";
import { loadTickets, type Ticket, type TicketStatus } from "@/lib/tickets/storage";

const STATUS_COPY: Record<TicketStatus, { label: string; tone: string; icon: React.ReactNode }> = {
  open: {
    label: "Open",
    tone: "bg-[#eef2ff] text-[#3730a3]",
    icon: <TbMessageCircle size={13} />,
  },
  "awaiting-customer": {
    label: "Awaiting you",
    tone: "bg-[#fff7ed] text-[#c2410c]",
    icon: <TbAlertCircle size={13} />,
  },
  resolved: {
    label: "Resolved",
    tone: "bg-[#ecfdf5] text-[#047857]",
    icon: <TbCircleCheckFilled size={13} />,
  },
  closed: {
    label: "Closed",
    tone: "bg-[#f3f3f3] text-ink-muted",
    icon: <TbCircleCheckFilled size={13} />,
  },
};

export function TicketsList() {
  const [tickets, setTickets] = useState<Ticket[] | null>(null);

  useEffect(() => {
    setTickets(loadTickets());
  }, []);

  if (tickets === null) {
    return (
      <div className="min-h-[40vh] animate-pulse border border-line bg-white" />
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-ink sm:text-4xl">
            My Support
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Open tickets, replies from the team, and closed conversations.
          </p>
        </div>
        <Link
          href="/support#raise"
          className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a]"
        >
          <TbCirclePlus size={14} />
          Raise a ticket
        </Link>
      </header>

      {tickets.length === 0 ? (
        <div className="flex flex-col items-center gap-4 border border-dashed border-line bg-white px-6 py-16 text-center">
          <TbHeadset size={36} className="text-ink-muted" />
          <div>
            <p className="font-serif text-lg text-ink">No tickets yet.</p>
            <p className="mt-1 text-sm text-ink-muted">
              Raise one from your order, your rental, or the help page.
            </p>
          </div>
          <Link
            href="/support#raise"
            className="inline-flex items-center gap-2 border border-ink-muted px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-ink hover:text-white"
          >
            Open the help page
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {tickets.map((t) => {
            const status = STATUS_COPY[t.status];
            const lastMsg = t.messages[t.messages.length - 1];
            return (
              <li key={t.id}>
                <Link
                  href={`/account/support/${t.id}`}
                  className="group flex items-start gap-4 border border-line bg-white p-5 transition-colors hover:border-ink"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs text-ink-muted">
                        {t.id}
                      </span>
                      <span
                        className={
                          "inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] " +
                          status.tone
                        }
                      >
                        {status.icon}
                        {status.label}
                      </span>
                      <span className="rounded border border-line px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-ink-muted">
                        {t.category}
                      </span>
                      {t.priority === "high" && (
                        <span className="rounded border border-[#b91c1c]/40 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#b91c1c]">
                          Priority
                        </span>
                      )}
                    </div>
                    <p className="mt-2 font-serif text-base text-ink">
                      {t.subject}
                    </p>
                    <p className="mt-1 line-clamp-1 text-sm text-ink-muted">
                      <span className="font-semibold text-ink">
                        {lastMsg.author === "customer"
                          ? "You"
                          : lastMsg.agentName ?? (lastMsg.author === "agent" ? "Agent" : "System")}
                        :
                      </span>{" "}
                      {lastMsg.body}
                    </p>
                    <p className="mt-2 text-[11px] uppercase tracking-[0.2em] text-ink-subtle">
                      Updated{" "}
                      {new Date(t.updatedAt).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                      {t.orderId && (
                        <> · Order #{t.orderId}</>
                      )}
                      {t.rentalId && (
                        <> · Rental {t.rentalId}</>
                      )}
                    </p>
                  </div>
                  <TbChevronRight
                    size={18}
                    className="mt-2 text-ink-muted transition-transform group-hover:translate-x-0.5"
                  />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
