"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Checkout } from "@/components/checkout/Checkout";
import { openAuth, useAuth } from "@/lib/auth";

export default function CheckoutPage() {
  const { user, ready } = useAuth();
  const router = useRouter();

  // Hard auth gate (SOW C03) — guests who land on /checkout directly get
  // bounced to home with the auth modal open. The cart's "Checkout" button
  // already blocks the normal path, so this covers direct URL hits and
  // post-sign-out tab refreshes.
  useEffect(() => {
    if (ready && !user) {
      router.replace("/");
      openAuth();
    }
  }, [ready, user, router]);

  if (!ready || !user) {
    return <div className="min-h-[60vh] bg-white" aria-busy="true" />;
  }

  return <Checkout />;
}
