"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  TbSparkles,
  TbArrowLeft,
  TbRefresh,
  TbShoppingBag,
  TbHanger,
  TbCheck,
  TbEdit,
  TbMessageCircle,
  TbCalendarEvent,
  TbUsers,
  TbWallet,
  TbPalette,
  TbWand,
  TbRuler,
} from "react-icons/tb";
import {
  generateLooks,
  BUDGET_PRESETS,
  COLOUR_CHIPS,
  OCCASION_LABEL,
  ROLE_LABEL,
  STYLE_LABEL,
  REFINE_PROMPTS,
  type Occasion,
  type FunctionRole,
  type Gender,
  type StylePref,
  type StylistIntake,
  type StylistItem,
  type StylistLook,
} from "@/lib/stylist/engine";
import { formatINR } from "@/lib/utils";
import { useCart } from "@/lib/cart/CartContext";

const OCCASIONS: Occasion[] = [
  "mehendi",
  "sangeet",
  "reception",
  "cocktail",
  "wedding",
  "engagement",
  "daywear",
];

const ROLES: FunctionRole[] = [
  "bride",
  "groom",
  "bridesmaid",
  "groomsman",
  "guest",
  "self",
];

const STYLES: StylePref[] = [
  "traditional",
  "modern",
  "fusion",
  "bold",
  "minimal",
];

const WOMEN_SIZES = ["XS", "S", "M", "L", "XL", "Free"];
const MEN_SIZES = ["36", "38", "40", "42", "44"];

const INITIAL: StylistIntake = {
  occasion: "sangeet",
  role: "self",
  gender: "either",
  budget: 40000,
  colour: null,
  style: "modern",
  size: null,
};

// Imagery for visual chips — pulled from the editorial / rental photography
// already shipped with the site. Keeps the stylist feeling like a fashion
// surface, not a form.
const OCCASION_IMAGE: Record<Occasion, string> = {
  mehendi: "/images/rental/Mehendi.png",
  sangeet: "/images/rental/sangeet.png",
  reception: "/images/rental/reception.png",
  cocktail: "/images/rental/cocktail.png",
  wedding: "/images/category/bridal.png",
  engagement: "/images/rental/festive.png",
  daywear: "/images/category/co-ord.png",
};

const ROLE_IMAGE: Record<FunctionRole, string> = {
  bride: "/images/category/bridal.png",
  groom: "/images/category/groomswear.png",
  bridesmaid: "/images/rental/wedding-guest.png",
  groomsman: "/images/category/sherwanis.png",
  guest: "/images/rental/wedding-guest.png",
  self: "/images/category/co-ord.png",
};

type Stage = "intake" | "results";

export function StylistClient() {
  const [intake, setIntake] = useState<StylistIntake>(INITIAL);
  const [stage, setStage] = useState<Stage>("intake");

  const looks = useMemo(
    () => (stage === "results" ? generateLooks(intake) : []),
    [stage, intake],
  );

  const update = <K extends keyof StylistIntake>(key: K, value: StylistIntake[K]) =>
    setIntake((prev) => ({ ...prev, [key]: value }));

  const genderForRole =
    intake.gender !== "either"
      ? intake.gender
      : intake.role === "bride" || intake.role === "bridesmaid"
        ? "women"
        : intake.role === "groom" || intake.role === "groomsman"
          ? "men"
          : "either";
  const sizeChoices =
    genderForRole === "men" ? MEN_SIZES : WOMEN_SIZES;

  return (
    <div className="bg-bg">
      <StylistHero />

      <div className="mx-auto max-w-[1340px] px-6 py-12 lg:px-10 lg:py-16">
        {stage === "intake" ? (
          <IntakeForm
            intake={intake}
            update={update}
            sizeChoices={sizeChoices}
            onSubmit={() => setStage("results")}
          />
        ) : (
          <ResultsView
            intake={intake}
            looks={looks}
            onEditIntake={() => setStage("intake")}
            onRefine={(next) => setIntake(next)}
          />
        )}
      </div>
    </div>
  );
}

/* ─────────── Stylist hero ─────────── */

