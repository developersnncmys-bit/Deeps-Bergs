"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  TbPackage,
  TbCalendarClock,
  TbCoin,
  TbMapPin,
  TbHeart,
  TbCreditCard,
  TbPencil,
  TbCake,
  TbCalendarHeart,
} from "react-icons/tb";
import { useAuth, openAuth } from "@/lib/auth";
import { pointsBalance } from "@/lib/mock-data/loyalty";
import { orders } from "@/lib/mock-data";
import { loadRentals } from "@/lib/rentals/mock";
import { formatINR } from "@/lib/utils";
import { EditProfileModal } from "@/components/account/EditProfileModal";

const QUICK_LINKS = [
  {
    href: "/account/orders",
    Icon: TbPackage,
    label: "Orders",
    sub: "Track, return, download invoice",
  },
  {
    href: "/account/rentals",
    Icon: TbCalendarClock,
    label: "My Rentals",
    sub: "Bookings, due dates, deposit status",
  },
  {
    href: "/account/loyalty",
    Icon: TbCoin,
    label: "Loyalty & Referrals",
    sub: "Points balance & referral code",
  },
  {
    href: "/account/addresses",
    Icon: TbMapPin,
    label: "Addresses",
    sub: "Manage saved shipping addresses",
  },
  {
    href: "/account/wishlist",
    Icon: TbHeart,
    label: "Wishlist",
    sub: "Pieces you've saved for later",
  },
  {
    href: "/account/membership",
    Icon: TbCreditCard,
    label: "Membership",
    sub: "Benefits, renewal, try-on credits",
  },
];

export default function AccountPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [editOpen, setEditOpen] = useState(false);

  // Guests who hit /account directly get bounced to home and the auth popup
  // opens automatically — the signed-in dashboard is the only thing this route
  // ever renders.
  useEffect(() => {
    if (ready && !user) {
      router.replace("/");
      openAuth();
    }
  }, [ready, user, router]);

  if (!ready || !user) {
    return <div className="min-h-[60vh] bg-white" aria-busy="true" />;
  }

  const name = user.name ?? user.email?.split("@")[0] ?? "Welcome";
  const activeOrders = orders.filter(
    (o) => o.status !== "delivered" && o.status !== "returned" && o.status !== "cancelled",
  ).length;
  const activeRentals = loadRentals().filter(
    (r) => r.status === "upcoming" || r.status === "active" || r.status === "due-return",
  ).length;
  const balance = pointsBalance();

  return (
    <div className="space-y-8">
      {/* Greeting */}
      <header className="border border-line bg-white p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-ink-muted">
              My Account
            </p>
            <h1 className="mt-2 font-serif text-3xl capitalize text-ink sm:text-4xl">
              Hello, {name}
            </h1>
            {user.email && (
              <p className="mt-1 text-sm text-ink-muted">{user.email}</p>
            )}
            {user.phone && (
              <p className="mt-0.5 text-sm text-ink-muted">{user.phone}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="inline-flex items-center gap-2 border border-ink px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-white"
          >
            <TbPencil size={14} />
            Edit profile
          </button>
        </div>

        {(user.birthday || user.anniversary) && (
          <div className="mt-5 flex flex-wrap gap-5 border-t border-line pt-4 text-xs text-ink-muted">
            {user.birthday && (
              <span className="inline-flex items-center gap-1.5">
                <TbCake size={14} className="text-brand-dark" />
                Birthday ·{" "}
                <span className="text-ink">{formatDate(user.birthday)}</span>
              </span>
            )}
            {user.anniversary && (
              <span className="inline-flex items-center gap-1.5">
                <TbCalendarHeart size={14} className="text-brand-dark" />
                Anniversary ·{" "}
                <span className="text-ink">{formatDate(user.anniversary)}</span>
              </span>
            )}
          </div>
        )}
      </header>

      <EditProfileModal
        open={editOpen}
        user={user}
        onClose={() => setEditOpen(false)}
      />

      {/* Quick stats */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Active orders"
          value={activeOrders.toString()}
          href="/account/orders"
          Icon={TbPackage}
        />
        <StatCard
          label="Active rentals"
          value={activeRentals.toString()}
          sub="Upcoming, with you, or due"
          href="/account/rentals"
          Icon={TbCalendarClock}
        />
        <StatCard
          label="Loyalty points"
          value={balance.toLocaleString("en-IN")}
          sub={`Worth ${formatINR(balance)} at checkout`}
          href="/account/loyalty"
          Icon={TbCoin}
        />
        <StatCard
          label="Saved addresses"
          value="1"
          href="/account/addresses"
          Icon={TbMapPin}
        />
      </div>

      {/* Quick links */}
      <section>
        <h2 className="mb-4 font-serif text-xl text-ink">Quick links</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {QUICK_LINKS.map(({ href, Icon, label, sub }) => (
            <li key={href}>
              <Link
                href={href}
                className="group flex items-center gap-4 border border-line bg-white p-4 transition-colors hover:border-ink"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line text-ink transition-colors group-hover:border-ink group-hover:bg-ink group-hover:text-white">
                  <Icon size={18} />
                </span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-ink">{label}</p>
                  <p className="text-xs text-ink-muted">{sub}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function StatCard({
  label,
  value,
  sub,
  href,
  Icon,
}: {
  label: string;
  value: string;
  sub?: string;
  href: string;
  Icon: React.ElementType;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-2 border border-line bg-white p-5 transition-colors hover:border-ink"
    >
      <div className="flex items-center justify-between text-ink-muted">
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em]">
          {label}
        </span>
        <Icon size={18} className="transition-colors group-hover:text-ink" />
      </div>
      <p
        className="text-3xl font-bold text-ink"
        style={{ fontFamily: "var(--font-philosopher)" }}
      >
        {value}
      </p>
      {sub && <p className="text-xs text-ink-muted">{sub}</p>}
    </Link>
  );
}
