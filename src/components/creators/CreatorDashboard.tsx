"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  TbCopy,
  TbCheck,
  TbDownload,
  TbExternalLink,
  TbArrowUpRight,
} from "react-icons/tb";
import type { Creator, Order, Product } from "@/lib/types";
import { formatINR, formatDate } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { loadApplications } from "@/lib/creators/applications";
import { products as allProducts } from "@/lib/mock-data";
import {
  CURATION_EVENT,
  effectiveCuratedIds,
  resetCurated,
  toggleCurated,
  moveCurated,
  saveCuratedIds,
} from "@/lib/creators/curation";
import { TbChevronUp, TbChevronDown, TbTrash, TbRotate2 } from "react-icons/tb";
import {
  buildOrderCsv,
  commissionFor,
  computeMetrics,
  computePayouts,
  isDemoOrder,
  loadCreatorOrders,
  orderIsEarning,
  type DashboardMetrics,
  type PayoutRow,
} from "@/lib/creators/dashboard";

type Tab = "overview" | "orders" | "payouts" | "links" | "edit";
type Window = 7 | 30 | 90;

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Orders & Rentals" },
  { id: "payouts", label: "Payouts" },
  { id: "links", label: "Links & Codes" },
  { id: "edit", label: "My Edit" },
];

export function CreatorDashboard({ creator: creatorProp }: { creator: Creator }) {
  const { user } = useAuth();
  const [applicantName, setApplicantName] = useState<string | null>(null);
  const [applicantInstagram, setApplicantInstagram] = useState<string | null>(null);

  // Override the mock creator identity (name, handle, discount code) with the
  // submitted creator-application values so the dashboard reflects the real
  // signed-up user. Falls back to the signed-in auth name (handle + code
  // derived from it), then the mock. Stats / orders / commission still come
  // from the mock until the API lands.
  const creator = useMemo<Creator>(() => {
    const identityName = applicantName ?? user?.name ?? null;

    const name = identityName ?? creatorProp.name;

    const handleSource = applicantInstagram ?? identityName;
    const handle = handleSource
      ? handleSource
          .replace(/^@/, "")
          .trim()
          .toLowerCase()
          .replace(/\s+/g, ".")
          .replace(/[^a-z0-9.]/g, "") || creatorProp.handle
      : creatorProp.handle;

    const firstName = identityName?.trim().split(/\s+/)[0] ?? "";
    const code = firstName
      ? firstName.toUpperCase().replace(/[^A-Z0-9]/g, "").concat("10") ||
        creatorProp.code
      : creatorProp.code;

    return { ...creatorProp, name, handle, code };
  }, [creatorProp, user?.name, applicantName, applicantInstagram]);

  const [tab, setTab] = useState<Tab>("overview");
  const [windowDays, setWindowDays] = useState<Window>(30);
  const [origin, setOrigin] = useState("deepsbergs.in");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setOrigin(window.location.host || "deepsbergs.in");
    }
    // addApplication() prepends, so [0] is the most recent submission.
    const apps = loadApplications();
    const latest = apps[0];
    if (latest) {
      setApplicantName(latest.name);
      setApplicantInstagram(latest.instagram);
    }
    setHydrated(true);
  }, []);

  const metrics = useMemo(
    () => (hydrated ? computeMetrics(creator, windowDays) : null),
    [creator, windowDays, hydrated],
  );
  const orders = useMemo(
    () => (hydrated ? loadCreatorOrders(creator) : []),
    [creator, hydrated],
  );
  const payouts = useMemo(
    () => (hydrated ? computePayouts(creator) : []),
    [creator, hydrated],
  );

  const affiliateLink = `https://${origin}/?ref=${creator.handle}`;

  const downloadCsv = () => {
    const csv = buildOrderCsv(creator);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `dbf-${creator.handle}-orders.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-bg text-ink">
      {/* Header */}
      <section className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-[1340px] flex-col gap-6 px-6 py-8 lg:flex-row lg:items-end lg:justify-between lg:px-10">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 overflow-hidden rounded-full ring-2 ring-line">
              <Image
                src={creator.avatar}
                alt={creator.name}
                fill
                sizes="64px"
                className="object-cover"
              />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-muted">
                Creator Dashboard
              </p>
              <h1 className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
                Hey {creator.name.split(" ")[0]} 👋
              </h1>
              <p className="mt-1 text-sm text-ink-muted">
                @{creator.handle} · {creator.commissionRate}% commission
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/creators/${creator.handle}`}
              className="inline-flex h-10 items-center gap-2 border border-line-strong px-4 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-surface"
            >
              <TbExternalLink size={14} /> View storefront
            </Link>
            <button
              type="button"
              onClick={downloadCsv}
              className="inline-flex h-10 items-center gap-2 bg-ink px-4 text-xs font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#2a2a2a]"
            >
              <TbDownload size={14} /> Download CSV
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="mx-auto max-w-[1340px] overflow-x-auto border-t border-line px-6 lg:px-10">
          <nav className="flex gap-1">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`relative px-4 py-3 text-xs font-semibold uppercase tracking-[0.2em] transition-colors ${
                    active
                      ? "text-ink"
                      : "text-ink-muted hover:text-ink"
                  }`}
                >
                  {t.label}
                  {active && (
                    <span className="absolute inset-x-3 bottom-0 h-0.5 bg-ink" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto max-w-[1340px] px-6 py-10 lg:px-10 lg:py-12">
        {!hydrated || !metrics ? (
          <DashboardSkeleton />
        ) : tab === "overview" ? (
          <OverviewTab
            creator={creator}
            metrics={metrics}
            windowDays={windowDays}
            onWindow={setWindowDays}
            orders={orders.slice(0, 5)}
          />
        ) : tab === "orders" ? (
          <OrdersTab creator={creator} orders={orders} />
        ) : tab === "payouts" ? (
          <PayoutsTab payouts={payouts} />
        ) : tab === "links" ? (
          <LinksTab creator={creator} origin={origin} />
        ) : (
          <EditTab creator={creator} origin={origin} />
        )}
      </section>
    </div>
  );
}

