"use client";

/**
 * SOW R03 — Customer Support and Ticketing.
 *
 * Customers raise tickets from an order, a rental, or the help page; they
 * track status and reply in a shared conversation. The team-side queue lives
 * in the admin codebase; this module backs the customer surface only.
 *
 * Swap for `/support/tickets/*` endpoints later — the shape returned by
 * `loadTickets()` and `getTicket()` matches what the admin queue will write.
 */

const KEY = "dbf.support.tickets.v1";

export const TICKET_CATEGORIES = [
  "order",
  "rental",
  "payment",
  "refund",
  "delivery",
  "return",
  "damage",
  "other",
] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export type TicketStatus = "open" | "awaiting-customer" | "resolved" | "closed";

export type TicketAuthor = "customer" | "agent" | "system";

export interface TicketMessage {
  id: string;
  author: TicketAuthor;
  body: string;
  at: string; // ISO
  // Agent identity when an agent replies. In the demo we auto-reply with a
  // bot message so the customer sees a two-sided thread.
  agentName?: string;
  attachments?: { name: string; url: string }[];
}

export interface Ticket {
  id: string; // e.g. T-3842
  subject: string;
  category: TicketCategory;
  status: TicketStatus;
  priority: "normal" | "high";
  createdAt: string;
  updatedAt: string;
  orderId?: string;
  rentalId?: string;
  messages: TicketMessage[];
  // If the ticket was created by the assistant handoff (SOW A06 → R03),
  // we keep the chat transcript for the agent's context.
  assistantTranscript?: string;
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadTickets(): Ticket[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as Ticket[]).sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
    );
  } catch {
    return [];
  }
}

function saveTickets(tickets: Ticket[]) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(tickets));
  } catch {
    /* ignore quota */
  }
}

export function getTicket(id: string): Ticket | undefined {
  return loadTickets().find((t) => t.id === id);
}

function nextTicketId(): string {
  return `T-${Math.floor(Math.random() * 9000 + 1000)}`;
}

const AUTO_REPLIES: Record<TicketCategory, string> = {
  order: "Thanks for writing in — I can see your order and will pull up the courier status and update you shortly.",
  rental: "I've got your rental booking. Let me check the piece status and get back to you within the hour.",
  payment: "Looking into the payment now. If this is about a double-charge we'll initiate the refund the same day.",
  refund: "I'll chase the refund status with finance and come back with an exact credit date.",
  delivery: "Pulling up the shipment. If it's stuck in transit I'll raise it directly with the courier.",
  return: "Noted — I'll schedule the reverse pickup and share a label here as soon as it's confirmed.",
  damage: "Sorry to hear this. Could you share a photo of the damage so we can waive the deposit deduction? I've flagged your ticket as high priority.",
  other: "Thanks for the note — I've picked this up and will reply with next steps shortly.",
};

const AGENT_NAMES = ["Vikram", "Arya", "Mehul", "Neha"];

export interface NewTicketInput {
  subject: string;
  category: TicketCategory;
  body: string;
  orderId?: string;
  rentalId?: string;
  assistantTranscript?: string;
}

export function createTicket(input: NewTicketInput): Ticket {
  const now = new Date().toISOString();
  const customerMsg: TicketMessage = {
    id: `m-${Date.now()}`,
    author: "customer",
    body: input.body,
    at: now,
  };

  // Auto system acknowledgement, plus an agent auto-reply a few seconds
  // later in the thread so the demo looks like a real conversation. The
  // real system swaps this for the actual agent assignment flow.
  const ackMsg: TicketMessage = {
    id: `m-${Date.now() + 1}`,
    author: "system",
    body: `Ticket created. Our support team typically replies within 2 hours (members of the programme get priority).`,
    at: now,
  };
  const agent = AGENT_NAMES[Math.floor(Math.random() * AGENT_NAMES.length)];
  const agentMsg: TicketMessage = {
    id: `m-${Date.now() + 2}`,
    author: "agent",
    agentName: agent,
    body: AUTO_REPLIES[input.category],
    at: new Date(Date.now() + 1000).toISOString(),
  };

  const ticket: Ticket = {
    id: nextTicketId(),
    subject: input.subject.trim() || "Customer enquiry",
    category: input.category,
    status: "awaiting-customer",
    priority: input.category === "damage" ? "high" : "normal",
    createdAt: now,
    updatedAt: agentMsg.at,
    orderId: input.orderId,
    rentalId: input.rentalId,
    assistantTranscript: input.assistantTranscript,
    messages: [customerMsg, ackMsg, agentMsg],
  };

  const next = [ticket, ...loadTickets()];
  saveTickets(next);
  return ticket;
}

export function addCustomerReply(ticketId: string, body: string): Ticket | undefined {
  const all = loadTickets();
  const idx = all.findIndex((t) => t.id === ticketId);
  if (idx === -1) return undefined;
  const now = new Date().toISOString();
  const reply: TicketMessage = {
    id: `m-${Date.now()}`,
    author: "customer",
    body: body.trim(),
    at: now,
  };
  const updated: Ticket = {
    ...all[idx],
    status: all[idx].status === "resolved" ? "open" : all[idx].status,
    updatedAt: now,
    messages: [...all[idx].messages, reply],
  };
  all[idx] = updated;
  saveTickets(all);
  return updated;
}

export function closeTicket(ticketId: string): Ticket | undefined {
  const all = loadTickets();
  const idx = all.findIndex((t) => t.id === ticketId);
  if (idx === -1) return undefined;
  const now = new Date().toISOString();
  const updated: Ticket = {
    ...all[idx],
    status: "closed",
    updatedAt: now,
    messages: [
      ...all[idx].messages,
      {
        id: `m-${Date.now()}`,
        author: "system",
        body: "Ticket closed by customer.",
        at: now,
      },
    ],
  };
  all[idx] = updated;
  saveTickets(all);
  return updated;
}
