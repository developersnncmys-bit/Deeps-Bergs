"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { TbStar, TbStarFilled, TbPencil, TbX } from "react-icons/tb";
import type { Product, Review } from "@/lib/types";
import {
  loadReviews,
  addReview,
  updateReview,
  findReviewForProduct,
} from "@/lib/reviews/storage";
import { useAuth } from "@/lib/auth";

export function ProductReviews({ product }: { product: Product }) {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);

  useEffect(() => {
    const refresh = () => setReviews(loadReviews().filter((r) => r.productId === product.id));
    refresh();
    window.addEventListener("dbf-reviews-changed", refresh);
    return () => window.removeEventListener("dbf-reviews-changed", refresh);
  }, [product.id]);

  const myReview = findReviewForProduct(product.id);

  // Aggregate from real submitted reviews only — falling back to the mock
  // product.rating/reviewCount made the header contradict the empty list.
  const avg =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;
  const count = reviews.length;

  return (
    <section className="border-t border-line bg-white px-6 py-10 lg:px-10 lg:py-14">
      <div className="mx-auto max-w-[1340px]">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-ink-muted">
              Customer reviews
            </p>
            <h2 className="mt-1 font-serif text-2xl text-ink sm:text-3xl">
              What people are saying
            </h2>
            <div className="mt-2 flex items-center gap-3">
              <StarRow value={Math.round(avg)} />
              <span className="text-sm text-ink-muted">
                {avg > 0 ? avg.toFixed(1) : "No ratings"} · {count}{" "}
                {count === 1 ? "review" : "reviews"}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setComposerOpen(true)}
            style={{ fontFamily: "var(--font-raleway)" }}
            className="inline-flex items-center gap-2 bg-ink px-5 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark"
          >
            <TbPencil size={14} />
            {myReview ? "Edit your review" : "Write a review"}
          </button>
        </header>

        {reviews.length > 0 ? (
          <ul className="mt-8 space-y-6 border-t border-line pt-6">
            {reviews.map((r) => (
              <li key={r.id}>
                <ReviewItem review={r} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-8 border-t border-line pt-6 text-sm text-ink-muted">
            No reviews yet. Be the first to share your take.
          </p>
        )}
      </div>

      {composerOpen && (
        <ReviewComposer
          product={product}
          existing={myReview}
          defaultAuthorName={user?.name ?? ""}
          onClose={() => setComposerOpen(false)}
        />
      )}
    </section>
  );
}

function ReviewItem({ review }: { review: Review }) {
  return (
    <article className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <StarRow value={review.rating} />
        <span className="text-sm font-semibold text-ink">
          {review.authorName || "Anonymous"}
        </span>
        <span className="text-xs text-ink-muted">· {formatDate(review.createdAt)}</span>
        {review.status === "pending" && (
          <span className="rounded-full bg-[#fff7ed] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#c2410c]">
            In moderation
          </span>
        )}
      </div>
      {review.title && <p className="font-semibold text-ink">{review.title}</p>}
      <p className="whitespace-pre-line text-sm text-ink-muted">{review.body}</p>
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
    </article>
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

function ReviewComposer({
  product,
  existing,
  defaultAuthorName,
  onClose,
}: {
  product: Product;
  existing?: Review;
  defaultAuthorName: string;
  onClose: () => void;
}) {
  const [rating, setRating] = useState<Review["rating"]>(existing?.rating ?? 5);
  const [title, setTitle] = useState(existing?.title ?? "");
  const [body, setBody] = useState(existing?.body ?? "");
  const [photos, setPhotos] = useState<string[]>(existing?.photos ?? []);
  const [authorName, setAuthorName] = useState(
    existing?.authorName ?? defaultAuthorName,
  );

  const canSave = body.trim().length >= 5 && authorName.trim().length > 0;

  const onPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    const dataUrls = await Promise.all(files.map(fileToDataUrl));
    setPhotos((prev) => [...prev, ...dataUrls].slice(0, 6));
    e.target.value = "";
  };

  const onSave = () => {
    if (!canSave) return;
    const payload = {
      rating,
      title: title.trim() || undefined,
      body: body.trim(),
      photos,
      authorName: authorName.trim(),
    };
    if (existing) {
      updateReview(existing.id, payload);
    } else {
      addReview({
        ...payload,
        productId: product.id,
        productName: product.name,
        productImage: product.images?.[0] ?? "",
      });
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={existing ? "Edit review" : "Write a review"}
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
        <div className="max-h-[85vh] overflow-y-auto p-6 sm:p-7">
          <h2 className="font-serif text-xl text-ink">
            {existing ? "Edit your review" : "Write a review"}
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            {product.name} · Reviews go through moderation before going live.
          </p>

          <div className="mt-5 space-y-4">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Your rating
              </span>
              <div className="mt-1">
                <StarRow value={rating} size={24} onChange={setRating} />
              </div>
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Your name
              </span>
              <input
                type="text"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                className="mt-1 w-full border border-line bg-white px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
                required
              />
            </label>

            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-ink-muted">
                Title (optional)
              </span>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="A quick headline for your review"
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
                rows={5}
                placeholder="Tell others what you loved, the fit, the fabric, how it felt to wear."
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
              onClick={onSave}
              style={{ fontFamily: "var(--font-raleway)" }}
              className="inline-flex items-center justify-center gap-2 bg-ink px-6 py-3 text-[12px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-[#d4d4d4]"
            >
              {existing ? "Save changes" : "Submit review"}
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
