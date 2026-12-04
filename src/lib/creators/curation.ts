"use client";

/**
 * SOW B03 — creator storefront curation (self-serve, client-side).
 *
 * Once the admin app lands, curation will live server-side and the admin
 * approval flow will write the curated productId list per creator. Until
 * then, we let a signed-in creator pick pieces from the catalogue themselves
 * and persist to localStorage.
 *
 * Storage model:
 *   { [handle]: string[] }  // ordered productId list per creator handle
 *
 * The presence of a handle key means the creator has touched their edit;
 * the list is the full curation (not a diff over the mock seed). An absent
 * key means "use whatever the mock creator record says" so mock creators
 * (Ananya etc.) still render their seeded edit on first load.
 */

const KEY = "dbf.creators.curation.v1";
export const CURATION_EVENT = "dbf-creator-curation-changed";

type CurationStore = Record<string, string[]>;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readStore(): CurationStore {
  if (!isBrowser()) return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as CurationStore) : {};
  } catch {
    return {};
  }
}

function writeStore(store: CurationStore) {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(store));
    window.dispatchEvent(new CustomEvent(CURATION_EVENT));
  } catch {
    /* ignore quota */
  }
}

/** Returns the creator's curated productId list, or null if they haven't touched it. */
export function loadCuratedIds(handle: string): string[] | null {
  const store = readStore();
  return Object.prototype.hasOwnProperty.call(store, handle)
    ? store[handle]
    : null;
}

export function saveCuratedIds(handle: string, ids: string[]) {
  const store = readStore();
  store[handle] = ids;
  writeStore(store);
}

/**
 * Add or remove a product from the creator's curation. Returns the new list.
 * If this is the first write, the `seed` is used as the starting point so
 * mock creators don't lose their seeded edit when the creator first toggles
 * something — they get seed ± the toggle instead of a blank list.
 */
export function toggleCurated(
  handle: string,
  productId: string,
  seed: string[],
): string[] {
  const current = loadCuratedIds(handle) ?? [...seed];
  const next = current.includes(productId)
    ? current.filter((id) => id !== productId)
    : [...current, productId];
  saveCuratedIds(handle, next);
  return next;
}

export function moveCurated(
  handle: string,
  fromIndex: number,
  toIndex: number,
  seed: string[],
): string[] {
  const current = loadCuratedIds(handle) ?? [...seed];
  if (
    fromIndex < 0 ||
    fromIndex >= current.length ||
    toIndex < 0 ||
    toIndex >= current.length ||
    fromIndex === toIndex
  ) {
    return current;
  }
  const next = [...current];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  saveCuratedIds(handle, next);
  return next;
}

export function resetCurated(handle: string) {
  const store = readStore();
  if (handle in store) {
    delete store[handle];
    writeStore(store);
  }
}

/** Merge helper for render sites — "effective" curated list for a handle. */
export function effectiveCuratedIds(handle: string, seed: string[]): string[] {
  const own = loadCuratedIds(handle);
  return own ?? seed;
}
