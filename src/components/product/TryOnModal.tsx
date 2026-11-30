"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import {
  TbX,
  TbUpload,
  TbPhoto,
  TbSparkles,
  TbLoader2,
  TbLock,
  TbRefresh,
  TbDownload,
  TbCrown,
} from "react-icons/tb";
import type { Product } from "@/lib/types";
import {
  activeTierSpec,
  useMembership,
  useTryOnCredit,
} from "@/lib/membership/store";

type Stage = "upload" | "generating" | "result" | "error";

const STORAGE_KEY = "dbf.tryon.lastUpload"; // data URL of the most recent upload

export function TryOnModal({
  product,
  open,
  onClose,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [stage, setStage] = useState<Stage>("upload");
  const [userImage, setUserImage] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // SOW B04 — try-on credits tied to the member's tier. Non-members see an
  // upgrade prompt; Platinum has unlimited (spec.tryOnCreditsPerMonth >= 999).
  const { membership } = useMembership();
  const spec = activeTierSpec(membership);
  const unlimited = spec?.tryOnCreditsPerMonth !== undefined && spec.tryOnCreditsPerMonth >= 999;
  const creditsLeft = membership?.tryOnCreditsLeft ?? 0;
  const creditsTotal = membership?.tryOnCreditsTotal ?? 0;
  const canGenerate = !!spec && (unlimited || creditsLeft > 0);

  useEffect(() => setMounted(true), []);

  // Load the user's last-used photo so repeat try-ons skip the upload step.
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) setUserImage(saved);
    } catch {
      // ignore
    }
  }, []);

  // Reset to upload when the modal reopens — otherwise a previous result
  // sticks around even after close/open.
  useEffect(() => {
    if (open) {
      setStage("upload");
      setResult(null);
      setError(null);
    }
  }, [open]);

  // Lock scroll + ESC to close while open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  const handleFile = (file: File) => {
    setError(null);
    if (!file.type.startsWith("image/")) {
      setError("Please upload an image file (JPG or PNG).");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Image is too large — keep it under 8 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setUserImage(dataUrl);
      try {
        window.localStorage.setItem(STORAGE_KEY, dataUrl);
      } catch {
        // storage quota — ignore, image is still in memory
      }
    };
    reader.onerror = () => setError("Couldn't read that image. Try another one.");
    reader.readAsDataURL(file);
  };

  const onPickFile = () => fileInputRef.current?.click();

  const onGenerate = async () => {
    if (!userImage) {
      setError("Upload a full-body photo first.");
      return;
    }
    if (!canGenerate) {
      setError(
        spec
          ? "You're out of try-on credits for this month. Upgrade your plan or wait until next cycle."
          : "Try-on is a member benefit. Subscribe to any tier to get credits.",
      );
      return;
    }
    // Debit a credit for metered tiers; unlimited tiers no-op the balance.
    if (!unlimited) useTryOnCredit();
    setStage("generating");
    setError(null);
    // Mock generation delay — real wiring would POST to the virtual try-on
    // service and show the returned composite. For now we fake it by returning
    // the product image so the "result" state is visually complete.
    await new Promise((r) => setTimeout(r, 2200));
    setResult(product.images[0]);
    setStage("result");
  };

  const onRetry = () => {
    setStage("upload");
    setResult(null);
    setError(null);
  };

  const onUseDifferentPhoto = () => {
    setUserImage(null);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setStage("upload");
    setResult(null);
  };

  if (!mounted || !open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="AI Try-On"
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl overflow-hidden rounded-[20px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-line px-6 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <Image
              src="/logov6.png"
              alt="Deeps & Bergs"
              width={120}
              height={40}
              className="h-7 w-auto"
            />
            <span className="h-5 w-px bg-line" aria-hidden />
            <span
              style={{ fontFamily: "var(--font-raleway)" }}
              className="text-[11px] font-semibold uppercase tracking-[0.25em] text-ink-muted"
            >
              AI Try-On
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f3f3f3]"
          >
            <TbX size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="grid gap-5 p-5 sm:p-6 lg:grid-cols-[1fr_1.1fr] lg:gap-6">
          {/* Left — product preview (or generated result) */}
          <div className="flex flex-col gap-2">
            <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[12px] bg-surface">
              <Image
                src={result ?? product.images[0]}
                alt={product.name}
                fill
                sizes="(min-width: 1024px) 40vw, 90vw"
                className="object-cover"
              />
              {stage === "result" && (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/70 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                  <TbSparkles size={12} />
                  AI preview
                </span>
              )}
            </div>
            <p
              style={{ fontFamily: "var(--font-raleway)" }}
              className="text-center text-sm font-medium text-ink"
            >
              {product.name}
            </p>
          </div>

          {/* Right — upload / generate / result controls */}
          <div className="flex flex-col rounded-[12px] border border-line p-4 sm:p-5">
            {stage === "upload" && (
              <UploadStage
                userImage={userImage}
                dragOver={dragOver}
                setDragOver={setDragOver}
                onPickFile={onPickFile}
                onFiles={(files) => files[0] && handleFile(files[0])}
                onGenerate={onGenerate}
                onUseDifferentPhoto={onUseDifferentPhoto}
                error={error}
                canGenerate={canGenerate}
                creditsLeft={creditsLeft}
                creditsTotal={creditsTotal}
                unlimited={unlimited}
                tierName={spec?.name}
                hasMembership={!!membership}
              />
            )}

            {stage === "generating" && <GeneratingStage />}

            {stage === "result" && (
              <ResultStage
                result={result!}
                productName={product.name}
                onRetry={onRetry}
                onUseDifferentPhoto={onUseDifferentPhoto}
              />
            )}

            {/* Hidden file input shared across stages */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFile(file);
                // Allow picking the same file again later
                e.target.value = "";
              }}
            />

            {/* Footer disclaimer */}
            <div className="mt-4 space-y-1 text-center text-[11px] text-ink-muted">
              <p className="flex items-center justify-center gap-1.5">
                <TbLock size={12} />
                Only upload a photo of yourself. Photo stays on your device.
              </p>
              <p>Generative AI is experimental and can make mistakes.</p>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}

