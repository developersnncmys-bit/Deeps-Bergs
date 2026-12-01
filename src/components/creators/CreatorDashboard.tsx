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
import type { Creator, Order } from "@/lib/types";
import { formatINR, formatDate } from "@/lib/utils";
import { useAuth } from "@/lib/auth";
import { loadApplications } from "@/lib/creators/applications";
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

type Tab = "overview" | "orders" | "payouts" | "links";
type Window = 7 | 30 | 90;

const TABS: { id: Tab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "orders", label: "Orders & Rentals" },
  { id: "payouts", label: "Payouts" },
  { id: "links", label: "Links & Codes" },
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
        ) : (
          <LinksTab creator={creator} affiliateLink={affiliateLink} />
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
  affiliateLink,
}: {
  creator: Creator;
  affiliateLink: string;
}) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const copy = async (text: string, which: "link" | "code") => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* noop */
    }
    if (which === "link") {
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 1600);
    } else {
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 1600);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h2 className="font-serif text-xl text-ink">Your links & codes</h2>
        <p className="mt-1 text-sm text-ink-muted">
          Share these anywhere — Instagram bio, reels, stories, YouTube
          descriptions. Attribution window is 30 days from last click.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="border border-line bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
            Discount code
          </p>
          <p className="mt-2 font-serif text-2xl text-ink">{creator.code}</p>
          <p className="mt-1 text-xs text-ink-muted">
            10% off for your audience, 100% attributable to you.
          </p>
          <button
            type="button"
            onClick={() => copy(creator.code, "code")}
            className="mt-4 inline-flex h-9 items-center gap-2 border border-line-strong px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-surface"
          >
            {copiedCode ? (
              <>
                <TbCheck size={14} /> Copied
              </>
            ) : (
              <>
                <TbCopy size={14} /> Copy code
              </>
            )}
          </button>
        </div>

        <div className="border border-line bg-white p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
            Affiliate link
          </p>
          <p className="mt-2 break-all text-sm text-ink">{affiliateLink}</p>
          <p className="mt-1 text-xs text-ink-muted">
            Lands on the homepage with your attribution captured for 30 days.
          </p>
          <button
            type="button"
            onClick={() => copy(affiliateLink, "link")}
            className="mt-4 inline-flex h-9 items-center gap-2 border border-line-strong px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ink transition-colors hover:bg-surface"
          >
            {copiedLink ? (
              <>
                <TbCheck size={14} /> Copied
              </>
            ) : (
              <>
                <TbCopy size={14} /> Copy link
              </>
            )}
          </button>
        </div>
      </div>

      <div className="border border-line bg-white p-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted">
          Product-level deep links
        </p>
        <p className="mt-1 text-sm text-ink-muted">
          Append <code className="rounded bg-surface px-1.5 py-0.5 text-xs">?ref={creator.handle}</code>{" "}
          to any product URL to tag that specific piece.
        </p>
        <div className="mt-4 flex items-center gap-2">
          <Link
            href={`/creators/${creator.handle}`}
            className="inline-flex h-9 items-center gap-2 bg-ink px-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#2a2a2a]"
          >
            <TbArrowUpRight size={14} /> Open my storefront
          </Link>
        </div>
      </div>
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
