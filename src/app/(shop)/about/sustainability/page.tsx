import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  TbLeaf,
  TbUsers,
  TbShieldCheck,
  TbRecycle,
  TbArrowUpRight,
} from "react-icons/tb";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Sustainability · Deeps & Bergs",
  description:
    "Our Environmental and Social (E&S) Policy, the principles we hold the atelier to, and how we hold ourselves accountable.",
};

/* ─────────── Data ─────────── */

const commitments = [
  {
    heading: "Conduct business with transparency, fairness and integrity",
    body: "We adhere to every EHSS law at the national, state and local level, and follow global reference standards across our business activities.",
  },
  {
    heading: "Evaluate all E&S risks and impacts",
    body: "Identify E&S opportunities associated with our operations and integrate them into every decision-making process.",
  },
  {
    heading: "Implement systems and procedures",
    body: "Ensure a systematic approach to risk assessment, address relevant risks, and monitor + report on E&S performance and progress.",
  },
  {
    heading: "Ascertain fair wages and overtime",
    body: "Pay in accordance with industry or legal minima, and communicate every eligible benefit clearly to our artisans and staff.",
  },
  {
    heading: "Protect freedom of association",
    body: "Workers and employers are free to form and join independent organizations — freedom of association without interference, and the right to collective bargaining.",
  },
  {
    heading: "Define clear roles and responsibilities",
    body: "Everyone across the atelier understands how they uphold the E&S policy, from the pattern master to the courier dispatcher.",
  },
  {
    heading: "Communicate and listen",
    body: "Transparent, prompt communication with artisans, customers, vendors and the wider community — plus a systematic grievances mechanism.",
  },
  {
    heading: "Train and uphold",
    body: "Periodic training programmes keep everyone current on compliance, best practice, and our own evolving commitments.",
  },
];

const pillars = [
  {
    Icon: TbLeaf,
    title: "Material honesty",
    body: "Silk, cotton, linen, chikankari. No synthetics in the hero pieces, and every care label tells the truth.",
  },
  {
    Icon: TbUsers,
    title: "The artisan first",
    body: "Fair wages, long tenure, visible roles. The names on the invoice line up with the hands on the embroidery frame.",
  },
  {
    Icon: TbShieldCheck,
    title: "Safe by design",
    body: "Workplace safety, consent-based photography, and a privacy policy that treats customer data like couture — not currency.",
  },
  {
    Icon: TbRecycle,
    title: "Rent, repair, return",
    body: "A wear-once lehenga belongs on a rental shelf, not in a landfill. Repairs are free for life on buy pieces.",
  },
];

/* ─────────── Page ─────────── */

export default function SustainabilityPage() {
  return (
    <div className="bg-bg">
      <SustainabilityHero />
      <IntroSection />
      <PillarsGrid />
      <PolicySection />
      <ApplicabilitySection />
      <ClosingNote />
    </div>
  );
}

/* ─────────── Sections ─────────── */

function SustainabilityHero() {
  return (
    <section className="relative flex h-[calc(100svh-120px)] w-full items-end overflow-hidden">
      <Image
        src="/images/chapterv2.png"
        alt=""
        fill
        sizes="100vw"
        priority
        className="object-cover"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-black/20 to-black/55" />

      <div className="relative ml-[50px] flex w-full max-w-[36rem] flex-col items-start gap-5 px-4 pb-[130px] text-white sm:px-6 sm:pb-[150px] lg:px-8 lg:pb-[170px]">
        <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/85">
          Environmental &amp; Social
        </span>
        <h1
          style={{ fontFamily: "var(--font-italiana)" }}
          className="text-[clamp(2.25rem,5.5vw,4.25rem)] font-normal leading-[1.05] text-white/95"
        >
          Sustainability.
        </h1>
        <p className="max-w-md text-sm text-white/85 sm:text-[15px]">
          Hand-made clothes, made honestly — the policy we hold the atelier to,
          and the ways we hold ourselves accountable.
        </p>
      </div>
    </section>
  );
}

