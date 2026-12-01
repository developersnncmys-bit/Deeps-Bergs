import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  TbSearch,
  TbCalendarCheck,
  TbCreditCard,
  TbTruckDelivery,
  TbSparkles,
  TbTruckReturn,
  TbShieldCheck,
  TbClockHour4,
  TbArrowRight,
  TbCircleCheckFilled,
  TbAlertTriangle,
  TbRecycle,
  TbMessageCircle,
} from "react-icons/tb";

export const metadata: Metadata = {
  title: "How Rentals Work · Deeps & Bergs",
  description:
    "Browse, book, wear, return. Seven steps from the piece in our atelier to the one in your photos — with every number and policy in writing.",
};

const STEPS = [
  {
    n: "01",
    Icon: TbSearch,
    title: "Find your piece",
    body: "Filter by occasion, colour, size and date availability on the rental shelf. Only pieces marked ready are bookable — no guesswork.",
  },
  {
    n: "02",
    Icon: TbCalendarCheck,
    title: "Pick dates and duration",
    body: "Choose 3, 5 or 7 days. Your return date is always 2–3 days after your event so you aren't rushed. Buffer days are automatic.",
  },
  {
    n: "03",
    Icon: TbCreditCard,
    title: "Pay rental + refundable deposit",
    body: "Pay the rental fee plus a security deposit at checkout. The deposit is held on your card, not spent — it's released after we inspect the piece back at the atelier.",
  },
  {
    n: "04",
    Icon: TbTruckDelivery,
    title: "We ship it 48h before your event",
    body: "Dispatched with Shiprocket/Delhivery. You get the outbound AWB the moment it's picked up. The piece arrives 1–2 days before you need it.",
  },
  {
    n: "05",
    Icon: TbSparkles,
    title: "Wear it",
    body: "Live in it. We've already dry-cleaned, inspected and steamed it before shipping — it arrives event-ready.",
  },
  {
    n: "06",
    Icon: TbTruckReturn,
    title: "Return via free pickup",
    body: "A pre-paid return label and courier pickup are scheduled for the day after your rental ends. Drop it in, hand it over — no running to a courier office.",
  },
  {
    n: "07",
    Icon: TbShieldCheck,
    title: "Deposit released",
    body: "Back at the atelier the piece moves through inspection → dry-cleaning → ready. Deposit returns to your card within 3–5 working days.",
  },
];

const DURATION_TABLE = [
  { duration: "3 days", bestFor: "Day events — mehendi, haldi, cocktails" },
  { duration: "5 days", bestFor: "Two-event weekends and travel" },
  { duration: "7 days", bestFor: "Full wedding week, destination events" },
];

const WHATIF = [
  {
    Icon: TbCircleCheckFilled,
    tone: "ok",
    title: "The size doesn't fit",
    body: "If it arrives and fit is off, we'll ship a replacement or issue a full rental refund — no deposit deduction.",
  },
  {
    Icon: TbCircleCheckFilled,
    tone: "ok",
    title: "Normal wear",
    body: "Minor creasing, a small deodorant mark, a loose sequin — covered. No deduction.",
  },
  {
    Icon: TbAlertTriangle,
    tone: "warn",
    title: "Stains or damage",
    body: "A visible stain or torn embroidery is assessed against our condition register. Dry-clean recovery is deducted from the deposit, with photos and a reason sent to you.",
  },
  {
    Icon: TbAlertTriangle,
    tone: "danger",
    title: "Lost or not returned",
    body: "The deposit is forfeited and the retail value is charged. We'll always try to reach you first — nothing is charged silently.",
  },
  {
    Icon: TbClockHour4,
    tone: "ok",
    title: "Need to extend",
    body: "If the piece isn't booked by someone else, extend from the rental in your account. Prorated — no penalty.",
  },
  {
    Icon: TbClockHour4,
    tone: "warn",
    title: "Running late to return",
    body: "First 24h late is free. Beyond that, a per-day late fee applies against the deposit until the piece is picked up.",
  },
];