// Image pools cycled by the hero's three look cards. One per position.
const LOOK_01_IMAGES = [
  "/images/category/sherwanis.png",
  "/images/category/groomswear.png",
  "/images/category/kurtas-sets.png",
];
const LOOK_02_IMAGES = [
  "/images/lehengas/l2.png",
  "/images/lehengas/l3.png",
  "/images/lehengas/l4.png",
  "/images/lehengas/l6.png",
];
const LOOK_03_IMAGES = [
  "/images/category/co-ord.png",
  "/images/category/dresses.png",
  "/images/category/sarees.png",
];

const HEADLINE_LINES = [
  "Three complete",
  "looks, built for",
  "one occasion.",
];

function StylistHero() {
  // One shared ticker drives all three card rotations so they feel
  // choreographed, not random. 3.5s per image, each card offset so they
  // don't swap at the exact same instant.
  const [tick, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 3500);
    return () => clearInterval(id);
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-line bg-[#faf6f1]">
      {/* Soft blush gradient wash */}
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,#f5ecec_0%,transparent_55%)]"
      />
      <div
        aria-hidden
        className="absolute left-0 top-0 h-full w-px bg-gradient-to-b from-transparent via-line to-transparent lg:left-[48%]"
      />

      <div className="relative mx-auto grid max-w-[1340px] gap-10 px-6 py-8 lg:grid-cols-[1fr_1.25fr] lg:gap-10 lg:px-10 lg:py-10">
        {/* Copy */}
        <div className="flex flex-col justify-center gap-5">
          <ShimmerPill>
            <TbSparkles size={12} />
            AI Personal Stylist
          </ShimmerPill>

          <TypingHeadline lines={HEADLINE_LINES} />

          <p className="max-w-xl text-sm text-ink-muted sm:text-base">
            Tell us the function, budget and style. We pull from the live
            catalogue, mix rent with buy where it makes sense, and tell you
            why — piece by piece.
          </p>
          <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
              Mix rent &amp; buy
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
              Live availability
            </span>
            <span className="inline-flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
              Reasons per piece
            </span>
          </div>
        </div>

        {/* Three-look animated collage — generous flex gaps so the tilted
            corners of neighbour cards don't visually touch. */}
        <div
          className="hidden h-[480px] items-center justify-center gap-5 lg:flex"
          aria-hidden
        >
          <HeroCard
            position="left"
            images={LOOK_01_IMAGES}
            tick={tick}
            offset={0}
            label="Look 01"
            labelTone="light"
            revealDelayMs={0}
            posClass="h-[340px] w-[190px] translate-y-4"
          />
          <HeroCard
            position="mid"
            images={LOOK_02_IMAGES}
            tick={tick}
            offset={0}
            label="Look 02"
            labelTone="dark"
            revealDelayMs={160}
            posClass="h-[420px] w-[220px] -translate-y-4"
            elevated
          />
          <HeroCard
            position="right"
            images={LOOK_03_IMAGES}
            tick={tick}
            offset={0}
            label="Look 03"
            labelTone="light"
            revealDelayMs={320}
            posClass="h-[340px] w-[190px] translate-y-6"
          />
        </div>
      </div>
    </section>
  );
}

function ShimmerPill({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative inline-flex w-fit items-center gap-2 overflow-hidden bg-ink px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-white">
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
      {/* Shimmer sweep */}
      <span
        aria-hidden
        className="animate-pill-shimmer absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />
    </div>
  );
}

type TypingPhase = "type" | "hold" | "erase" | "pause";

const TYPE_DURATIONS: Record<TypingPhase, number> = {
  type: 55, // ms per character while typing
  hold: 2800, // ms to hold the fully-typed line
  erase: 28, // ms per character while deleting
  pause: 500, // ms blank before retyping
};

