"use client";

import { useMemo, useState } from "react";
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
      {/* Hero */}
      <section className="border-b border-line bg-black text-white">
        <div className="mx-auto flex max-w-[1340px] flex-col gap-4 px-6 py-12 lg:px-10 lg:py-16">
          <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-white/60">
            AI Personal Stylist
          </p>
          <h1
            style={{ fontFamily: "var(--font-raleway)" }}
            className="text-[clamp(1.9rem,4vw,3.25rem)] leading-[1.08]"
          >
            Three complete looks,
            <br />
            built for one occasion.
          </h1>
          <p className="max-w-xl text-sm text-white/70">
            Tell us the function, budget and style. We pull from the live
            catalogue, mix rent with buy where it makes sense, and tell you
            why — piece by piece.
          </p>
        </div>
      </section>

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
      className="grid gap-10 lg:grid-cols-[1fr_320px] lg:gap-16"
    >
      <div className="flex flex-col gap-10">
        <Section label="01" title="Occasion">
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

        <Section label="02" title="Who's it for">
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

          <div className="mt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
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

        <Section label="03" title="Budget">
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

        <Section label="04" title="Colour">
          <div className="flex flex-wrap gap-2">
            {COLOUR_CHIPS.map((c) => {
              const active =
                (intake.colour ?? "any") === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => update("colour", c.value === "any" ? null : c.value)}
                  className={`flex items-center gap-2 border px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.15em] transition-colors ${
                    active
                      ? "border-ink bg-ink text-white"
                      : "border-line text-ink-muted hover:border-ink hover:text-ink"
                  }`}
                >
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-line"
                    style={{ backgroundColor: c.hex }}
                    aria-hidden
                  />
                  {c.label}
                </button>
              );
            })}
          </div>
        </Section>

        <Section label="05" title="Style">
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

        <Section label="06" title="Size">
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

        <div className="flex items-center justify-end gap-3 border-t border-line pt-6">
          <button
            type="submit"
            className="inline-flex items-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#2a2a2a]"
          >
            <TbSparkles size={16} /> Style me
          </button>
        </div>
      </div>

      {/* Sticky summary */}
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <div className="border border-line bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
            Your brief
          </p>
          <dl className="mt-4 space-y-3 text-sm">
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
            <p className="font-serif text-xl text-ink">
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
      <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-brand-dark">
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
  children,
}: {
  label: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline gap-4">
        <span className="font-serif text-xl text-ink-subtle">{label}</span>
        <h2 className="font-serif text-xl text-ink">{title}</h2>
        <span className="h-px flex-1 bg-line" aria-hidden />
      </div>
      {children}
    </div>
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
      className={`border px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
        active
          ? "border-ink bg-ink text-white"
          : "border-line text-ink-muted hover:border-ink hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-line px-2.5 py-0.5 text-[11px] font-medium text-ink-muted">
      {children}
    </span>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-[11px] uppercase tracking-[0.2em] text-ink-muted">
        {label}
      </dt>
      <dd className="text-sm font-semibold text-ink">{value}</dd>
    </div>
  );
}

function toTitle(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}
