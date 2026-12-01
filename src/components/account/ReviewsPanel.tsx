"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  TbStar,
  TbStarFilled,
  TbPencil,
  TbTrash,
  TbClock,
  TbCheck,
  TbX,
} from "react-icons/tb";
import type { Review } from "@/lib/types";
import {
  loadReviews,
  updateReview,
  deleteReview,
} from "@/lib/reviews/storage";

const STATUS_COPY: Record<Review["status"], { label: string; tone: string; Icon: React.ElementType }> = {
  pending: { label: "In moderation", tone: "bg-[#fff7ed] text-[#c2410c]", Icon: TbClock },
  published: { label: "Published", tone: "bg-[#ecfdf5] text-[#047857]", Icon: TbCheck },
  rejected: { label: "Rejected", tone: "bg-[#fef2f2] text-[#b91c1c]", Icon: TbX },
};

export function ReviewsPanel() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [editing, setEditing] = useState<Review | null>(null);

  useEffect(() => {
    const refresh = () => setReviews(loadReviews());
    refresh();
    window.addEventListener("dbf-reviews-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("dbf-reviews-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);

  const onDelete = (id: string) => {
    if (!window.confirm("Delete this review? This can't be undone.")) return;
    deleteReview(id);
  };

  return (
    <div>
      <header className="mb-6">
        <h1 className="font-serif text-3xl text-ink sm:text-4xl">My Reviews</h1>
        <p className="mt-1 text-sm text-ink-muted">
          Reviews you&apos;ve written on pieces you own or rented. Edits are
          re-moderated before going live.
        </p>
      </header>

      {reviews.length === 0 ? (
        <EmptyState />
      ) : (
        <ul className="space-y-4">
          {reviews.map((r) => (
            <li key={r.id}>
              <ReviewCard
                review={r}
                onEdit={() => setEditing(r)}
                onDelete={() => onDelete(r.id)}
              />
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <EditReviewModal
          review={editing}
          onClose={() => setEditing(null)}
          onSave={(patch) => {
            updateReview(editing.id, patch);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}

function ReviewCard({
  review,
  onEdit,
  onDelete,
}: {
  review: Review;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const status = STATUS_COPY[review.status];
  return (
    <article className="border border-line bg-white p-5 transition-colors hover:border-ink sm:p-6">
      <div className="flex items-start gap-4 sm:gap-6">
        <Link
          href={`/p/${review.productId}`}
          className="relative aspect-[3/4] w-20 shrink-0 overflow-hidden bg-surface sm:w-24"
        >
          <Image
            src={review.productImage}
            alt={review.productName}
            fill
            sizes="96px"
            className="object-cover"
          />
        </Link>

        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <Link
                href={`/p/${review.productId}`}
                className="font-serif text-lg text-ink hover:text-brand-dark sm:text-xl"
              >
                {review.productName}
              </Link>
              <div className="mt-1 flex items-center gap-2">
                <StarRow value={review.rating} />
                <span className="text-xs text-ink-muted">
                  · {formatDate(review.createdAt)}
                  {review.updatedAt && " (edited)"}
                </span>
              </div>
            </div>
            <span
              className={
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.1em] " +
                status.tone
              }
            >
              <status.Icon size={14} />
              {status.label}
            </span>
          </div>

          {review.title && (
            <p className="font-semibold text-ink">{review.title}</p>
          )}
          <p className="whitespace-pre-line text-sm text-ink-muted">
            {review.body}
          </p>

          {review.photos.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {review.photos.map((src, i) => (
                <div
                  key={i}
                  className="relative h-20 w-20 overflow-hidden border border-line bg-bg"
                >
                  <Image
                    src={src}
                    alt={`Review photo ${i + 1}`}
                    fill
                    sizes="80px"
                    className="object-cover"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          )}

          <div className="flex items-center gap-2 border-t border-line pt-3">
            <button
              type="button"
              onClick={onEdit}
              className="inline-flex items-center gap-1.5 border border-ink px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink transition-colors hover:bg-ink hover:text-white"
            >
              <TbPencil size={13} />
              Edit
            </button>
            <button
              type="button"
              onClick={onDelete}
              className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:border-[#b91c1c] hover:text-[#b91c1c]"
            >
              <TbTrash size={13} />
              Delete
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function EmptyState() {
  return (
    <div className="border border-dashed border-line-strong p-10 text-center">
      <TbStar size={32} className="mx-auto text-ink-muted" />
      <p className="mt-3 font-serif text-xl text-ink">No reviews yet</p>
      <p className="mt-1 text-sm text-ink-muted">
        Reviews you write on product pages will appear here.
      </p>
      <Link
        href="/account/orders"
        className="mt-5 inline-flex bg-ink px-6 py-3 text-xs font-bold uppercase tracking-[0.22em] text-white transition-colors hover:bg-[#3a3a3a]"
      >
        Review a recent order
      </Link>
    </div>
  );
}

function StarRow({
  value,
  size = 16,
  onChange,
}: {
  value: number;
  size?: number;
  onChange?: (n: 1 | 2 | 3 | 4 | 5) => void;
}) {
  return (
    <div className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => {
        const filled = n <= value;
        const Icon = filled ? TbStarFilled : TbStar;
        return onChange ? (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n as 1 | 2 | 3 | 4 | 5)}
            className={filled ? "text-[#c2410c]" : "text-ink-subtle hover:text-[#c2410c]"}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
          >
            <Icon size={size} />
          </button>
        ) : (
          <Icon
            key={n}
            size={size}
            className={filled ? "text-[#c2410c]" : "text-ink-subtle"}
          />
        );
      })}
    </div>
  );
}

function EditReviewModal({
  review,
  onClose,
  onSave,
}: {
  review: Review;
  onClose: () => void;
  onSave: (patch: Partial<Review>) => void;
}) {
  const [rating, setRating] = useState<Review["rating"]>(review.rating);
  const [title, setTitle] = useState(review.title ?? "");
  const [body, setBody] = useState(review.body);
  const [photos, setPhotos] = useState<string[]>(review.photos);

  const canSave = body.trim().length >= 5;

  const onPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const dataUrls = await Promise.all(files.map(fileToDataUrl));
    setPhotos((prev) => [...prev, ...dataUrls].slice(0, 6));
    e.target.value = "";
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edit review"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-[16px] bg-white shadow-[0_30px_80px_-20px_rgba(0,0,0,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-full text-ink transition-colors hover:bg-[#f3f3f3]"
        >
          <TbX size={16} />
        </button>
        <div className="p-6 sm:p-7">
          <h2 className="font-serif text-xl text-ink">Edit review</h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {review.productName} · Edits go back to moderation.
          </p>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Rating
              </span>
              <div className="mt-1">
                <StarRow value={rating} size={22} onChange={setRating} />
              </div>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Title (optional)
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full border border-line bg-white px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Review
              </span>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={4}
                className="mt-1 w-full border border-line bg-white px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
              />
            </label>

            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Photos ({photos.length}/6)
              </span>
              {photos.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {photos.map((src, i) => (
                    <div
                      key={i}
                      className="relative h-20 w-20 overflow-hidden border border-line bg-bg"
                    >
                      <Image
                        src={src}
                        alt={`Photo ${i + 1}`}
                        fill
                        sizes="80px"
                        className="object-cover"
                        unoptimized
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        aria-label="Remove photo"
                        className="absolute right-0.5 top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 text-white"
                      >
                        <TbX size={12} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
              {photos.length < 6 && (
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 border border-line px-3 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:border-ink hover:text-ink">
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={onPhotoChange}
                    className="hidden"
                  />
                  Add photos
                </label>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-ink-muted transition-colors hover:text-ink"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSave}
              onClick={() =>
                onSave({ rating, title: title.trim() || undefined, body: body.trim(), photos })
              }
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-[#d4d4d4]"
            >
              Save changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
