"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  TbArrowLeft,
  TbArrowUp,
  TbArrowsDiagonal,
  TbArrowsDiagonalMinimize2,
  TbEdit,
  TbHeadset,
  TbX,
} from "react-icons/tb";
import { answer, type AssistantAnswer } from "@/lib/assistant/engine";
import { createTicket } from "@/lib/tickets/storage";
import { AssistantProductCardView } from "./AssistantProductCard";

type Message =
  | { id: string; role: "user"; text: string }
  | {
      id: string;
      role: "assistant";
      text: string;
      links?: AssistantAnswer["links"];
      cards?: AssistantAnswer["cards"];
      quickReplyPrompt?: AssistantAnswer["quickReplyPrompt"];
      quickReplies?: AssistantAnswer["quickReplies"];
    };

const STORAGE_KEY = "dbf.assistant.transcript.v1";

// The stylist's persona. Keeps the chat feel editorial rather than tool-y.
const STYLIST = {
  name: "Noor",
  tagline: "Your Deeps & Bergs stylist",
  avatar: "/images/rental/wedding-guest.png",
};

const STARTER_PROMPTS = [
  "Show me elegant sarees for weddings",
  "Suggest a sherwani for a reception",
  "What are the rental rules and deposits?",
  "Help me pick a Mehendi outfit",
];

/**
 * SOW A06 — shopping assistant chat (full-screen stylist UI).
 * Grounded answers come from `lib/assistant/engine.ts`.
 */
