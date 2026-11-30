"use client";

/**
 * SOW B03 — creator applications store. Writes here feed the admin approval
 * queue in the real system; for now, reads are confined to "have I already
 * applied" state on the public site.
 */

const KEY = "dbf.creators.applications.v1";

export type ApplicationStatus = "pending" | "approved" | "rejected";

export interface CreatorApplication {
  id: string;
  name: string;
  email: string;
  phone: string;
  instagram: string;
  city: string;
  focus: string; // style focus / intro
  followerRange: string;
  status: ApplicationStatus;
  submittedAt: string; // ISO
}

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

export function loadApplications(): CreatorApplication[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CreatorApplication[]) : [];
  } catch {
    return [];
  }
}

export function addApplication(
  app: Omit<CreatorApplication, "id" | "status" | "submittedAt">,
): CreatorApplication {
  const full: CreatorApplication = {
    ...app,
    id: `app-${Date.now()}`,
    status: "pending",
    submittedAt: new Date().toISOString(),
  };
  if (isBrowser()) {
    try {
      const next = [full, ...loadApplications()];
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* ignore */
    }
  }
  return full;
}
