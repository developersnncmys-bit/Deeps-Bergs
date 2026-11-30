import Image from "next/image";
import Link from "next/link";
import {
  TbLink,
  TbCreditCard,
  TbChartBar,
  TbCamera,
  TbArrowUpRight,
} from "react-icons/tb";
import { creators } from "@/lib/mock-data";
import { LinkButton } from "@/components/ui/Button";

export const metadata = {
  title: "Creator Programme · Deeps & Bergs",
  description:
    "Build a storefront, tag products in your reels and earn commission on every sale.",
};

export default function CreatorsLanding() {
  return (
    <div className="bg-bg text-ink">
      {/* Hero */}
      <section className="bg-black text-white">
        <div className="mx-auto grid max-w-[1340px] gap-10 px-6 py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-10 lg:py-28">
          <div className="flex flex-col justify-center gap-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/60">
              Creator Programme
            </p>
            <h1
              style={{ fontFamily: "var(--font-raleway)" }}
              className="text-[clamp(2rem,4.8vw,3.75rem)] leading-[1.08]"
            >
              Collect, nurture, and grow
              <br />
              your style community.
            </h1>
            <p className="max-w-xl text-base text-white/70">
              Build a storefront, tag products in your reels and earn
              commission on every sale and rental. Unique affiliate links and
              discount codes — no spreadsheets, no invoicing.
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-4">
              <LinkButton
                href="/creators/apply"
                variant="secondary"
                size="lg"
                className="bg-white !text-ink hover:bg-white/90"
              >
                Apply as a creator
              </LinkButton>
              <Link
                href="#how-it-works"
                style={{ fontFamily: "var(--font-raleway)" }}
                className="text-[12px] font-semibold uppercase tracking-[0.2em] text-white/80 underline-offset-[6px] hover:text-white hover:underline"
              >
                See how it works
              </Link>
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-6 border-t border-white/10 pt-6 text-left">
              <Stat label="Avg. commission" value="10–13%" />
              <Stat label="Attribution window" value="30 days" />
              <Stat label="Payout cadence" value="Monthly" />
            </dl>
          </div>

          <div className="relative aspect-[4/5] overflow-hidden lg:aspect-auto lg:min-h-[520px]">
            <Image
              src="/images/category/bridal.png"
              alt="Creator storefront on mobile"
              fill
              sizes="(min-width: 1024px) 40vw, 90vw"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 py-20 lg:py-28">
        <div className="mx-auto max-w-[1340px] px-6 lg:px-10">
          <div className="flex flex-col gap-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              How it works
            </p>
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">
              Four steps, no middlemen.
            </h2>
            <p className="max-w-2xl text-base text-ink-muted">
              You apply, we onboard. Your personal storefront goes live with
              every product tagged to you, a unique code for your audience,
              and a dashboard that reconciles earnings with every order.
            </p>
          </div>

          <ol className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <HowStep
              n="01"
              icon={<TbCamera size={22} />}
              title="Apply with your profile"
              body="Instagram handle, style focus, and a quick intro. Approvals in under 48 hours."
            />
            <HowStep
              n="02"
              icon={<TbLink size={22} />}
              title="Get your link + code"
              body="A storefront at deepsbergs.in/creators/your-handle and a discount code for your audience."
            />
            <HowStep
              n="03"
              icon={<TbCamera size={22} />}
              title="Tag and share"
              body="Tag products in your reels and posts. Every click is tracked, every order attributed."
            />
            <HowStep
              n="04"
              icon={<TbCreditCard size={22} />}
              title="Get paid monthly"
              body="Commission reconciles with orders and rentals. Payouts land in your account each month."
            />
          </ol>
        </div>
      </section>

      {/* Commission & payouts */}
      <section className="border-t border-line bg-surface py-20 lg:py-28">
        <div className="mx-auto grid max-w-[1340px] gap-10 px-6 lg:grid-cols-[1fr_1.2fr] lg:gap-16 lg:px-10">
          <div className="flex flex-col gap-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
              Earnings
            </p>
            <h2 className="font-serif text-3xl text-ink sm:text-4xl">
              Transparent commission, reconciled to the paisa.
            </h2>
            <p className="text-base text-ink-muted">
              Commission rates are set per creator or category and apply to
              both purchase and rental orders. Cancellations and returns
              reverse automatically. Everything reconciles with the order log
              in your dashboard — downloadable for any date range.
            </p>
          </div>

          <ul className="grid gap-3 text-sm text-ink-muted">
            <Bullet title="Last-click attribution, 30-day window">
              Shoppers who land via your link are credited to you for 30 days;
              the latest creator click wins.
            </Bullet>
            <Bullet title="Auto-reversals on cancel/return">
              Commission backs out the moment an order is cancelled or a
              return is approved — no manual claw-backs.
            </Bullet>
            <Bullet title="Covers rentals and purchases">
              Both buy orders and rental bookings count toward earnings.
            </Bullet>
            <Bullet title="Payouts outside the platform">
              NEFT/UPI once a month. Statements and CSV exports in-app.
            </Bullet>
          </ul>
        </div>
      </section>

      {/* Meet the creators */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-[1340px] px-6 lg:px-10">
          <div className="mb-10 flex items-end justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-brand-dark">
                Meet the roster
              </p>
              <h2 className="mt-2 font-serif text-3xl text-ink sm:text-4xl">
                Our creators.
              </h2>
            </div>
            <LinkButton href="/creators/apply" variant="outline" size="md">
              Apply to join
            </LinkButton>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((c) => (
              <Link
                key={c.id}
                href={`/creators/${c.handle}`}
                className="group relative flex aspect-[4/5] flex-col justify-end overflow-hidden bg-ink"
              >
                <Image
                  src={c.cover}
                  alt={c.name}
                  fill
                  sizes="(min-width: 1024px) 400px, (min-width: 640px) 45vw, 90vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="relative flex items-end justify-between gap-4 p-6 text-white">
                  <div className="flex items-end gap-3">
                    <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ring-white/80">
                      <Image
                        src={c.avatar}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-white/70">
                        @{c.handle}
                      </p>
                      <p className="font-serif text-lg">{c.name}</p>
                    </div>
                  </div>
                  <TbArrowUpRight
                    size={18}
                    className="opacity-0 transition-opacity group-hover:opacity-100"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ strip */}
      <section className="border-t border-line bg-black py-20 text-white lg:py-24">
        <div className="mx-auto max-w-[1100px] px-6 text-center lg:px-10">
          <TbChartBar size={28} className="mx-auto text-white/70" />
          <h3 className="mt-5 font-serif text-2xl sm:text-3xl">
            Ready to turn your audience into earnings?
          </h3>
          <p className="mt-3 text-sm text-white/70">
            Applications reviewed in under 48 hours. No minimum follower count.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
            <LinkButton
              href="/creators/apply"
              variant="secondary"
              size="lg"
              className="bg-white !text-ink hover:bg-white/90"
            >
              Apply now
            </LinkButton>
          </div>
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dd className="font-serif text-2xl text-white">{value}</dd>
      <dt className="mt-1 text-[11px] uppercase tracking-[0.25em] text-white/50">
        {label}
      </dt>
    </div>
  );
}

function HowStep({
  n,
  icon,
  title,
  body,
}: {
  n: string;
  icon: React.ReactNode;
  title: string;
  body: string;
}) {
  return (
    <li className="flex flex-col gap-3 border border-line bg-white p-6">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
          Step {n}
        </span>
        <span className="text-ink-muted">{icon}</span>
      </div>
      <h3 className="font-serif text-lg text-ink">{title}</h3>
      <p className="text-sm text-ink-muted">{body}</p>
    </li>
  );
}

function Bullet({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <li className="border border-line bg-white p-5">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 text-sm text-ink-muted">{children}</p>
    </li>
  );
}
