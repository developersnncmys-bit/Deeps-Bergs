import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Our Story · Deeps & Bergs",
  description:
    "Heirloom silhouettes, modern fit. The story of Deeps & Bergs — the atelier, the craft, and the people behind every piece.",
};

/* ─────────── Data ─────────── */

const milestones = [
  { year: "2024", label: "Atelier opens", body: "Founded in Bengaluru with eight artisans and one lehenga pattern." },
  { year: "2025", label: "Rental launches", body: "Wear-once pieces move to a 3-, 5-, 7-day rental model." },
  { year: "2026", label: "AI try-on + stylist", body: "Virtual Try-On and the AI Stylist ship across web, PWA, iOS and Android." },
  { year: "Next", label: "Global edits", body: "Ship-to-anywhere from Bengaluru. Capsule drops with guest designers." },
];

const stats = [
  { value: "72", label: "Artisans in-house" },
  { value: "9,400+", label: "Pieces crafted" },
  { value: "34", label: "Cities delivered" },
  { value: "4.9/5", label: "Fit satisfaction" },
];

const values = [
  {
    eyebrow: "Material",
    title: "Only what lasts.",
    body: "Silk, cotton, linen, chikankari. No synthetics in the hero pieces, no cutting corners on the lining.",
  },
  {
    eyebrow: "Craft",
    title: "Hands over machines.",
    body: "Every embroidery is set by hand. A lehenga takes 6–11 weeks because that's how long it honestly takes.",
  },
  {
    eyebrow: "Access",
    title: "Rent what you'd only wear once.",
    body: "A ₹1,80,000 lehenga shouldn't live in a box. Rent it, wear it, send it back — deposit refunded in 3 days.",
  },
  {
    eyebrow: "Promise",
    title: "You'll be remembered.",
    body: "Not for the brand. For the piece. That's the only reason any of this exists.",
  },
];

/* ─────────── Page ─────────── */

export default function AboutPage() {
  return (
    <div className="bg-bg">
      <StoryHero />
      <OriginSection />
      <TimelineSection />
      <CraftSection />
      <StatsStrip />
      <ValuesGrid />
      <AtelierSection />
      <ClosingCta />
    </div>
  );
}

/* ─────────── Sections ─────────── */

