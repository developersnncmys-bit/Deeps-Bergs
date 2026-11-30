"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { findCreator } from "@/lib/mock-data/creators";
import { logCreatorClick, setAttribution } from "@/lib/creators/attribution";

/**
 * SOW B03 — read ?ref=<handle> (optionally &code=<code>) on every route
 * change. If the handle maps to a known creator, log the click and set the
 * last-click attribution so checkout can credit the sale.
 */
function AttributionListenerInner() {
  const pathname = usePathname();
  const params = useSearchParams();

  useEffect(() => {
    const ref = params.get("ref");
    if (!ref) return;
    const creator = findCreator(ref);
    if (!creator) return;
    const code = params.get("code") ?? undefined;
    setAttribution(creator.handle, code);
    logCreatorClick(creator.handle, pathname ?? "/");
  }, [params, pathname]);

  return null;
}

export function AttributionListener() {
  // useSearchParams opts the subtree into dynamic rendering — wrap in Suspense
  // so Next's Cache Components prerender doesn't bail on the whole shop shell.
  return (
    <Suspense fallback={null}>
      <AttributionListenerInner />
    </Suspense>
  );
}