function TypingHeadline({ lines }: { lines: string[] }) {
  // Looping typewriter driven by a small state machine. We keep every
  // character in the DOM and toggle visibility so the h1 reserves its final
  // height — the surrounding hero never reflows while typing or erasing.
  const totalChars = lines.reduce((n, l) => n + l.length, 0);
  const [count, setCount] = useState(0);
  const [phase, setPhase] = useState<TypingPhase>("type");

  useEffect(() => {
    const id = setTimeout(() => {
      if (phase === "type") {
        if (count < totalChars) setCount((c) => c + 1);
        else setPhase("hold");
      } else if (phase === "hold") {
        setPhase("erase");
      } else if (phase === "erase") {
        if (count > 0) setCount((c) => c - 1);
        else setPhase("pause");
      } else {
        setPhase("type");
      }
    }, TYPE_DURATIONS[phase]);
    return () => clearTimeout(id);
  }, [count, phase, totalChars]);

  let charIndex = 0;
  return (
    <h1
      style={{ fontFamily: "var(--font-italiana)" }}
      className="text-[clamp(2.4rem,5vw,4.2rem)] leading-[1.02] tracking-[-0.01em] text-ink"
    >
      {lines.map((line, lineIdx) => (
        <span key={lineIdx} className="block">
          {Array.from(line).map((ch) => {
            const myIdx = charIndex;
            charIndex += 1;
            return (
              <span
                key={`${lineIdx}-${myIdx}`}
                style={{ visibility: myIdx < count ? "visible" : "hidden" }}
              >
                {ch === " " ? " " : ch}
              </span>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

function HeroCard({
  images,
  tick,
  offset,
  label,
  labelTone,
  revealDelayMs,
  posClass,
  position,
  elevated,
}: {
  images: string[];
  tick: number;
  offset: number;
  label: string;
  labelTone: "light" | "dark";
  revealDelayMs: number;
  posClass: string;
  position: "left" | "mid" | "right";
  elevated?: boolean;
}) {
  // Cards sit upright in a clean row. Visual rhythm comes from the
  // per-card vertical offset (lower outer cards, raised middle) carried on
  // the outer wrapper's posClass.
  const tiltClass = "";
  const shadow = elevated
    ? "shadow-[0_28px_60px_-18px_rgba(23,20,15,0.4)]"
    : "shadow-[0_18px_40px_-20px_rgba(23,20,15,0.3)]";
  const activeIdx = (tick + offset) % images.length;

  return (
    // Outer wrapper carries only sizing + per-card vertical offset. In the
    // flex row, each card sits in its own slot — no absolute positioning,
    // so neighbours can never overlap.
    <div className={`shrink-0 ${posClass}`}>
      {/* Reveal animation on its own wrapper to avoid stacking two
          infinite+entrance animations on the same `transform`. */}
      <div
        className="animate-card-reveal h-full w-full"
        style={{ animationDelay: `${revealDelayMs}ms` }}
      >
        {/* Card frame — the float/sway rotation is applied here, so the
            frame AND the image rotate together as a single unit instead of
            the image spinning inside a static frame. */}
        <div
          className={`${tiltClass} relative h-full w-full overflow-hidden border border-line bg-surface ${shadow}`}
        >
          {images.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              sizes="250px"
              className={`object-cover transition-opacity duration-[900ms] ease-in-out ${
                i === activeIdx ? "opacity-100" : "opacity-0"
              }`}
              priority={i === 0}
            />
          ))}
          <span
            className={`absolute left-3 top-3 z-10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.2em] ${
              labelTone === "dark"
                ? "bg-ink text-white"
                : "bg-white/90 text-ink"
            }`}
          >
            {label}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─────────── Intake wizard (single-page, grouped) ─────────── */

function IntakeForm({
  intake,
  update,
  sizeChoices,
  onSubmit,
}: {
  intake: StylistIntake;
  update: <K extends keyof StylistIntake>(key: K, value: StylistIntake[K]) => void;
  sizeChoices: string[];
  onSubmit: () => void;
}) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit();
      }}
      className="grid gap-8 lg:grid-cols-[1fr_340px] lg:gap-10"
    >
      <div className="flex flex-col gap-8">
        <Section
          label="01"
          title="Occasion"
          Icon={TbCalendarEvent}
          hint="Not here? Add it as a note in step 07."
        >
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((o) => (
              <Chip
                key={o}
                active={intake.occasion === o}
                onClick={() => update("occasion", o)}
              >
                {OCCASION_LABEL[o]}
              </Chip>
            ))}
          </div>
        </Section>

        <Section
          label="02"
          title="Who's it for"
          Icon={TbUsers}
          hint="Not here? Add it as a note in step 07."
        >
          <div className="flex flex-wrap gap-2">
            {ROLES.map((r) => (
              <Chip
                key={r}
                active={intake.role === r}
                onClick={() => update("role", r)}
              >
                {ROLE_LABEL[r]}
              </Chip>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-line pt-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              Or pick a section
            </p>
            <div className="flex gap-2">
              {(["women", "men", "either"] as Gender[]).map((g) => (
                <Chip
                  key={g}
                  active={intake.gender === g}
                  onClick={() => update("gender", g)}
                >
                  {g === "either" ? "No preference" : g}
                </Chip>
              ))}
            </div>
          </div>
        </Section>

        <Section
          label="03"
          title="Budget"
          Icon={TbWallet}
          hint="We'll stay under this total across the full look."
        >
          <div className="flex flex-wrap gap-2">
            {BUDGET_PRESETS.map((b) => (
              <Chip
                key={b.value}
                active={intake.budget === b.value}
                onClick={() => update("budget", b.value)}
              >
                {b.label}
              </Chip>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs text-ink-muted">
            <span>Or set your own:</span>
            <input
              type="number"
              min={5000}
              step={5000}
              value={intake.budget}
              onChange={(e) =>
                update("budget", Math.max(5000, parseInt(e.target.value) || 5000))
              }
              className="h-9 w-32 border border-line bg-white px-2 text-sm text-ink outline-none focus:border-ink"
            />
            <span>₹ total for the look</span>
          </div>
        </Section>

        <Section
          label="04"
          title="Colour"
          Icon={TbPalette}
          hint="Need a specific shade? Add it as a note in step 07."
        >
          <div className="flex flex-wrap gap-2">
            {COLOUR_CHIPS.map((c) => {
              const active = (intake.colour ?? "any") === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() =>
                    update("colour", c.value === "any" ? null : c.value)
                  }
                  className={`inline-flex items-center gap-2 border px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] transition-all duration-200 ${
                    active
                      ? "border-ink bg-ink text-white shadow-[0_6px_14px_-8px_rgba(23,20,15,0.5)]"
                      : "border-line bg-white text-ink-muted hover:-translate-y-0.5 hover:border-ink hover:text-ink"
                  }`}
                >
                  <span
                    className="h-4 w-4 rounded-full border border-white/50 shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                    style={{ backgroundColor: c.hex }}
                    aria-hidden
                  />
                  {c.label}
                </button>
              );
            })}
          </div>
        </Section>

        <Section
          label="05"
          title="Style"
          Icon={TbWand}
          hint="Shapes the silhouette and embellishment choice."
        >
          <div className="flex flex-wrap gap-2">
            {STYLES.map((s) => (
              <Chip
                key={s}
                active={intake.style === s}
                onClick={() => update("style", s)}
              >
                {STYLE_LABEL[s]}
              </Chip>
            ))}
          </div>
        </Section>

        <Section
          label="06"
          title="Size"
          Icon={TbRuler}
          hint="Optional — we'll ask again in the bag if skipped."
        >
          <div className="flex flex-wrap gap-2">
            <Chip
              active={intake.size === null}
              onClick={() => update("size", null)}
            >
              Any
            </Chip>
            {sizeChoices.map((s) => (
              <Chip
                key={s}
                active={intake.size === s}
                onClick={() => update("size", s)}
              >
                {s}
              </Chip>
            ))}
          </div>
        </Section>

        {/* Free-text escape hatch — the chip lists can't cover every
            occasion, role, or colour. This note travels with the brief and
            is surfaced to the Ask AI handoff for anything specific. */}
        <Section
          label="07"
          title="Anything specific?"
          Icon={TbMessageCircle}
          hint="Not in the chips above? Add it here."
        >
          <label className="block">
            <textarea
              value={intake.notes ?? ""}
              onChange={(e) => update("notes", e.target.value)}
              rows={3}
              placeholder="e.g. South Indian wedding, pastel mint palette, need to arrive by 20 Dec, prefer traditional with a modern neckline…"
              className="w-full border border-line bg-white px-3 py-2.5 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
            />
          </label>
          <p className="mt-2 text-[11px] text-ink-muted">
            The looks we show follow the chips above. Anything you add here
            travels with your brief and reaches the Ask AI stylist for
            follow-ups.
          </p>
        </Section>

        <div className="flex items-center justify-end gap-3 border-t border-line pt-6">
          <button
            type="submit"
            className="group inline-flex items-center gap-2 bg-ink px-7 py-3.5 text-[12px] font-bold uppercase tracking-[0.22em] text-white shadow-[0_14px_30px_-14px_rgba(23,20,15,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-ink hover:shadow-[0_18px_34px_-14px_rgba(0,0,0,0.5)]"
          >
            <TbSparkles size={16} className="transition-transform group-hover:rotate-12" />
            Style me
          </button>
        </div>
      </div>

      {/* Sticky brief — progress + summary card */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative overflow-hidden rounded-[18px] border border-line bg-white p-6 shadow-[0_18px_50px_-24px_rgba(23,20,15,0.22)]">
          {/* Gradient accent band at the top */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-ink via-ink-muted to-ink"
          />

          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink">
              <TbSparkles size={14} />
              Your brief
            </div>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              {filledCount(intake)}/6 set
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-brand-tint">
            <div
              className="h-full rounded-full bg-gradient-to-r from-ink via-ink-muted to-ink transition-[width] duration-500"
              style={{ width: `${(filledCount(intake) / 6) * 100}%` }}
              aria-hidden
            />
          </div>

          <p
            style={{ fontFamily: "var(--font-raleway)" }}
            className="mt-4 text-base font-bold leading-snug text-ink"
          >
            Three looks, tailored to this snapshot.
          </p>

          <dl className="mt-5 space-y-3 border-t border-line pt-4 text-sm">
            <SummaryRow label="Occasion" value={OCCASION_LABEL[intake.occasion]} />
            <SummaryRow label="Role" value={ROLE_LABEL[intake.role]} />
            <SummaryRow label="Budget" value={`Up to ${formatINR(intake.budget)}`} />
            <SummaryRow
              label="Colour"
              value={intake.colour ? toTitle(intake.colour) : "Any"}
            />
            <SummaryRow label="Style" value={STYLE_LABEL[intake.style]} />
            <SummaryRow label="Size" value={intake.size ?? "Any"} />
          </dl>

          {intake.notes?.trim() && (
            <div className="mt-4 border-t border-line pt-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
                Your note
              </p>
              <p className="mt-1 whitespace-pre-line text-sm italic text-ink">
                &ldquo;{intake.notes.trim()}&rdquo;
              </p>
            </div>
          )}

          <button
            type="submit"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 bg-ink px-4 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white shadow-[0_10px_24px_-14px_rgba(23,20,15,0.5)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-ink"
          >
            <TbSparkles size={13} />
            Style me
          </button>
        </div>
      </aside>
    </form>
  );
}

/* ─────────── Results view ─────────── */

function ResultsView({
  intake,
  looks,
  onEditIntake,
  onRefine,
}: {
  intake: StylistIntake;
  looks: StylistLook[];
  onEditIntake: () => void;
  onRefine: (next: StylistIntake) => void;
}) {
  return (
    <div className="flex flex-col gap-10">
      {/* Brief recap + edit */}
      <div className="flex flex-wrap items-center justify-between gap-4 border border-line bg-white p-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink">
            Your brief:
          </span>
          <Pill>{OCCASION_LABEL[intake.occasion]}</Pill>
          <Pill>{ROLE_LABEL[intake.role]}</Pill>
          <Pill>Up to {formatINR(intake.budget)}</Pill>
          {intake.colour && <Pill>{toTitle(intake.colour)}</Pill>}
          <Pill>{STYLE_LABEL[intake.style]}</Pill>
          {intake.size && <Pill>Size {intake.size}</Pill>}
        </div>
        <button
          type="button"
          onClick={onEditIntake}
          className="inline-flex items-center gap-2 border border-line-strong px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-surface"
        >
          <TbEdit size={14} /> Edit brief
        </button>
      </div>

      {looks.length === 0 ? (
        <div className="border border-line bg-white p-10 text-center">
          <p className="font-serif text-xl text-ink">
            No matching pieces in stock for that brief.
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            Try widening the colour or style, or raising the budget.
          </p>
          <button
            type="button"
            onClick={onEditIntake}
            className="mt-6 inline-flex items-center gap-2 border border-ink-muted px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink hover:bg-ink hover:text-white"
          >
            <TbArrowLeft size={14} /> Refine brief
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {looks.map((look) => (
            <LookCard key={look.id} look={look} />
          ))}
        </div>
      )}

      {/* Refine chat (mock A06 handoff) */}
      <RefineChat intake={intake} onRefine={onRefine} />
    </div>
  );
}

function LookCard({ look }: { look: StylistLook }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const addWholeLook = () => {
    look.items.forEach((it) => {
      addItem({
        productId: it.product.id,
        size: it.size ?? it.product.variants[0]?.size ?? "Free",
        quantity: 1,
        mode: it.mode,
        rentalDuration: it.mode === "rent" ? 5 : undefined,
        rentalStartISO:
          it.mode === "rent" ? new Date().toISOString() : undefined,
        source: "stylist",
      });
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 2200);
  };

  return (
    <article className="border border-line bg-white">
      <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line p-5 sm:p-6">
        <div>
          <h2 className="font-serif text-xl text-ink sm:text-2xl">
            {look.title}
          </h2>
          <p className="mt-1 max-w-xl text-sm text-ink-muted">{look.story}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              Look total
            </p>
            <p
              className="text-xl font-bold text-ink"
              style={{ fontFamily: "var(--font-philosopher)" }}
            >
              {formatINR(look.totalPrice)}
            </p>
          </div>
          <button
            type="button"
            onClick={addWholeLook}
            className="inline-flex items-center gap-2 bg-ink px-4 py-3 text-[11px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a]"
          >
            {added ? (
              <>
                <TbCheck size={14} /> Added
              </>
            ) : (
              <>
                <TbShoppingBag size={14} /> Add look to bag
              </>
            )}
          </button>
        </div>
      </header>

      <ul className="grid gap-5 p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3">
        {look.items.map((item) => (
          <StylistItemCard key={item.product.id} item={item} />
        ))}
      </ul>
    </article>
  );
}

function StylistItemCard({ item }: { item: StylistItem }) {
  const p = item.product;

  return (
    <li className="flex flex-col">
      <Link
        href={`/p/${p.slug}`}
        className="relative block aspect-[3/4] overflow-hidden bg-surface"
      >
        <Image
          src={p.images[0]}
          alt={p.name}
          fill
          sizes="(min-width: 1024px) 280px, 45vw"
          className="object-cover transition-transform duration-500 hover:scale-105"
        />
        <span className="absolute left-3 top-3 inline-flex items-center gap-1 bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.15em] text-ink">
          {item.mode === "rent" ? (
            <>
              <TbHanger size={12} /> Rented
            </>
          ) : (
            <>
              <TbShoppingBag size={12} /> Bought
            </>
          )}
        </span>
      </Link>
      <div className="mt-3 flex flex-col gap-1.5">
        {p.brand && (
          <p className="text-[11px] font-semibold text-ink">{p.brand}</p>
        )}
        <h3 className="text-sm text-ink">{p.name}</h3>
        <p className="text-sm font-semibold text-ink">
          {item.mode === "rent" ? "Rent · " : ""}
          {formatINR(item.price)}
        </p>
        {item.size && (
          <p className="text-[11px] uppercase tracking-[0.2em] text-ink-subtle">
            Size {item.size}
          </p>
        )}
        <p className="mt-1 text-xs italic text-ink-muted">
          &ldquo;{item.reason}&rdquo;
        </p>
      </div>
    </li>
  );
}

/* ─────────── Refine chat ─────────── */

function RefineChat({
  intake,
  onRefine,
}: {
  intake: StylistIntake;
  onRefine: (next: StylistIntake) => void;
}) {
  return (
    <section className="border border-line bg-white p-5 sm:p-6">
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-ink">
        <TbMessageCircle size={14} />
        Refine the brief
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        Tap a prompt and I&apos;ll regenerate three fresh looks against the
        updated brief.
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {REFINE_PROMPTS.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onRefine(r.apply(intake))}
            className="inline-flex items-center gap-2 border border-line bg-white px-4 py-2 text-xs text-ink-muted transition-colors hover:border-ink hover:text-ink"
          >
            <TbRefresh size={12} /> {r.label}
          </button>
        ))}
      </div>
      <p className="mt-5 border-t border-line pt-4 text-xs text-ink-subtle">
        For anything more specific — a particular city, a date your pieces
        need to arrive by — tap the <span className="font-semibold">Ask AI</span> bubble
        in the corner. Same stylist, free-form.
      </p>
    </section>
  );
}

/* ─────────── Atoms ─────────── */

function Section({
  label,
  title,
  Icon,
  hint,
  children,
}: {
  label: string;
  title: string;
  Icon: React.ElementType;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border-b border-line pb-8">
      <header className="mb-5 flex items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-ink text-white">
            <Icon size={16} />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.25em] text-ink">
              Step {label}
            </p>
            <h2
              style={{ fontFamily: "var(--font-raleway)" }}
              className="text-lg font-bold tracking-tight text-ink sm:text-xl"
            >
              {title}
            </h2>
          </div>
        </div>
        {hint && (
          <p className="hidden max-w-[260px] text-right text-[11px] text-ink-muted sm:block">
            {hint}
          </p>
        )}
      </header>
      {children}
    </section>
  );
}

// Visual image chip — large, photographic. Used for Occasion + Role where
// imagery communicates faster than text.
function VisualChip({
  active,
  image,
  label,
  onClick,
}: {
  active: boolean;
  image: string;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`group relative flex flex-col overflow-hidden border transition-all duration-200 ${
        active
          ? "border-ink shadow-[0_10px_24px_-14px_rgba(23,20,15,0.5)]"
          : "border-line hover:-translate-y-0.5 hover:border-ink"
      }`}
    >
      <span className="relative block aspect-[3/4] w-full overflow-hidden bg-surface">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 150px, 30vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        {active && (
          <span className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/15 to-transparent" />
        )}
        {active && (
          <span className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white shadow-[0_4px_8px_-2px_rgba(0,0,0,0.3)]">
            <TbCheck size={13} />
          </span>
        )}
      </span>
      <span
        className={`py-2 text-center text-[11px] font-bold uppercase tracking-[0.18em] transition-colors ${
          active ? "bg-ink text-white" : "bg-white text-ink"
        }`}
      >
        {label}
      </span>
    </button>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-all duration-200 ${
        active
          ? "border-ink bg-ink text-white shadow-[0_6px_14px_-8px_rgba(23,20,15,0.5)]"
          : "border-line bg-white text-ink-muted hover:-translate-y-0.5 hover:border-ink hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="border border-line px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
      {children}
    </span>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
        {label}
      </dt>
      <dd className="text-right text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}

function toTitle(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

// Count how many of the 6 intake fields have been set to a non-default
// value. Powers the "n/6 set" progress indicator in the sticky brief.
function filledCount(intake: StylistIntake): number {
  let n = 0;
  if (intake.occasion !== INITIAL.occasion) n += 1;
  if (intake.role !== INITIAL.role || intake.gender !== INITIAL.gender) n += 1;
  if (intake.budget !== INITIAL.budget) n += 1;
  if (intake.colour !== INITIAL.colour) n += 1;
  if (intake.style !== INITIAL.style) n += 1;
  if (intake.size !== INITIAL.size) n += 1;
  return n;
}
