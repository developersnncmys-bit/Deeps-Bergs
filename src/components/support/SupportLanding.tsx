"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { TbArrowRight } from "react-icons/tb";
import { RaiseTicketForm } from "./RaiseTicketForm";

const TOPICS: {
  heading: string;
  blurb: string;
  href: string;
}[] = [
  {
    heading: "Where is my order?",
    blurb:
      "Live courier tracking is on each order detail page. If it hasn't moved in 48h, raise a ticket under Delivery.",
    href: "/account/orders",
  },
  {
    heading: "My rental is due back soon",
    blurb:
      "Open the rental to extend, schedule the reverse pickup, or see the return label.",
    href: "/account/rentals",
  },
  {
    heading: "Deposit not refunded",
    blurb:
      "Deposits release within 3–5 working days after the piece arrives at our atelier.",
    href: "/faqs",
  },
  {
    heading: "Returns & refunds",
    blurb:
      "Eligible purchases can be returned within 7 days — start the request from the order page.",
    href: "/faqs",
  },
];

function SupportLandingInner() {
  const params = useSearchParams();
  const defaults = {
    orderId: params.get("orderId") ?? undefined,
    rentalId: params.get("rentalId") ?? undefined,
    category: params.get("category") ?? undefined,
    subject: params.get("subject") ?? undefined,
  };

  return (
    <div className="mx-auto grid max-w-[1340px] gap-10 px-6 py-14 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:px-10 lg:py-20">
      {/* Form */}
      <section id="raise" className="scroll-mt-28">
        <header className="mb-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
            Raise a ticket
          </p>
          <h2 className="mt-2 font-serif text-2xl text-ink sm:text-3xl">
            Tell us what&apos;s going on.
          </h2>
          <p className="mt-2 text-sm text-ink-muted">
            Pick the category closest to your issue. We&apos;ll link the
            ticket to the right order or rental automatically.
          </p>
        </header>
        <RaiseTicketForm defaults={defaults} />
      </section>

      {/* Common topics */}
      <aside className="flex flex-col gap-5">
        <header>
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
            Before you write
          </p>
          <h2 className="mt-2 font-serif text-2xl text-ink sm:text-3xl">
            Quick answers.
          </h2>
        </header>
        <ul className="flex flex-col gap-3">
          {TOPICS.map((t) => (
            <li key={t.heading}>
              <Link
                href={t.href}
                className="group flex items-start gap-3 border border-line bg-white p-5 transition-colors hover:border-ink"
              >
                <div className="flex-1">
                  <p className="font-serif text-base text-ink">{t.heading}</p>
                  <p className="mt-1 text-sm text-ink-muted">{t.blurb}</p>
                </div>
                <TbArrowRight
                  size={18}
                  className="mt-1 text-ink-muted transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
        <p className="text-xs text-ink-muted">
          Still stuck? Email{" "}
          <a
            href="mailto:support@deepsbergs.in"
            className="font-semibold text-ink underline underline-offset-2"
          >
            support@deepsbergs.in
          </a>
          .
        </p>
      </aside>
    </div>
  );
}

export function SupportLanding() {
  // useSearchParams opts into dynamic rendering; wrap in Suspense so Next's
  // Cache Components prerender streams the shell.
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <SupportLandingInner />
    </Suspense>
  );
}
