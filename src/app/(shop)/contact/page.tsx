import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  TbMail,
  TbPhoneCall,
  TbBrandWhatsapp,
  TbMapPin,
  TbClock,
  TbArrowRight,
  TbHeadset,
} from "react-icons/tb";
import { ContactForm } from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us · Deeps & Bergs",
  description:
    "Talk to the atelier — customer care, press, wholesale, partnerships and careers.",
};

const CHANNELS = [
  {
    title: "Email",
    body: "For enquiries, follow-ups and anything requiring a paper trail.",
    cta: "care@deepsbergs.com",
    href: "mailto:care@deepsbergs.com",
    Icon: TbMail,
  },
  {
    title: "WhatsApp",
    body: "Fastest for order queries and styling suggestions. Mon–Sat, 10am–7pm IST.",
    cta: "Chat on WhatsApp",
    href: "https://wa.me/918040000000",
    Icon: TbBrandWhatsapp,
  },
  {
    title: "Phone",
    body: "Our atelier line. Pick-up within 3 rings during opening hours.",
    cta: "+91 80 4000 0000",
    href: "tel:+918040000000",
    Icon: TbPhoneCall,
  },
];

const SPECIALISED = [
  {
    title: "Press & editorial",
    email: "press@deepsbergs.com",
    body: "Samples for shoots, interviews, lookbook requests.",
  },
  {
    title: "Wholesale & stockists",
    email: "wholesale@deepsbergs.com",
    body: "Boutique partnerships, multi-brand retail enquiries.",
  },
  {
    title: "Creator partnerships",
    email: "creators@deepsbergs.com",
    body: "For affiliate links, codes and the Creator Programme.",
  },
  {
    title: "Careers",
    email: "careers@deepsbergs.com",
    body: "Atelier, retail and office roles across India.",
  },
];

export default function ContactPage() {
  return (
    <div className="bg-bg text-ink">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-black text-white">
        <Image
          src="/images/category/bridal.png"
          alt=""
          fill
          sizes="100vw"
          className="object-cover opacity-25"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/50 to-black/80" />
        <div className="relative mx-auto max-w-[1340px] px-6 py-16 lg:px-10 lg:py-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/60">
            Contact
          </p>
          <h1
            style={{ fontFamily: "var(--font-raleway)" }}
            className="mt-4 max-w-3xl text-[clamp(2rem,4.8vw,3.5rem)] leading-[1.08]"
          >
            Talk to the atelier.
          </h1>
          <p className="mt-4 max-w-xl text-base text-white/70">
            A real person, usually in under 2 hours. For order or rental
            issues, raising a ticket keeps the full history in one place — we
            recommend{" "}
            <Link
              href="/support"
              className="underline underline-offset-4 hover:text-white"
            >
              Support
            </Link>{" "}
            for those.
          </p>
        </div>
      </section>

      {/* Channel cards */}
      <section className="mx-auto max-w-[1340px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Fastest routes
            </p>
            <h2 className="mt-2 font-serif text-2xl text-ink sm:text-3xl">
              Reach us directly.
            </h2>
          </div>
          <Link
            href="/support"
            className="inline-flex items-center gap-2 border border-line-strong px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-surface"
          >
            <TbHeadset size={14} /> Open a support ticket
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {CHANNELS.map((c) => (
            <a
              key={c.title}
              href={c.href}
              target={c.href.startsWith("http") ? "_blank" : undefined}
              rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="group flex flex-col gap-4 border border-line bg-white p-6 transition-colors hover:border-ink"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-surface text-ink">
                <c.Icon size={20} />
              </span>
              <div>
                <p className="font-serif text-lg text-ink">{c.title}</p>
                <p className="mt-1 text-sm text-ink-muted">{c.body}</p>
              </div>
              <span className="mt-auto inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ink">
                {c.cta}
                <TbArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Atelier visit + form */}
      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-[1340px] gap-12 px-6 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:px-10 lg:py-20">
          <div className="flex flex-col gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
                Visit the atelier
              </p>
              <h2 className="mt-2 font-serif text-2xl text-ink sm:text-3xl">
                By appointment.
              </h2>
              <p className="mt-2 max-w-md text-sm text-ink-muted">
                Trousseau consultations, measurements, pick-up and inspection
                of rental returns. Walk-ins welcome, appointments go first.
              </p>
            </div>

            <ul className="flex flex-col gap-4 border-t border-line pt-6">
              <AtelierRow Icon={TbMapPin} label="Atelier">
                No. 48, 3rd Cross, Lavelle Road
                <br />
                Bengaluru 560001, Karnataka
              </AtelierRow>
              <AtelierRow Icon={TbClock} label="Hours">
                Mon–Sat, 10:00am – 7:00pm
                <br />
                Sunday · By appointment
              </AtelierRow>
              <AtelierRow Icon={TbPhoneCall} label="Front desk">
                <a
                  href="tel:+918040000000"
                  className="hover:text-ink"
                >
                  +91 80 4000 0000
                </a>
              </AtelierRow>
            </ul>

            <a
              href="https://maps.google.com/?q=Lavelle+Road+Bengaluru"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 self-start border border-ink-muted px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink transition-colors hover:bg-ink hover:text-white"
            >
              <TbMapPin size={14} /> Get directions
            </a>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Send a note
            </p>
            <h2 className="mt-2 font-serif text-2xl text-ink sm:text-3xl">
              Write to us.
            </h2>
            <p className="mt-2 max-w-md text-sm text-ink-muted">
              General enquiries, feedback, or anything that doesn&apos;t fit
              the categories above. Replies land in your inbox and in{" "}
              <Link
                href="/account/support"
                className="underline underline-offset-2 hover:text-ink"
              >
                My Support
              </Link>
              .
            </p>
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>
        </div>
      </section>

      {/* Specialised enquiries */}
      <section className="mx-auto max-w-[1340px] px-6 py-16 lg:px-10 lg:py-20">
        <div className="mb-10 flex items-end justify-between gap-6">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Specialised enquiries
            </p>
            <h2 className="mt-2 font-serif text-2xl text-ink sm:text-3xl">
              The right desk.
            </h2>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SPECIALISED.map((d) => (
            <a
              key={d.email}
              href={`mailto:${d.email}`}
              className="group flex flex-col gap-3 border border-line bg-white p-5 transition-colors hover:border-ink"
            >
              <p className="font-serif text-base text-ink">{d.title}</p>
              <p className="text-sm text-ink-muted">{d.body}</p>
              <span className="mt-auto flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.22em] text-ink">
                {d.email}
                <TbArrowRight
                  size={14}
                  className="transition-transform group-hover:translate-x-0.5"
                />
              </span>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

function AtelierRow({
  Icon,
  label,
  children,
}: {
  Icon: typeof TbMapPin;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface text-ink">
        <Icon size={18} />
      </span>
      <div>
        <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
          {label}
        </p>
        <p className="mt-0.5 text-sm text-ink">{children}</p>
      </div>
    </li>
  );
}
