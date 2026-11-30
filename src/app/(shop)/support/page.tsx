import type { Metadata } from "next";
import Link from "next/link";
import {
  TbHeadset,
  TbClock,
  TbShieldCheck,
  TbArrowUpRight,
} from "react-icons/tb";
import { SupportLanding } from "@/components/support/SupportLanding";

export const metadata: Metadata = {
  title: "Help & Support · Deeps & Bergs",
  description:
    "Raise a ticket, track a conversation, or read answers to common questions. Our team replies within 2 hours on average.",
};

export default function SupportPage() {
  return (
    <div className="bg-bg">
      {/* Hero */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto grid max-w-[1340px] gap-10 px-6 py-14 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10 lg:py-20">
          <div className="flex flex-col justify-center gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Help &amp; support
            </p>
            <h1 className="font-serif text-3xl text-ink sm:text-4xl lg:text-5xl">
              A real person,
              <br />
              usually in under 2 hours.
            </h1>
            <p className="max-w-xl text-base text-ink-muted">
              Raise a ticket for anything to do with your order, rental,
              payment, or a piece that didn&apos;t arrive right. We&apos;ll
              reply here, on WhatsApp and by email. Members of the Membership
              Programme get priority.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <Link
                href="#raise"
                className="inline-flex items-center gap-2 bg-ink px-6 py-3 text-xs font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a]"
              >
                <TbHeadset size={14} />
                Raise a ticket
              </Link>
              <Link
                href="/account/support"
                className="inline-flex items-center gap-2 border border-line-strong px-6 py-3 text-xs font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-surface"
              >
                My tickets
                <TbArrowUpRight size={14} />
              </Link>
            </div>
          </div>

          <aside className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:grid-cols-1">
            <Pill
              icon={<TbClock size={18} />}
              title="Avg. first reply"
              value="under 2 hours"
            />
            <Pill
              icon={<TbShieldCheck size={18} />}
              title="Resolution target"
              value="next business day"
            />
            <Pill
              icon={<TbHeadset size={18} />}
              title="Priority support"
              value="Members tier benefit"
            />
          </aside>
        </div>
      </section>

      <SupportLanding />
    </div>
  );
}

function Pill({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3 border border-line bg-surface p-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-ink">
        {icon}
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
          {title}
        </p>
        <p className="mt-0.5 font-serif text-base text-ink">{value}</p>
      </div>
    </div>
  );
}