/* ─────────── Upload stage ─────────── */

function UploadStage({
  userImage,
  dragOver,
  setDragOver,
  onPickFile,
  onFiles,
  onGenerate,
  onUseDifferentPhoto,
  error,
  canGenerate,
  creditsLeft,
  creditsTotal,
  unlimited,
  tierName,
  hasMembership,
}: {
  userImage: string | null;
  dragOver: boolean;
  setDragOver: (v: boolean) => void;
  onPickFile: () => void;
  onFiles: (files: FileList | File[]) => void;
  onGenerate: () => void;
  onUseDifferentPhoto: () => void;
  error: string | null;
  canGenerate: boolean;
  creditsLeft: number;
  creditsTotal: number;
  unlimited: boolean;
  tierName?: string;
  hasMembership: boolean;
}) {
  return (
    <>
      <div className="text-center">
        <h2
          style={{ fontFamily: "var(--font-raleway)" }}
          className="text-lg font-medium text-ink sm:text-xl"
        >
          Upload your <span className="font-semibold">full body</span> photo
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Clear, well-lit photos work best for accurate try-on results.
        </p>
      </div>

      {/* Credits chip — shows the member's balance for the month. */}
      <CreditsBadge
        hasMembership={hasMembership}
        unlimited={unlimited}
        creditsLeft={creditsLeft}
        creditsTotal={creditsTotal}
        tierName={tierName}
      />

      {/* Dropzone — doubles as current-upload preview */}
      <button
        type="button"
        onClick={onPickFile}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          onFiles(e.dataTransfer.files);
        }}
        className={
          "mt-4 flex min-h-[140px] w-full flex-col items-center justify-center gap-2 rounded-[12px] border-2 border-dashed p-4 text-center transition-colors " +
          (dragOver
            ? "border-ink bg-[#fafafa]"
            : "border-line hover:border-ink hover:bg-[#fafafa]")
        }
      >
        {userImage ? (
          <div className="relative h-[140px] w-full overflow-hidden rounded-[8px]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={userImage}
              alt="Your upload"
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          <>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#f3f3f3] text-ink">
              <TbUpload size={18} />
            </span>
            <p className="text-sm font-medium text-ink">Drag &amp; drop image here</p>
            <p className="text-xs text-ink-muted">PNG or JPG, up to 8 MB</p>
          </>
        )}
      </button>

      {!userImage && (
        <>
          <div className="my-4 flex items-center justify-center gap-3 text-[11px] uppercase tracking-[0.2em] text-ink-muted">
            <span className="h-px flex-1 bg-line" />
            or
            <span className="h-px flex-1 bg-line" />
          </div>

          <button
            type="button"
            onClick={onPickFile}
            className="inline-flex items-center justify-center gap-3 rounded-[10px] border border-line px-4 py-3 text-sm font-medium text-ink transition-colors hover:border-ink"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-md bg-[#f3f3f3] text-ink">
              <TbPhoto size={16} />
            </span>
            <span className="flex flex-col items-start leading-tight">
              <span className="font-semibold">Click to browse</span>
              <span className="text-xs text-ink-muted">
                Pick a photo from your device
              </span>
            </span>
          </button>
        </>
      )}

      {userImage && (
        <button
          type="button"
          onClick={onUseDifferentPhoto}
          className="mt-3 self-center text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted underline-offset-4 hover:text-ink hover:underline"
        >
          Use a different photo
        </button>
      )}

      {error && (
        <p className="mt-3 rounded-md bg-red-50 px-3 py-2 text-xs text-red-700">
          {error}
        </p>
      )}

      <button
        type="button"
        onClick={onGenerate}
        disabled={!userImage || !canGenerate}
        style={{ fontFamily: "var(--font-raleway)" }}
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-[10px] bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-[#d4d4d4]"
      >
        <TbSparkles size={16} />
        Generate Virtual Try-On
      </button>

      {/* Upsell when the Generate button would be blocked by membership */}
      {!canGenerate && (
        <p className="mt-2 text-center text-xs text-ink-muted">
          {!hasMembership ? (
            <>
              Try-On is a member benefit.{" "}
              <Link
                href="/membership"
                className="font-semibold text-ink underline-offset-4 hover:underline"
              >
                Join from ₹499/mo
              </Link>
            </>
          ) : (
            <>
              You&apos;re out of credits for this month.{" "}
              <Link
                href="/account/membership"
                className="font-semibold text-ink underline-offset-4 hover:underline"
              >
                Upgrade for more
              </Link>
            </>
          )}
        </p>
      )}
    </>
  );
}

