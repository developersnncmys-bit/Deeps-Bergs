"use client";

import { useState } from "react";
import { TbSparkles } from "react-icons/tb";
import { AssistantPanel } from "@/components/assistant/AssistantPanel";

/**
 * Floating action button + assistant panel (SOW A06). Mounted once in the
 * shop layout so the shopping assistant is available on every page.
 */
export function AskAiFab() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Ask the shopping assistant"
        aria-expanded={open}
        className="group fixed bottom-[60px] right-5 z-50 flex items-center gap-2 rounded-full bg-ink py-3 pl-4 pr-5 text-white shadow-xl transition-all hover:bg-brand hover:shadow-2xl sm:bottom-[72px] sm:right-8"
      >
        <span className="relative inline-flex h-6 w-6 items-center justify-center">
          <span
            aria-hidden
            className="absolute inset-0 animate-ping rounded-full bg-white/30"
          />
          <TbSparkles
            size={18}
            strokeWidth={1.8}
            className="relative animate-twinkle"
          />
        </span>
        <span className="text-[12px] font-semibold uppercase tracking-[0.2em]">
          Ask AI
        </span>
      </button>

      <AssistantPanel open={open} onClose={() => setOpen(false)} />
    </>
  );
}