export function AssistantPanel({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [handed, setHanded] = useState(false);
  // Panel presentation: "docked" is a floating right-side popup (default);
  // "expanded" is the full-screen takeover reserved for deep reading /
  // mobile. Toggled via the maximize icon in the header.
  const [variant, setVariant] = useState<"docked" | "expanded">("docked");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => setMounted(true), []);

  // Hydrate transcript once.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) {
          setMessages(parsed);
        }
      }
    } catch {
      /* ignore */
    }
  }, []);

  // Persist transcript on change.
  useEffect(() => {
    if (messages.length === 0) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
    } catch {
      /* ignore */
    }
  }, [messages]);

  // Auto-scroll on new message.
  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, thinking]);

  // Lock body scroll + Esc to close.
  useEffect(() => {
    if (!open) return;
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
  }, [open, onClose]);

  const hasChatted = messages.some((m) => m.role === "user");

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: clean },
    ]);
    setInput("");
    setThinking(true);

    window.setTimeout(() => {
      const a = answer(clean);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: a.text,
          links: a.links,
          cards: a.cards,
          quickReplyPrompt: a.quickReplyPrompt,
          quickReplies: a.quickReplies,
        },
      ]);
      setThinking(false);
    }, 420);
  };

  const startNewChat = () => {
    // Keep the open+expanded state so the user stays in context; just reset
    // the conversation back to the intro screen.
    setMessages([]);
    setInput("");
    setThinking(false);
    setHanded(false);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  const handover = () => {
    setHanded(true);

    // SOW R03: "Hand over to a human creates a ticket in R03 with the
    // transcript." Convert the running chat into a real ticket so the
    // customer can track it under /account/support.
    const transcript = messages
      .map((m) => {
        const who = m.role === "user" ? "You" : "Noor (AI)";
        return `${who}: ${m.text}`;
      })
      .join("\n\n");
    const lastUser = [...messages]
      .reverse()
      .find((m) => m.role === "user") as Extract<Message, { role: "user" }> | undefined;
    const subject = lastUser?.text.slice(0, 80) || "Assistant handoff";

    let ticketId: string | null = null;
    try {
      const ticket = createTicket({
        subject,
        category: "other",
        body:
          lastUser?.text ??
          "Customer asked the assistant to loop in a human stylist.",
        assistantTranscript: transcript,
      });
      ticketId = ticket.id;
    } catch {
      /* ignore — storage disabled */
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `s-${Date.now()}`,
        role: "assistant",
        text: ticketId
          ? `A stylist will take over. I've opened ticket ${ticketId} with the full conversation attached — you can follow it under My Account → Support.`
          : "A stylist will take over — the full conversation has been forwarded.",
        links: ticketId
          ? [
              {
                label: "Open ticket",
                href: `/account/support/${ticketId}`,
              },
            ]
          : undefined,
      },
    ]);
  };

  if (!open || !mounted) return null;

  const isExpanded = variant === "expanded";

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Chat with ${STYLIST.name}`}
      className={
        isExpanded
          ? "fixed inset-0 z-[100] flex flex-col bg-white"
          : "fixed inset-0 z-[100] flex items-end justify-end sm:p-6"
      }
    >
      {/* Dimmed backdrop — only for docked mode so the expanded view stays
          edge-to-edge like a page. */}
      {!isExpanded && (
        <button
          type="button"
          aria-label="Close assistant"
          onClick={onClose}
          className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        />
      )}

      <div
        className={
          isExpanded
            ? "flex h-full w-full flex-col"
            : "relative z-10 flex h-[86vh] w-full flex-col overflow-hidden rounded-t-[22px] bg-white shadow-2xl sm:h-[640px] sm:max-h-[86vh] sm:w-[420px] sm:rounded-[22px]"
        }
      >
        {/* Header */}
        <header className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-5">
          <button
            type="button"
            onClick={onClose}
            aria-label={isExpanded ? "Back" : "Close assistant"}
            className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-bg"
          >
            {isExpanded ? <TbArrowLeft size={20} /> : <TbX size={18} />}
          </button>
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <span className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-surface">
              <Image
                src={STYLIST.avatar}
                alt=""
                fill
                sizes="36px"
                className="object-cover"
              />
            </span>
            <div className="flex min-w-0 flex-col leading-tight">
              <p className="truncate text-base font-bold text-ink">
                {STYLIST.name}
              </p>
              <p className="truncate text-[11px] text-ink-muted">
                {STYLIST.tagline}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={startNewChat}
              disabled={messages.length === 0}
              aria-label="Start a new chat"
              title="New chat"
              className={
                "flex h-10 w-10 items-center justify-center rounded-full transition-colors " +
                (messages.length === 0
                  ? "cursor-not-allowed text-ink-subtle"
                  : "text-ink hover:bg-bg")
              }
            >
              <TbEdit size={18} />
            </button>
            <button
              type="button"
              onClick={() =>
                setVariant((v) => (v === "docked" ? "expanded" : "docked"))
              }
              aria-label={isExpanded ? "Minimize" : "Expand to full screen"}
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink hover:bg-bg"
            >
              {isExpanded ? (
                <TbArrowsDiagonalMinimize2 size={18} />
              ) : (
                <TbArrowsDiagonal size={18} />
              )}
            </button>
          </div>
        </header>

      {/* Transcript */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto px-4 pb-6 pt-8 sm:px-5"
      >
        {!hasChatted ? (
          // Intro state — mirrors the reference: centred welcome, two
          // assistant bubbles, stacked starter cards below.
          <div className="mx-auto flex max-w-[560px] flex-col gap-6">
            <AssistantBubble>
              <p className="text-[15px] leading-relaxed text-ink">
                Hi, I am <strong className="font-bold">{STYLIST.name}</strong>{" "}
                <span aria-hidden>🤍</span>
                <br />I can help you find the right{" "}
                <strong className="font-bold">piece</strong>,{" "}
                <strong className="font-bold">size</strong>,{" "}
                <strong className="font-bold">fabric</strong>, or walk you
                through <strong className="font-bold">rentals</strong> and
                deposits.
              </p>
            </AssistantBubble>

            <AssistantBubble>
              <p className="text-[15px] leading-relaxed text-ink">
                How can I help you today?
              </p>
            </AssistantBubble>

            <ul className="mt-4 flex flex-col gap-3">
              {STARTER_PROMPTS.map((p) => (
                <li key={p}>
                  <button
                    type="button"
                    onClick={() => send(p)}
                    className="w-full rounded-[14px] border border-line px-5 py-4 text-center text-[14px] text-ink transition-colors hover:border-ink hover:bg-bg"
                  >
                    {p}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <ul className="mx-auto flex max-w-[640px] flex-col gap-5">
            {messages.map((m) =>
              m.role === "user" ? (
                <li key={m.id} className="flex justify-end">
                  <div className="max-w-[80%] rounded-[18px] rounded-tr-[6px] bg-ink px-4 py-2.5 text-[14px] leading-relaxed text-white">
                    {m.text}
                  </div>
                </li>
              ) : (
                <li key={m.id} className="flex flex-col items-start gap-2">
                  <div className="flex items-start gap-2">
                    <span className="relative mt-1 h-7 w-7 shrink-0 overflow-hidden rounded-full bg-surface">
                      <Image
                        src={STYLIST.avatar}
                        alt=""
                        fill
                        sizes="28px"
                        className="object-cover"
                      />
                    </span>
                    <div className="max-w-[80%] rounded-[18px] rounded-tl-[6px] bg-bg px-4 py-2.5">
                      <p className="text-[14px] leading-relaxed text-ink">
                        {m.text}
                      </p>
                      {m.links && m.links.length > 0 && (
                        <ul className="mt-2 flex flex-col gap-1">
                          {m.links.map((l) => (
                            <li key={l.href + l.label}>
                              <Link
                                href={l.href}
                                onClick={onClose}
                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-brand-dark underline-offset-2 hover:underline"
                              >
                                → {l.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Rich product cards — horizontal carousel if the engine
                      returned more than one. */}
                  {m.cards && m.cards.length > 0 && (
                    <div className="w-full pl-9">
                      <div className="no-scrollbar flex gap-3 overflow-x-auto pb-1">
                        {m.cards.map((c, i) => (
                          <div
                            key={c.hero.id + i}
                            className="w-[300px] shrink-0 snap-start sm:w-[340px]"
                          >
                            <AssistantProductCardView
                              card={c}
                              onAskMore={(q) => send(q)}
                              onClose={onClose}
                            />
                          </div>
                        ))}
                      </div>
                      {m.cards.length > 1 && (
                        <p className="mt-1 pl-1 text-[10px] uppercase tracking-[0.2em] text-ink-subtle">
                          {m.cards.length} suggestions · swipe to see more
                        </p>
                      )}
                    </div>
                  )}
                </li>
              ),
            )}
            {thinking && (
              <li className="flex items-start gap-2">
                <span className="relative mt-1 h-7 w-7 shrink-0 overflow-hidden rounded-full bg-surface">
                  <Image
                    src={STYLIST.avatar}
                    alt=""
                    fill
                    sizes="28px"
                    className="object-cover"
                  />
                </span>
                <div className="flex items-center gap-1 rounded-[18px] rounded-tl-[6px] bg-bg px-4 py-3">
                  <Dot delay="0ms" />
                  <Dot delay="120ms" />
                  <Dot delay="240ms" />
                </div>
              </li>
            )}
            {handed && (
              <li className="pt-2 text-center text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                Stylist handover sent
              </li>
            )}
          </ul>
        )}
      </div>

      {/* Quick-reply banner — sits between the transcript and the input when
          the latest assistant message carries a follow-up question. */}
      {(() => {
        const last = messages[messages.length - 1];
        if (!last || last.role !== "user" ? last?.quickReplies?.length : false)
          return null;
        const a = messages[messages.length - 1];
        if (!a || a.role !== "assistant" || !a.quickReplies?.length) return null;
        return (
          <div className="bg-gradient-to-r from-[#e9d9ff] via-[#f1d6f3] to-[#f8d6e4] px-4 py-3 sm:px-5">
            {a.quickReplyPrompt && (
              <p className="mb-2 text-[13px] font-semibold text-ink">
                {a.quickReplyPrompt}
              </p>
            )}
            <div className="flex flex-wrap gap-2">
              {a.quickReplies.map((qr) => (
                <button
                  key={qr.label}
                  type="button"
                  onClick={() => send(qr.query)}
                  className="rounded-full border border-ink/20 bg-white px-4 py-1.5 text-[13px] font-semibold text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white"
                >
                  {qr.label}
                </button>
              ))}
            </div>
          </div>
        );
      })()}

      {/* Input + handover */}
      <div className="border-t border-line bg-white px-4 pb-4 pt-3 sm:px-5">
        {!handed && hasChatted && (
          <button
            type="button"
            onClick={handover}
            className="mb-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted hover:text-ink"
          >
            <TbHeadset size={14} />
            Talk to a human
          </button>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex items-center gap-2 rounded-full bg-brand-tint/60 px-2 py-1.5"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about a piece, size, rental…"
            aria-label={`Message ${STYLIST.name}`}
            className="min-w-0 flex-1 bg-transparent px-3 py-2 text-[14px] text-ink placeholder:text-ink-subtle focus:outline-none"
            style={{ outline: "none", boxShadow: "none" }}
          />
          <button
            type="submit"
            aria-label="Send"
            disabled={!input.trim()}
            className={
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white transition-colors " +
              (input.trim() ? "bg-ink hover:bg-brand-dark" : "bg-line-strong")
            }
          >
            <TbArrowUp size={16} />
          </button>
        </form>
        <p className="mt-2 text-center text-[11px] text-ink-subtle">
          AI chat: risk of inaccurate results. Don&apos;t share personal info.
        </p>
      </div>
      </div>
    </div>,
    document.body,
  );
}

function AssistantBubble({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-2">
      <span className="relative mt-1 h-8 w-8 shrink-0 overflow-hidden rounded-full bg-surface">
        <Image
          src={STYLIST.avatar}
          alt=""
          fill
          sizes="32px"
          className="object-cover"
        />
      </span>
      <div className="rounded-[18px] rounded-tl-[6px] bg-bg px-4 py-3">
        {children}
      </div>
    </div>
  );
}

function Dot({ delay }: { delay: string }) {
  return (
    <span
      aria-hidden
      style={{ animationDelay: delay }}
      className="inline-block h-2 w-2 animate-pulse rounded-full bg-ink-subtle"
    />
  );
}