/* ─────────────── Overview ─────────────── */

function OverviewTab({
  creator,
  metrics,
  windowDays,
  onWindow,
  orders,
}: {
  creator: Creator;
  metrics: DashboardMetrics;
  windowDays: Window;
  onWindow: (n: Window) => void;
  orders: Order[];
}) {
  return (
    <div className="flex flex-col gap-10">
      <div className="flex items-center justify-between gap-4">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
          Showing the last {metrics.windowDays} days
        </p>
        <WindowPicker value={windowDays} onChange={onWindow} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Kpi
          label="Link clicks"
          value={metrics.clicks.toLocaleString("en-IN")}
          sub={`${metrics.conversionRate}% converted`}
        />
        <Kpi
          label="Orders"
          value={metrics.orderCount.toLocaleString("en-IN")}
          sub={`${metrics.rentalCount} rentals included`}
        />
        <Kpi
          label="Gross sales"
          value={formatINR(metrics.grossSales)}
          sub={`at ${creator.commissionRate}% commission`}
        />
        <Kpi
          label="Commission earned"
          value={formatINR(metrics.commissionEarned)}
          sub={
            metrics.commissionReversed > 0
              ? `−${formatINR(metrics.commissionReversed)} reversed`
              : "No reversals"
          }
          highlight
        />
      </div>

      <div>
        <header className="mb-4 flex items-end justify-between gap-3">
          <h2 className="font-serif text-xl text-ink">Latest activity</h2>
          <Link
            href="#"
            onClick={(e) => e.preventDefault()}
            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted hover:text-ink"
          >
            See all orders
          </Link>
        </header>
        <OrdersTable creator={creator} orders={orders} compact />
      </div>
    </div>
  );
}