function StoryHero() {
  return (
    <section className="relative flex h-[calc(100svh-120px)] w-full items-end overflow-hidden">
      <Image
        src="/images/bannerv3.png"
        alt=""
        fill
        sizes="100vw"
        priority
        className="object-cover"
      />
      {/* Darken bottom third so the headline is legible */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/50" />

      <div className="relative ml-[50px] flex w-full max-w-[36rem] flex-col items-start gap-5 px-4 pb-[130px] text-white sm:px-6 sm:pb-[150px] lg:px-8 lg:pb-[170px]">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/85">
          The Deeps &amp; Bergs
        </span>
        <h1
          style={{ fontFamily: "var(--font-italiana)" }}
          className="text-[clamp(2.25rem,5.5vw,4.25rem)] font-normal leading-[1.05] text-white/95"
        >
          A quieter way <br />
          to make clothes.
        </h1>
        <p className="max-w-md text-sm text-white/85 sm:text-[15px]">
          An atelier, a rental shelf, and an opinion that the finest craft is
          the kind you notice second. This is how it started — and where it&apos;s going.
        </p>
      </div>
    </section>
  );
}

function OriginSection() {
  return (
    <section className="bg-bg py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div className="flex flex-col gap-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              2024 · Bengaluru
            </p>
            <h2
              style={{ fontFamily: "var(--font-italiana)" }}
              className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
            >
              A single lehenga, built the long way around.
            </h2>
          </div>
          <div className="flex flex-col gap-5 text-ink-muted">
            <p className="text-base leading-relaxed sm:text-lg">
              Deeps &amp; Bergs began as one design: a rosewood bridal lehenga, cut and
              hand-embroidered over fourteen weeks in a quiet studio off CMH Road.
              It wasn&apos;t a brand yet. It was a question — could we make something
              that still meant something?
            </p>
            <p className="text-base leading-relaxed sm:text-lg">
              Two years and seventy-two artisans later, that answer sits inside every
              edit on the shelf. Bridal lehengas, sherwanis, co-ords, the slow
              chikankari saree you&apos;ll reach for once a year. Each one made the long
              way around — because the short way wasn&apos;t honest.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

function TimelineSection() {
  return (
    <section className="border-y border-line bg-surface py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mb-12 flex flex-col items-center gap-3 text-center sm:mb-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
            The journey
          </p>
          <h2
            style={{ fontFamily: "var(--font-italiana)" }}
            className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
          >
            From one pattern to a full atelier.
          </h2>
        </div>

        <ol className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((m, i) => (
            <li
              key={m.year}
              className="relative flex flex-col gap-3 border-t border-ink/15 pt-6"
            >
              <span
                className="absolute -top-px left-0 h-px w-10 bg-brand-dark"
                aria-hidden
              />
              <span
                style={{ fontFamily: "var(--font-italiana)" }}
                className="text-4xl leading-none text-ink"
              >
                {m.year}
              </span>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-brand-dark">
                {m.label}
              </p>
              <p className="text-sm text-ink-muted">{m.body}</p>
              <span className="sr-only">Milestone {i + 1}</span>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function CraftSection() {
  return (
    <section className="bg-bg py-20 sm:py-24 lg:py-28">
      <Container className="lg:max-w-none">
        <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          {/* Image — tall editorial shot */}
          <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface lg:aspect-[3/4]">
            <Image
              src="/images/chapterv2.png"
              alt="Hand-embroidery in the atelier"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
            <div className="absolute bottom-6 left-6 text-white">
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/75">
                Inside the atelier
              </p>
              <p
                style={{ fontFamily: "var(--font-italiana)" }}
                className="mt-1 text-2xl sm:text-3xl"
              >
                Bengaluru · 2026
              </p>
            </div>
          </div>

          {/* Copy */}
          <div className="flex flex-col gap-6 lg:pl-8">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              The craft
            </p>
            <h2
              style={{ fontFamily: "var(--font-italiana)" }}
              className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
            >
              The stitch count is the quiet part.
            </h2>
            <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
              Every bridal piece is hand-embroidered on a wooden adda frame by
              artisans who&apos;ve done this for decades. We don&apos;t machine-finish the
              hero work and we don&apos;t pretend to. A lehenga ships when it&apos;s
              honestly ready — six weeks, eleven, sometimes more.
            </p>
            <p className="text-base leading-relaxed text-ink-muted sm:text-lg">
              The way it sits on you is the point. The hours behind it are how we
              get there.
            </p>
            <Link
              href="/collections"
              className="group mt-2 inline-flex items-center gap-2 self-start text-[12px] font-semibold uppercase tracking-[0.22em] text-ink"
            >
              <span className="border-b border-ink pb-1 transition-colors group-hover:border-brand group-hover:text-brand">
                Shop the Collection
              </span>
              <span aria-hidden className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}

function StatsStrip() {
  return (
    <section className="bg-black py-16 text-white sm:py-20">
      <Container>
        <div className="grid gap-10 text-center sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="flex flex-col items-center gap-2">
              <span
                className="text-4xl font-bold sm:text-5xl"
                style={{ fontFamily: "var(--font-philosopher)" }}
              >
                {s.value}
              </span>
              <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-white/60">
                {s.label}
              </span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ValuesGrid() {
  return (
    <section className="bg-bg py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mb-12 flex flex-col items-center gap-3 text-center sm:mb-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
            What we believe
          </p>
          <h2
            style={{ fontFamily: "var(--font-italiana)" }}
            className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
          >
            Four opinions we won&apos;t budge on.
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
          {values.map((v) => (
            <article
              key={v.title}
              className="group relative overflow-hidden border border-line bg-white p-8 transition-colors hover:border-ink sm:p-10"
            >
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-1 bg-brand-dark opacity-0 transition-opacity group-hover:opacity-100"
              />
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
                {v.eyebrow}
              </p>
              <h3
                style={{ fontFamily: "var(--font-italiana)" }}
                className="mt-2 text-[clamp(1.4rem,2.5vw,2rem)] leading-[1.15] text-ink"
              >
                {v.title}
              </h3>
              <p className="mt-4 text-base leading-relaxed text-ink-muted">
                {v.body}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

function AtelierSection() {
  const images = [
    { src: "/images/category/bridal.png", label: "Bridal" },
    { src: "/images/category/sherwanis.png", label: "Sherwani" },
    { src: "/images/category/sarees.png", label: "Saree" },
    { src: "/images/category/co-ord.png", label: "Co-ord" },
  ];
  return (
    <section className="border-y border-line bg-surface py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mb-10 grid items-end gap-6 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              The pieces
            </p>
            <h2
              style={{ fontFamily: "var(--font-italiana)" }}
              className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
            >
              Every category starts with a question.
            </h2>
          </div>
          <p className="text-base leading-relaxed text-ink-muted">
            A bridal lehenga asks one thing of us. A Monday kurta asks another.
            Our catalogue is small on purpose — we add a category only when we
            can do it the long way.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-5">
          {images.map((img) => (
            <div
              key={img.src}
              className="group relative aspect-[3/4] w-full overflow-hidden bg-bg"
            >
              <Image
                src={img.src}
                alt={img.label}
                fill
                sizes="(min-width: 1024px) 20vw, 50vw"
                className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <span className="absolute bottom-4 left-4 text-xs font-bold uppercase tracking-[0.22em] text-white">
                {img.label}
              </span>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}

function ClosingCta() {
  return (
    <section className="relative overflow-hidden bg-black py-24 text-white sm:py-28 lg:py-32">
      <div className="absolute inset-0 opacity-30">
        <Image
          src="/images/chapterv1.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40" />

      <Container className="relative">
        <div className="mx-auto flex max-w-2xl flex-col items-center gap-6 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/70">
            Join the story
          </p>
          <h2
            style={{ fontFamily: "var(--font-italiana)" }}
            className="text-[clamp(2rem,4.5vw,3.5rem)] leading-[1.05] text-white"
          >
            Find the piece that becomes the memory.
          </h2>
          <p className="max-w-md text-base text-white/75">
            Browse the full catalogue, or let the AI stylist pull three looks
            for your next occasion.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/shop"
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center bg-white px-8 py-4 text-[12px] font-black uppercase tracking-[0.2em] text-ink transition-colors hover:bg-white/90"
            >
              Shop the Collection
            </Link>
            <Link
              href="/stylist"
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center border border-white/60 px-8 py-4 text-[12px] font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-white/10"
            >
              Try the Stylist
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