function IntroSection() {
  return (
    <section className="bg-bg py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div className="flex flex-col gap-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Our policy
            </p>
            <h2
              style={{ fontFamily: "var(--font-italiana)" }}
              className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
            >
              Environmental &amp; Social (E&amp;S) Policy
            </h2>
          </div>
          <div className="flex flex-col gap-5 text-ink-muted">
            <p className="text-base leading-relaxed sm:text-lg">
              Deeps &amp; Bergs operates under an Environmental and Social
              Policy driven by one belief: that commercial success and
              responsible business are the same thing. Our commitments sit
              inside every operations decision — from how we source silk to
              how we schedule shifts.
            </p>
            <p className="text-base leading-relaxed sm:text-lg">
              The Policy defines our objectives and guides the Company to
              achieve sound E&amp;S performance — in compliance with every
              applicable local, regional and national legal requirement, and
              in line with the reference frameworks we subscribe to. It
              reflects our commitment to our people&apos;s welfare and
              professional growth, which in turn generates long-term value and
              reduces the risks any business faces.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

function PillarsGrid() {
  return (
    <section className="border-y border-line bg-surface py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mb-12 flex flex-col items-center gap-3 text-center sm:mb-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
            Four pillars
          </p>
          <h2
            style={{ fontFamily: "var(--font-italiana)" }}
            className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
          >
            How we hold the line.
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
          {pillars.map(({ Icon, title, body }) => (
            <article
              key={title}
              className="group relative overflow-hidden border border-line bg-white p-8 transition-colors hover:border-ink sm:p-10"
            >
              <span
                aria-hidden
                className="absolute inset-y-0 left-0 w-1 bg-brand-dark opacity-0 transition-opacity group-hover:opacity-100"
              />
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-brand-tint text-brand-dark ring-1 ring-brand/15">
                <Icon size={20} />
              </span>
              <h3
                style={{ fontFamily: "var(--font-italiana)" }}
                className="mt-5 text-[clamp(1.4rem,2.5vw,2rem)] leading-[1.15] text-ink"
              >
                {title}
              </h3>
              <p className="mt-3 text-base leading-relaxed text-ink-muted">
                {body}
              </p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}

function PolicySection() {
  return (
    <section className="bg-bg py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="mb-10 flex flex-col gap-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
            Our commitments
          </p>
          <h2
            style={{ fontFamily: "var(--font-italiana)" }}
            className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
          >
            In line with the Policy, we shall:
          </h2>
        </div>

        <ol className="grid gap-0 border-t border-line">
          {commitments.map((c, i) => (
            <li
              key={c.heading}
              className="grid gap-4 border-b border-line py-6 sm:grid-cols-[80px_1fr] sm:gap-8 sm:py-8"
            >
              <span
                style={{ fontFamily: "var(--font-italiana)" }}
                className="text-2xl leading-none text-brand-dark sm:text-3xl"
              >
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <h3 className="font-semibold text-ink sm:text-lg">
                  {c.heading}
                </h3>
                <p className="mt-2 text-sm text-ink-muted sm:text-base">
                  {c.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}

function ApplicabilitySection() {
  return (
    <section className="border-y border-line bg-surface py-20 sm:py-24 lg:py-28">
      <Container>
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.2fr] lg:gap-20">
          <div className="flex flex-col gap-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              The scope
            </p>
            <h2
              style={{ fontFamily: "var(--font-italiana)" }}
              className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1] text-ink"
            >
              Policy Applicability &amp; Implementation.
            </h2>
          </div>
          <div className="flex flex-col gap-5 text-ink-muted">
            <p className="text-base leading-relaxed sm:text-lg">
              The E&amp;S Policy governs every operation at Deeps &amp; Bergs,
              including decision-making — in an environmentally and socially
              sustainable manner.
            </p>
            <p className="text-base leading-relaxed sm:text-lg">
              The Policy applies to the Company&apos;s head office, our
              fabrication units, warehouses, stores and every associated
              stakeholder: management, employees, vendors, suppliers,
              contractors, karigars, visitors, and the public and community
              around our existing facilities.
            </p>
            <p className="text-base leading-relaxed sm:text-lg">
              Supply-chain partners are obliged to follow the E&amp;S Policy
              and associated procedures wherever applicable, with guidance and
              support from Deeps &amp; Bergs&apos; sustainability team.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

function ClosingNote() {
  return (
    <section className="relative overflow-hidden bg-black py-20 text-white sm:py-24">
      <div className="absolute inset-0 opacity-25">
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
            Accountability
          </p>
          <h2
            style={{ fontFamily: "var(--font-italiana)" }}
            className="text-[clamp(1.8rem,3.5vw,3rem)] leading-[1.1]"
          >
            If we&apos;re falling short, we want to hear it.
          </h2>
          <p className="max-w-md text-base text-white/75">
            Grievances, questions, or an idea you&apos;d like us to adopt — the
            inbox is open and read by a real person.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center gap-2 bg-white px-8 py-4 text-[12px] font-black uppercase tracking-[0.2em] text-ink transition-colors hover:bg-white/90"
            >
              Contact us
              <TbArrowUpRight size={14} />
            </Link>
            <Link
              href="/about"
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center border border-white/60 px-8 py-4 text-[12px] font-black uppercase tracking-[0.2em] text-white transition-colors hover:bg-white/10"
            >
              Our Story
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