function WindowPicker({
  value,
  onChange,
}: {
  value: Window;
  onChange: (n: Window) => void;
}) {
  const options: Window[] = [7, 30, 90];
  return (
    <div className="inline-flex border border-line bg-white">
      {options.map((n) => {
        const active = value === n;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] transition-colors ${
              active ? "bg-ink text-white" : "text-ink-muted hover:bg-surface"
            }`}
          >
            {n}d
          </button>
        );
      })}
    </div>
  );
}

function Kpi({
  label,
  value,
  sub,
  highlight,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div
      className={`border p-5 ${
        highlight ? "border-ink bg-ink text-white" : "border-line bg-white"
      }`}
    >
      <p
        className={`text-[11px] font-semibold uppercase tracking-[0.25em] ${
          highlight ? "text-white/60" : "text-ink-muted"
        }`}
      >
        {label}
      </p>
      <p
        className="mt-2 text-2xl font-bold"
        style={{ fontFamily: "var(--font-philosopher)" }}
      >
        {value}
      </p>
      {sub && (
        <p
          className={`mt-1 text-xs ${
            highlight ? "text-white/70" : "text-ink-muted"
          }`}
        >
          {sub}
        </p>
      )}
    </div>
  );
}

/* ─────────────── Orders tab ─────────────── */

function OrdersTab({
  creator,
  orders,
}: {
  creator: Creator;
  orders: Order[];
}) {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h2 className="font-serif text-xl text-ink">Attributed orders</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Every order placed from your link or with your code. Cancelled and
          returned orders show a reversed commission.
        </p>
      </header>
      <OrdersTable creator={creator} orders={orders} />
    </div>
  );
}

function OrdersTable({
  creator,
  orders,
  compact,
}: {
  creator: Creator;
  orders: Order[];
  compact?: boolean;
}) {
  if (orders.length === 0) {
    return (
      <div className="border border-line bg-white p-8 text-center text-sm text-ink-muted">
        No orders yet. Share your link to start earning.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto border border-line bg-white">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="bg-surface text-[11px] uppercase tracking-[0.2em] text-ink-muted">
          <tr>
            <Th>Order</Th>
            <Th>Date</Th>
            <Th>Type</Th>
            <Th>Status</Th>
            <Th className="text-right">Subtotal</Th>
            <Th className="text-right">Commission</Th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {orders.map((o) => {
            const isRent = o.lines.some((l) => l.kind === "rent");
            const earning = orderIsEarning(o);
            const c = commissionFor(o, creator.commissionRate);
            return (
              <tr key={o.id} className={compact ? "" : "hover:bg-surface/50"}>
                <Td>
                  <span className="font-mono text-xs text-ink">
                    {isDemoOrder(o) ? o.id.replace("DBF-DEMO-", "DBF") : o.id}
                  </span>
                  {isDemoOrder(o) && (
                    <span className="ml-2 inline-flex rounded bg-brand-tint px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.15em] text-brand-dark">
                      Demo
                    </span>
                  )}
                </Td>
                <Td className="whitespace-nowrap">{formatDate(o.placedAt)}</Td>
                <Td>
                  <span
                    className={`inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] ${
                      isRent
                        ? "border-brand/40 text-brand-dark"
                        : "border-line text-ink-muted"
                    }`}
                  >
                    {isRent ? "Rental" : "Purchase"}
                  </span>
                </Td>
                <Td>
                  <StatusPill status={o.status} />
                </Td>
                <Td className="text-right">{formatINR(o.subtotal)}</Td>
                <Td className="text-right">
                  {earning ? (
                    <span className="font-semibold text-ink">
                      {formatINR(c)}
                    </span>
                  ) : (
                    <span className="text-xs text-ink-muted line-through">
                      {formatINR(c)}
                    </span>
                  )}
                </Td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function StatusPill({ status }: { status: Order["status"] }) {
  const toneMap: Record<Order["status"], string> = {
    placed: "border-line text-ink-muted",
    confirmed: "border-line text-ink-muted",
    packed: "border-line text-ink-muted",
    shipped: "border-brand/40 text-brand-dark",
    delivered: "border-emerald-600/40 text-emerald-700",
    returned: "border-orange-500/40 text-orange-700",
    cancelled: "border-rose-600/40 text-rose-700",
  };
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] ${toneMap[status]}`}
    >
      {status}
    </span>
  );
}

/* ─────────────── Payouts tab ─────────────── */

