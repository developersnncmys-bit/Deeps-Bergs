import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  TbSparkles,
  TbCoinRupee,
  TbChartBar,
  TbHeadset,
} from "react-icons/tb";
import { CreatorApplicationForm } from "@/components/creators/CreatorApplicationForm";

export const metadata: Metadata = {
  title: "Apply as a Creator · Deeps & Bergs",
  description:
    "Join the Deeps & Bergs Creator Programme. Build a storefront, tag products in your reels and earn commission on every sale.",
};

export default function ApplyPage() {
  return (
    <div className="bg-bg">
      <div className="mx-auto grid max-w-[1340px] gap-0 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* LEFT — editorial aside */}
        <aside className="relative bg-black px-6 py-14 text-white lg:sticky lg:top-0 lg:max-h-screen lg:overflow-hidden lg:px-12 lg:py-20">
          <div className="absolute inset-0">
            <Image
              src="/images/category/bridal.png"
              alt=""
              fill
              priority
              sizes="(min-width: 1024px) 45vw, 100vw"
              className="object-cover opacity-35"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/80" />
          </div>

          <div className="relative flex h-full max-w-xl flex-col gap-10">
            <div>
              <Link
                href="/creators"
                className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/60 hover:text-white"
              >
                ← Creator Programme
              </Link>
              <h1
                style={{ fontFamily: "var(--font-raleway)" }}
                className="mt-6 text-[clamp(1.75rem,3.6vw,2.75rem)] leading-[1.1]"
              >
                Your name, your
                <br />
                storefront, your cut.
              </h1>
              <p className="mt-4 max-w-md text-sm text-white/70">
                Apply in under two minutes. If we&apos;re a fit, your
                storefront goes live within 48 hours with a unique link,
                discount code, and earnings dashboard.
              </p>
            </div>

            <ul className="flex flex-col gap-4 border-t border-white/10 pt-8">
              <Benefit
                icon={<TbCoinRupee size={20} />}
                title="10–13% commission"
                body="On every purchase and rental your link converts."
              />
              <Benefit
                icon={<TbSparkles size={20} />}
                title="Dedicated storefront"
                body="deepsbergs.in/creators/your-handle, published the day you&apos;re approved."
              />
              <Benefit
                icon={<TbChartBar size={20} />}
                title="Live earnings dashboard"
                body="Clicks, orders, reversals, payouts — reconciled with every order."
              />
              <Benefit
                icon={<TbHeadset size={20} />}
                title="Priority support"
                body="A dedicated partner manager from day one."
              />
            </ul>

            <blockquote className="mt-auto hidden rounded-none border-l-2 border-white/40 pl-5 text-sm text-white/70 lg:block">
              <p className="italic">
                &ldquo;A proper storefront, auto-reconciled payouts, and a
                brand that actually markets us back. Worth switching.&rdquo;
              </p>
              <footer className="mt-3 text-[11px] uppercase tracking-[0.25em] text-white/50">
                Ananya K. · Bridal stylist, since 2024
              </footer>
            </blockquote>
          </div>
        </aside>

        {/* RIGHT — form */}
        <section className="px-6 py-14 lg:px-12 lg:py-20">
          <div className="mx-auto max-w-xl">
            <div className="mb-10 flex flex-col gap-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
                Application
              </p>
              <h2 className="font-serif text-3xl text-ink sm:text-4xl">
                Tell us about you.
              </h2>
              <p className="text-base text-ink-muted">
                No minimum follower count. We read every application.
              </p>
            </div>
            <CreatorApplicationForm />
          </div>
        </section>
      </div>
    </div>
  );
}

function Benefit({
  icon,
  title,
  body,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10 text-white">
        {icon}
      </span>
      <div>
        <p className="font-serif text-base text-white">{title}</p>
        <p className="mt-0.5 text-sm text-white/65">{body}</p>
      </div>
    </li>
  );
}