/** Small chip that shows the member's remaining try-on credits (or a soft
 *  prompt to subscribe when there's no membership). */
function CreditsBadge({
  hasMembership,
  unlimited,
  creditsLeft,
  creditsTotal,
  tierName,
}: {
  hasMembership: boolean;
  unlimited: boolean;
  creditsLeft: number;
  creditsTotal: number;
  tierName?: string;
}) {
  if (!hasMembership) {
    return (
      <div className="mt-4 flex items-center justify-between rounded-[8px] border border-dashed border-line px-3 py-2 text-xs">
        <span className="inline-flex items-center gap-1.5 text-ink-muted">
          <TbCrown size={13} className="text-brand-dark" />
          Members get Try-On credits every month
        </span>
        <Link
          href="/membership"
          className="font-semibold text-ink underline-offset-4 hover:underline"
        >
          See plans →
        </Link>
      </div>
    );
  }
  const empty = !unlimited && creditsLeft <= 0;
  return (
    <div
      className={
        "mt-4 flex items-center justify-between rounded-[8px] px-3 py-2 text-xs " +
        (empty
          ? "bg-red-50 text-red-700"
          : "bg-[#f3f3f3] text-ink")
      }
    >
      <span className="inline-flex items-center gap-1.5">
        <TbSparkles size={13} className="text-brand-dark" />
        {tierName ? `${tierName} ·` : ""}{" "}
        {unlimited
          ? "Unlimited try-ons"
          : `${creditsLeft} / ${creditsTotal} credits left this month`}
      </span>
      {empty && (
        <Link
          href="/account/membership"
          className="font-semibold text-red-700 underline-offset-4 hover:underline"
        >
          Upgrade
        </Link>
      )}
    </div>
  );
}

/* ─────────── Generating stage ─────────── */

function GeneratingStage() {
  return (
    <div className="flex min-h-[320px] flex-col items-center justify-center gap-4 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#fdeee8] text-brand-dark">
        <TbLoader2 size={28} className="animate-spin" />
      </span>
      <div>
        <p
          style={{ fontFamily: "var(--font-raleway)" }}
          className="text-base font-semibold text-ink"
        >
          Styling the look on you
        </p>
        <p className="mt-1 max-w-xs text-sm text-ink-muted">
          Takes a few seconds — we&apos;re matching fit, drape and lighting.
        </p>
      </div>
    </div>
  );
}

/* ─────────── Result stage ─────────── */

function ResultStage({
  result,
  productName,
  onRetry,
  onUseDifferentPhoto,
}: {
  result: string;
  productName: string;
  onRetry: () => void;
  onUseDifferentPhoto: () => void;
}) {
  const onDownload = () => {
    // For same-origin images this works directly. For cross-origin it may need
    // a server proxy — fine for now since product images are local.
    const a = document.createElement("a");
    a.href = result;
    a.download = `tryon-${productName.toLowerCase().replace(/\s+/g, "-")}.png`;
    a.click();
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="text-center">
        <h2
          style={{ fontFamily: "var(--font-raleway)" }}
          className="text-lg font-medium text-ink sm:text-xl"
        >
          Here&apos;s how it looks
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Preview on the left. Like it? Add your size and check out.
        </p>
      </div>

      <div className="flex flex-col gap-2 pt-2">
        <button
          type="button"
          onClick={onDownload}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-ink px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-white"
        >
          <TbDownload size={14} />
          Save image
        </button>
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex items-center justify-center gap-2 rounded-[10px] border border-line px-5 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:border-ink hover:text-ink"
        >
          <TbRefresh size={14} />
          Try again
        </button>
        <button
          type="button"
          onClick={onUseDifferentPhoto}
          className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted underline-offset-4 hover:text-ink hover:underline"
        >
          Use a different photo
        </button>
      </div>
    </div>
  );
}