function PayoutsTab({ payouts }: { payouts: PayoutRow[] }) {
  const paid = payouts
    .filter((p) => p.status === "paid")
    .reduce((s, p) => s + p.amount, 0);
  const scheduled = payouts
    .filter((p) => p.status !== "paid")
    .reduce((s, p) => s + p.amount, 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Kpi label="Lifetime paid" value={formatINR(paid)} sub="Across all cycles" />
        <Kpi
          label="Scheduled payout"
          value={formatINR(scheduled)}
          sub="Next cycle"
          highlight
        />
      </div>

      <div>
        <header>
          <h2 className="font-serif text-xl text-ink">Payout history</h2>
          <p className="mt-1 text-sm text-ink-muted">
            NEFT/UPI transfers happen outside the platform; references are
            stored here for reconciliation.
          </p>
        </header>

        {payouts.length === 0 ? (
          <div className="mt-4 border border-line bg-white p-8 text-center text-sm text-ink-muted">
            No payouts yet.
          </div>
        ) : (
          <div className="mt-4 overflow-x-auto border border-line bg-white">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-surface text-[11px] uppercase tracking-[0.2em] text-ink-muted">
                <tr>
                  <Th>Period</Th>
                  <Th>Orders</Th>
                  <Th>Status</Th>
                  <Th>Reference</Th>
                  <Th className="text-right">Amount</Th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {payouts.map((p) => (
                  <tr key={p.id}>
                    <Td className="whitespace-nowrap">{p.period}</Td>
                    <Td>{p.orders}</Td>
                    <Td>
                      <span
                        className={`inline-flex items-center rounded border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] ${
                          p.status === "paid"
                            ? "border-emerald-600/40 text-emerald-700"
                            : "border-brand/40 text-brand-dark"
                        }`}
                      >
                        {p.status}
                      </span>
                    </Td>
                    <Td className="font-mono text-xs text-ink-muted">
                      {p.reference ?? "—"}
                    </Td>
                    <Td className="text-right font-semibold text-ink">
                      {formatINR(p.amount)}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

/* ─────────────── Links & Codes tab ─────────────── */

function LinksTab({
  creator,
  origin,
}: {
  creator: Creator;
  origin: string;
}) {
  // Three link shapes per SOW B03:
  //   1. Storefront: .../creators/<handle>  — lands on the creator's curated
  //      edit; attribution is the creator's handle.
  //   2. Homepage affiliate: .../?ref=<handle> — any page, any product; the
  //      30-day last-click window credits the creator.
  //   3. Per-product affiliate: .../p/<slug>?ref=<handle> — one link per
  //      product the creator has chosen to promote.
  const storefrontLink = `https://${origin}/creators/${creator.handle}`;
  const homepageLink = `https://${origin}/?ref=${creator.handle}`;

  // Creator's curated catalogue, resolved from mock data. Prefer the
  // creator's self-serve curation (localStorage) over the mock seed so the
  // Links tab stays in sync with what's actually on the storefront.
  const byId = useMemo(() => new Map(allProducts.map((p) => [p.id, p])), []);
  const [curatedIds, setCuratedIds] = useState<string[]>(creator.productIds);

  useEffect(() => {
    const refresh = () =>
      setCuratedIds(effectiveCuratedIds(creator.handle, creator.productIds));
    refresh();
    window.addEventListener(CURATION_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CURATION_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [creator.handle, creator.productIds]);

  const curated = useMemo(
    () =>
      curatedIds
        .map((id) => byId.get(id))
        .filter((p): p is Product => Boolean(p)),
    [curatedIds, byId],
  );

  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copy = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    setCopiedKey(key);
    setTimeout(
      () => setCopiedKey((c) => (c === key ? null : c)),
      1600,
    );
  };

  const productLink = (slug: string) =>
    `https://${origin}/p/${slug}?ref=${creator.handle}`;

  return (
    <div className="flex flex-col gap-8">
      <header>
        <h2 className="font-serif text-xl text-ink">Your links &amp; codes</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Share these anywhere — Instagram bio, reels, stories, YouTube
          descriptions. Attribution window is 30 days from last click.
        </p>
      </header>

      {/* ─── Row 1: Discount code + Storefront link ─── */}
      <div className="grid gap-4 sm:grid-cols-2">
        <LinkCard
          eyebrow="Discount code"
          value={creator.code}
          valueFont="mono"
          help="10% off for your audience, 100% attributable to you."
          copied={copiedKey === "code"}
          onCopy={() => copy(creator.code, "code")}
          copyLabel="Copy code"
        />
        <LinkCard
          eyebrow="Storefront link"
          value={storefrontLink}
          help="Lands on your curated edit. Every click + purchase is yours."
          copied={copiedKey === "storefront"}
          onCopy={() => copy(storefrontLink, "storefront")}
          action={
            <Link
              href={`/creators/${creator.handle}`}
              className="inline-flex h-9 items-center gap-2 border border-line-strong px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-surface"
            >
              <TbArrowUpRight size={14} /> Open
            </Link>
          }
        />
      </div>

      {/* ─── Row 2: Homepage affiliate link ─── */}
      <LinkCard
        eyebrow="Homepage affiliate link"
        value={homepageLink}
        help="Lands on the homepage with your attribution captured for 30 days — use this when you aren't promoting a specific piece."
        copied={copiedKey === "homepage"}
        onCopy={() => copy(homepageLink, "homepage")}
      />

      {/* ─── Row 3: Per-product affiliate links ─── */}
      <div className="border border-line bg-white">
        <header className="flex flex-wrap items-end justify-between gap-2 border-b border-line px-5 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
              Product affiliate links
            </p>
            <p className="mt-1 text-sm text-ink">
              One tracking link per piece you&apos;ve curated.
            </p>
          </div>
          <span className="text-[11px] text-ink-muted">
            {curated.length} {curated.length === 1 ? "piece" : "pieces"}
          </span>
        </header>

        {curated.length === 0 ? (
          <div className="px-5 py-10 text-center">
            <p className="text-sm text-ink-muted">
              You haven&apos;t curated any pieces yet. Ask the admin to add
              products to your edit, and tracked links will appear here.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {curated.map((p) => {
              const link = productLink(p.slug);
              const copied = copiedKey === `p-${p.id}`;
              return (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center gap-4 px-5 py-4"
                >
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden bg-surface">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      sizes="56px"
                      className="object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">
                      {p.name}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-[11px] text-ink-muted">
                      {link}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href={`/p/${p.slug}`}
                      className="inline-flex h-9 items-center gap-1 border border-line-strong px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted transition-colors hover:border-ink hover:text-ink"
                      aria-label={`Open ${p.name}`}
                    >
                      <TbArrowUpRight size={13} />
                    </Link>
                    <button
                      type="button"
                      onClick={() => copy(link, `p-${p.id}`)}
                      className="inline-flex h-9 items-center gap-2 bg-ink px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#2a2a2a]"
                    >
                      {copied ? (
                        <>
                          <TbCheck size={13} /> Copied
                        </>
                      ) : (
                        <>
                          <TbCopy size={13} /> Copy link
                        </>
                      )}
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* ─── Footer note ─── */}
      <p className="text-xs text-ink-muted">
        Any URL on the site works — just append{" "}
        <code className="rounded bg-surface px-1.5 py-0.5 text-[11px]">
          ?ref={creator.handle}
        </code>{" "}
        and clicks are credited to you for 30 days.
      </p>
    </div>
  );
}

function LinkCard({
  eyebrow,
  value,
  valueFont = "sans",
  help,
  copied,
  onCopy,
  copyLabel = "Copy link",
  action,
}: {
  eyebrow: string;
  value: string;
  valueFont?: "sans" | "mono";
  help: string;
  copied: boolean;
  onCopy: () => void;
  copyLabel?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="border border-line bg-white p-5">
      <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
        {eyebrow}
      </p>
      <p
        className={
          "mt-2 break-all text-sm text-ink " +
          (valueFont === "mono" ? "font-mono text-base" : "")
        }
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-ink-muted">{help}</p>
      <div className="mt-4 flex items-center gap-2">
        <button
          type="button"
          onClick={onCopy}
          className="inline-flex h-9 items-center gap-2 bg-ink px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#2a2a2a]"
        >
          {copied ? (
            <>
              <TbCheck size={14} /> Copied
            </>
          ) : (
            <>
              <TbCopy size={14} /> {copyLabel}
            </>
          )}
        </button>
        {action}
      </div>
    </div>
  );
}

/* ─────────────── My Edit (self-serve curation) ─────────────── */

// Price label that handles buy, rent, and both — rent-only pieces have no
// `price` so we fall back to the cheapest rental duration.
function priceLabel(p: Product): string {
  if (p.price != null) return formatINR(p.price);
  const cheapest = p.rentalPricing?.[0]?.price;
  if (cheapest != null) return `Rent from ${formatINR(cheapest)}`;
  return "Price on request";
}

function EditTab({ creator, origin }: { creator: Creator; origin: string }) {
  // Build a map once — we use it to resolve productIds → full Product.
  const byId = useMemo(
    () => new Map(allProducts.map((p) => [p.id, p])),
    [],
  );

  // Curated ids live in localStorage, keyed by handle. We re-read on
  // cross-tab/context changes so updates from the same user in another
  // window stay in sync.
  const seed = creator.productIds;
  const [curatedIds, setCuratedIds] = useState<string[]>(seed);

  useEffect(() => {
    const refresh = () => setCuratedIds(effectiveCuratedIds(creator.handle, seed));
    refresh();
    window.addEventListener(CURATION_EVENT, refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener(CURATION_EVENT, refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [creator.handle, seed]);

  const curatedSet = useMemo(() => new Set(curatedIds), [curatedIds]);
  const curatedProducts = useMemo(
    () => curatedIds.map((id) => byId.get(id)).filter((p): p is Product => !!p),
    [curatedIds, byId],
  );

  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "unpicked">("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allProducts.filter((p) => {
      if (filter === "unpicked" && curatedSet.has(p.id)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.brand ?? "").toLowerCase().includes(q)
      );
    });
  }, [query, filter, curatedSet]);

  const onToggle = (productId: string) => {
    const next = toggleCurated(creator.handle, productId, seed);
    setCuratedIds(next);
  };

  const onMove = (from: number, to: number) => {
    const next = moveCurated(creator.handle, from, to, seed);
    setCuratedIds(next);
  };

  const onReset = () => {
    if (!window.confirm("Reset your edit back to the admin-curated list?")) return;
    resetCurated(creator.handle);
    setCuratedIds(seed);
  };

  const onClear = () => {
    if (!window.confirm("Remove every piece from your edit?")) return;
    saveCuratedIds(creator.handle, []);
    setCuratedIds([]);
  };

  // Per-row affiliate link copy — same shape as the Links tab so the two
  // surfaces agree on what to share.
  const productLink = (slug: string) =>
    `https://${origin}/p/${slug}?ref=${creator.handle}`;
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyProductLink = async (id: string, link: string) => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      /* noop */
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1600);
  };

  return (
    <div className="flex flex-col gap-10">
      <header>
        <h2 className="font-serif text-xl text-ink">My Edit</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Pin pieces from the catalogue to your storefront at{" "}
          <Link
            href={`/creators/${creator.handle}`}
            className="underline underline-offset-2 hover:text-ink"
          >
            /creators/{creator.handle}
          </Link>
          . The order you set here is the order shoppers see.
        </p>
      </header>

      {/* ── Current edit ── */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
              Your edit
            </p>
            <p className="mt-1 text-sm text-ink">
              {curatedProducts.length}{" "}
              {curatedProducts.length === 1 ? "piece" : "pieces"} currently on
              your storefront
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex h-9 items-center gap-2 border border-line-strong px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted transition-colors hover:border-ink hover:text-ink"
            >
              <TbRotate2 size={13} /> Reset to default
            </button>
            {curatedProducts.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="inline-flex h-9 items-center gap-2 border border-line-strong px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink-muted transition-colors hover:border-[#b91c1c] hover:text-[#b91c1c]"
              >
                <TbTrash size={13} /> Clear all
              </button>
            )}
          </div>
        </div>

        {curatedProducts.length === 0 ? (
          <div className="border border-dashed border-line-strong bg-white p-10 text-center">
            <p className="text-sm text-ink-muted">
              Your edit is empty. Add pieces from the catalogue below and they
              appear instantly on your storefront.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-line border border-line bg-white">
            {curatedProducts.map((p, i) => (
              <li
                key={p.id}
                className="flex items-center gap-4 px-4 py-3"
              >
                <span className="w-6 text-right text-[11px] font-semibold text-ink-muted">
                  {i + 1}
                </span>
                <div className="relative h-14 w-12 shrink-0 overflow-hidden bg-surface">
                  <Image
                    src={p.images[0]}
                    alt={p.name}
                    fill
                    sizes="48px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-ink">
                    {p.name}
                  </p>
                  <p className="truncate font-mono text-[11px] text-ink-muted">
                    /p/{p.slug}?ref={creator.handle}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => copyProductLink(p.id, productLink(p.slug))}
                    aria-label="Copy affiliate link"
                    className={
                      "inline-flex h-8 items-center gap-1.5 border px-2.5 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors " +
                      (copiedId === p.id
                        ? "border-ink bg-ink text-white"
                        : "border-line text-ink-muted hover:border-ink hover:text-ink")
                    }
                  >
                    {copiedId === p.id ? (
                      <>
                        <TbCheck size={13} /> Copied
                      </>
                    ) : (
                      <>
                        <TbCopy size={13} /> Link
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={i === 0}
                    onClick={() => onMove(i, i - 1)}
                    aria-label="Move up"
                    className="inline-flex h-8 w-8 items-center justify-center border border-line text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <TbChevronUp size={14} />
                  </button>
                  <button
                    type="button"
                    disabled={i === curatedProducts.length - 1}
                    onClick={() => onMove(i, i + 1)}
                    aria-label="Move down"
                    className="inline-flex h-8 w-8 items-center justify-center border border-line text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <TbChevronDown size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggle(p.id)}
                    aria-label="Remove from edit"
                    className="inline-flex h-8 w-8 items-center justify-center border border-line text-ink-muted transition-colors hover:border-[#b91c1c] hover:text-[#b91c1c]"
                  >
                    <TbTrash size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* ── Catalogue picker ── */}
      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
              Add from catalogue
            </p>
            <p className="mt-1 text-sm text-ink">
              Click any piece to add or remove it from your edit.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, brand, slug…"
              className="h-9 w-56 border border-line bg-white px-3 text-sm text-ink placeholder:text-ink-subtle focus:border-ink focus:outline-none"
            />
            <div className="flex overflow-hidden border border-line">
              {(["all", "unpicked"] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={
                    "h-9 px-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors " +
                    (filter === f
                      ? "bg-ink text-white"
                      : "bg-white text-ink-muted hover:text-ink")
                  }
                >
                  {f === "all" ? "All" : "Not picked"}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="border border-dashed border-line-strong bg-white p-10 text-center text-sm text-ink-muted">
            Nothing matches that search.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filtered.map((p) => {
              const picked = curatedSet.has(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onToggle(p.id)}
                  aria-pressed={picked}
                  className={
                    "group relative flex flex-col overflow-hidden border text-left transition-colors " +
                    (picked
                      ? "border-ink"
                      : "border-line bg-white hover:border-ink")
                  }
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-surface">
                    <Image
                      src={p.images[0]}
                      alt={p.name}
                      fill
                      sizes="(min-width: 1024px) 15vw, 50vw"
                      className="object-cover"
                    />
                    {picked && (
                      <span className="absolute inset-0 bg-ink/30" />
                    )}
                    <span
                      className={
                        "absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center text-[11px] font-bold transition-colors " +
                        (picked
                          ? "bg-ink text-white"
                          : "bg-white/90 text-ink-muted group-hover:bg-ink group-hover:text-white")
                      }
                    >
                      {picked ? <TbCheck size={14} /> : "+"}
                    </span>
                  </div>
                  <div className="px-3 py-2">
                    <p className="truncate text-xs font-semibold text-ink">
                      {p.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-ink-muted">
                      {priceLabel(p)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

/* ─────────────── Skeleton + atoms ─────────────── */

function DashboardSkeleton() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="h-28 animate-pulse border border-line bg-white"
        />
      ))}
    </div>
  );
}

function Th({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <th className={`px-4 py-3 font-semibold ${className ?? ""}`}>{children}</th>
  );
}

function Td({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-3 ${className ?? ""}`}>{children}</td>;
}