const FAQ = [
  {
    q: "Is dry-cleaning included?",
    a: "Yes. We dry-clean and steam every piece before it ships, and again when it comes back. You only pay if there's specific damage that needs recovery beyond a routine clean.",
  },
  {
    q: "Can I cancel after booking?",
    a: "Cancel for a full refund up to 72 hours before your rental start date. After that, the rental fee is non-refundable but the deposit always returns to you.",
  },
  {
    q: "What if two events overlap?",
    a: "Book two separate rentals. The engine blocks the same piece from being booked by two people — you'll see real-time availability on every PDP.",
  },
  {
    q: "Can I try it on first?",
    a: "Visit our atelier for a fit session by appointment, or use AI Virtual Try-On on the product page to see the piece on your photo.",
  },
  {
    q: "Which cities do you ship to?",
    a: "Pan-India via Shiprocket. Metro cities get it next-day; remote districts 3–5 days. Our shipping calculator on checkout shows your exact ETA before you pay.",
  },
  {
    q: "Can I rent and buy in the same order?",
    a: "Yes — mix purchase and rental pieces in one cart. Each line carries its own dates and deposits. The cart drawer breaks it down clearly.",
  },
];

export default function HowRentalsWorkPage() {
  return (
    <div className="bg-bg text-ink">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-black text-white">
        <Image
          src="/images/category/bridal.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-30"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/60 to-black/85" />
        <div className="relative mx-auto max-w-[1340px] px-6 py-20 lg:px-10 lg:py-28">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/60">
            How rentals work
          </p>
          <h1
            style={{ fontFamily: "var(--font-raleway)" }}
            className="mt-4 max-w-3xl text-[clamp(2.2rem,5.2vw,4rem)] leading-[1.06]"
          >
            Wear the heirloom.
            <br />
            Keep the memory.
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/70 sm:text-lg">
            Rent a hero piece for your event at a fraction of the retail
            price. We dry-clean, inspect and ship it to arrive two days
            early — so your only job is to show up and look extraordinary.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              href="/rent"
              className="inline-flex items-center gap-2 bg-white px-7 py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-white/90"
            >
              Browse the rental shelf <TbArrowRight size={16} />
            </Link>
            <Link
              href="/stylist"
              className="inline-flex items-center gap-2 border border-white/30 px-7 py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-white/10"
            >
              Ask the AI stylist
            </Link>
          </div>

          <dl className="mt-12 grid max-w-2xl grid-cols-3 gap-6 border-t border-white/10 pt-8">
            <Headline value="3–7 days" label="Rental durations" />
            <Headline value="48h early" label="Delivery window" />
            <Headline value="3–5 days" label="Deposit refund" />
          </dl>
        </div>
      </section>

      {/* Seven steps */}
      <section className="mx-auto max-w-[1340px] px-6 py-20 lg:px-10 lg:py-28">
        <header className="mb-14">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
            The journey
          </p>
          <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
            Seven steps, no surprises.
          </h2>
          <p className="mt-3 max-w-2xl text-base text-ink-muted">
            Every rental on Deeps &amp; Bergs follows the same, tracked
            journey — from the piece sitting in our atelier to the one in
            your photographs.
          </p>
        </header>

        <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {STEPS.map(({ n, Icon, title, body }) => (
            <li
              key={n}
              className="group flex flex-col gap-4 border border-line bg-white p-6 transition-colors hover:border-ink"
            >
              <div className="flex items-center justify-between">
                <span
                  className="text-xl font-bold text-ink-subtle"
                  style={{ fontFamily: "var(--font-philosopher)" }}
                >
                  {n}
                </span>
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink">
                  <Icon size={20} />
                </span>
              </div>
              <h3 className="font-serif text-lg text-ink">{title}</h3>
              <p className="text-sm text-ink-muted">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Durations */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-[1340px] gap-10 px-6 py-20 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:px-10 lg:py-24">
          <div className="flex flex-col justify-center gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Durations
            </p>
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">
              Pick 3, 5 or 7 days.
            </h2>
            <p className="max-w-md text-base text-ink-muted">
              Rental fee scales with duration. Your return date is always
              2–3 days after your event — buffer is on us, not your deposit.
            </p>
          </div>
          <ul className="grid gap-4 sm:grid-cols-3">
            {DURATION_TABLE.map((d) => (
              <li
                key={d.duration}
                className="flex flex-col gap-2 border border-line bg-surface p-5"
              >
                <p
                  className="text-2xl font-bold text-ink"
                  style={{ fontFamily: "var(--font-philosopher)" }}
                >
                  {d.duration}
                </p>
                <p className="text-sm text-ink-muted">{d.bestFor}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Deposit explainer */}
      <section className="mx-auto max-w-[1340px] px-6 py-20 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              The deposit
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
              Refundable. Always.
            </h2>
            <p className="mt-3 max-w-xl text-base text-ink-muted">
              Think of the deposit the way a hotel thinks of its security
              hold — a promise, not a purchase. It&apos;s released back to
              the card you paid with as soon as the piece reaches us,
              passes inspection, and goes back onto the rental shelf.
            </p>

            <ul className="mt-8 flex flex-col gap-4">
              <Bullet title="What it covers">
                Dry-cleaning recovery for stains beyond a routine clean, and
                repair for damage that affects the next rental.
              </Bullet>
              <Bullet title="What it doesn't cover">
                Normal wear, creasing, tiny thread catches, deodorant marks
                that come out in a standard clean.
              </Bullet>
              <Bullet title="When it refunds">
                Within 3–5 working days of the piece reaching the atelier
                and clearing inspection.
              </Bullet>
              <Bullet title="If anything is deducted">
                You see the exact amount, reason and a photograph in your
                rental detail page — nothing is deducted silently.
              </Bullet>
            </ul>
          </div>

          <div className="flex items-start">
            <div className="w-full border border-line bg-white p-6 sm:p-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
                Worked example
              </p>
              <p className="mt-2 font-serif text-xl text-ink">
                Rosewood Bridal Lehenga · 7 days
              </p>
              <dl className="mt-5 space-y-3 text-sm">
                <Row label="Retail price" value="₹1,80,000" muted />
                <Row label="Rental fee" value="₹24,000" />
                <Row label="Refundable deposit (held)" value="₹25,000" />
                <Row label="Total paid at checkout" value="₹49,000" strong />
                <div className="my-2 border-t border-line" />
                <Row
                  label="After return + inspection"
                  value="− ₹25,000 refunded"
                  success
                />
                <Row label="Net cost of the rental" value="₹24,000" strong />
              </dl>
              <p className="mt-6 text-xs text-ink-muted">
                That&apos;s 13% of the retail price for a piece you wore to
                the biggest night of the year.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What ifs */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto max-w-[1340px] px-6 py-20 lg:px-10 lg:py-24">
          <header className="mb-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Edge cases
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
              What happens if…
            </h2>
            <p className="mt-3 max-w-xl text-base text-ink-muted">
              Honest answers to the questions you&apos;re probably about
              to ask. Every one of these is a real policy, not a vibe.
            </p>
          </header>

          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {WHATIF.map((w) => (
              <li
                key={w.title}
                className="flex items-start gap-4 border border-line bg-bg p-5"
              >
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    w.tone === "ok"
                      ? "bg-[#ecfdf5] text-[#047857]"
                      : w.tone === "warn"
                        ? "bg-[#fff7ed] text-[#c2410c]"
                        : "bg-[#fef2f2] text-[#b91c1c]"
                  }`}
                >
                  <w.Icon size={18} />
                </span>
                <div>
                  <p className="font-serif text-base text-ink">{w.title}</p>
                  <p className="mt-1 text-sm text-ink-muted">{w.body}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Why rent */}
      <section className="mx-auto max-w-[1340px] px-6 py-20 lg:px-10 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Why rent
            </p>
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">
              Wear-once pieces deserve a different model.
            </h2>
            <p className="max-w-xl text-base text-ink-muted">
              A bridal lehenga worn for one evening at ₹1.8L vs. ₹24K to
              rent. Same photographs, same compliments, 85% less in your
              wardrobe doing nothing for the next decade.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Compare
              Icon={TbRecycle}
              title="Lighter wardrobe"
              body="No forever-piece sitting in a garment bag. More room for the daywear you actually re-wear."
            />
            <Compare
              Icon={TbShieldCheck}
              title="Covered, cleaned, insured"
              body="Every rental ships cleaned, pressed and inspected. Routine wear is on us."
            />
            <Compare
              Icon={TbTruckDelivery}
              title="Doorstep + return pickup"
              body="Free two-way shipping. We send the return label — you don't visit a courier office."
            />
            <Compare
              Icon={TbMessageCircle}
              title="A human on call"
              body="Something not right? Message us from the rental. We reply in under two hours."
            />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-line bg-white">
        <div className="mx-auto max-w-[920px] px-6 py-20 lg:px-10 lg:py-24">
          <header className="mb-10">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Frequently asked
            </p>
            <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
              Loose ends.
            </h2>
          </header>
          <ul className="divide-y divide-line border-y border-line">
            {FAQ.map((f) => (
              <li key={f.q} className="py-5">
                <details className="group">
                  <summary className="flex cursor-pointer items-center justify-between gap-6 text-ink">
                    <span className="font-serif text-base sm:text-lg">
                      {f.q}
                    </span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-muted transition-transform group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-prose text-sm leading-relaxed text-ink-muted">
                    {f.a}
                  </p>
                </details>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-line bg-black py-20 text-white lg:py-24">
        <div className="mx-auto max-w-[1100px] px-6 text-center lg:px-10">
          <TbSparkles size={28} className="mx-auto text-white/70" />
          <h3 className="mt-5 font-serif text-2xl sm:text-3xl">
            Your hero piece is on the shelf right now.
          </h3>
          <p className="mt-3 text-sm text-white/70">
            Browse by occasion, date or budget — every rental is ready to
            ship and in your size.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/rent"
              className="inline-flex items-center gap-2 bg-white px-7 py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-white/90"
            >
              Browse the rental shelf <TbArrowRight size={16} />
            </Link>
            <Link
              href="/support"
              className="inline-flex items-center gap-2 border border-white/30 px-7 py-4 text-[12px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-white/10"
            >
              Ask a question
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

/* ─────────── Atoms ─────────── */

function Headline({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <dd
        className="text-2xl font-bold sm:text-3xl"
        style={{ fontFamily: "var(--font-philosopher)" }}
      >
        {value}
      </dd>
      <dt className="mt-1 text-[11px] uppercase tracking-[0.25em] text-white/50">
        {label}
      </dt>
    </div>
  );
}

function Bullet({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-3">
      <TbCircleCheckFilled
        size={18}
        className="mt-0.5 shrink-0 text-[#047857]"
      />
      <div>
        <p className="font-semibold text-ink">{title}</p>
        <p className="mt-0.5 text-sm text-ink-muted">{children}</p>
      </div>
    </li>
  );
}

function Row({
  label,
  value,
  muted,
  strong,
  success,
}: {
  label: string;
  value: string;
  muted?: boolean;
  strong?: boolean;
  success?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt
        className={`text-xs ${
          muted ? "text-ink-subtle" : "text-ink-muted"
        }`}
      >
        {label}
      </dt>
      <dd
        style={{ fontFamily: "var(--font-philosopher)" }}
        className={`text-base ${
          strong
            ? "font-bold text-ink"
            : success
              ? "font-semibold text-[#047857]"
              : muted
                ? "font-semibold text-ink-subtle line-through"
                : "font-semibold text-ink"
        }`}
      >
        {value}
      </dd>
    </div>
  );
}

function Compare({
  Icon,
  title,
  body,
}: {
  Icon: typeof TbRecycle;
  title: string;
  body: string;
}) {
  return (
    <div className="flex flex-col gap-3 border border-line bg-white p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink">
        <Icon size={20} />
      </span>
      <p className="font-serif text-base text-ink">{title}</p>
      <p className="text-sm text-ink-muted">{body}</p>
    </div>
  );
}
