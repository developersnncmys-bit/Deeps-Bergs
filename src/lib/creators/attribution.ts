"use client";

/**
 * SOW B03 — last-click attribution.
 *
 * Any ?ref=<handle> (optionally &code=<code>) in the URL means the shopper
 * arrived through a creator's affiliate link. We persist the handle so later
 * actions (PDP add-to-cart, checkout) can credit the creator; a 30-day
 * window matches the SOW's "last click by default" rule.
 *
 * Click tallies live in a separate store so the dashboard can show reach
 * independently of conversion.
 */

import type { OrderAttribution } from "@/lib/types";

const ATTRIBUTION_KEY = "dbf.creators.attribution.v1";
const CLICKS_KEY = "dbf.creators.clicks.v1";
const WINDOW_DAYS = 30;

export interface StoredAttribution extends OrderAttribution {}

export interface CreatorClick {
  creatorHandle: string;
  at: string; // ISO
  path: string; // which page received the click
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function withinWindow(iso: string): boolean {
  const capturedAt = new Date(iso).getTime();
  if (Number.isNaN(capturedAt)) return false;
  const windowMs = WINDOW_DAYS * 24 * 60 * 60 * 1000;
  return Date.now() - capturedAt <= windowMs;
}

export function getAttribution(): StoredAttribution | null {
  if (!isBrowser()) return null;
  try {
    const raw = window.localStorage.getItem(ATTRIBUTION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredAttribution;
    if (!parsed?.creatorHandle || !parsed?.capturedAt) return null;
    if (!withinWindow(parsed.capturedAt)) {
      window.localStorage.removeItem(ATTRIBUTION_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function setAttribution(creatorHandle: string, code?: string) {
  if (!isBrowser()) return;
  try {
    const next: StoredAttribution = {
      creatorHandle,
      code,
      capturedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function clearAttribution() {
  if (!isBrowser()) return;
  window.localStorage.removeItem(ATTRIBUTION_KEY);
}

export function logCreatorClick(creatorHandle: string, path: string) {
  if (!isBrowser()) return;
  try {
    const raw = window.localStorage.getItem(CLICKS_KEY);
    const existing: CreatorClick[] = raw ? JSON.parse(raw) : [];
    const next: CreatorClick[] = [
      { creatorHandle, at: new Date().toISOString(), path },
      ...existing,
    ].slice(0, 500); // keep the log bounded
    window.localStorage.setItem(CLICKS_KEY, JSON.stringify(next));
  } catch {
    /* ignore */
  }
}

export function loadCreatorClicks(): CreatorClick[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(CLICKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CreatorClick[]) : [];
  } catch {
    return [];
  }
}
