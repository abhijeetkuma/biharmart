"use client";

import { useState } from "react";
import { inputClass, labelClass, primaryButtonClass } from "@/lib/siteUi";
import { StarIcon } from "@/components/icons";

export default function ReviewForm({ slug }: { slug: string }) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }
    setStatus("submitting");
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);
    formData.set("rating", String(rating));

    try {
      const res = await fetch(`/api/listings/${encodeURIComponent(slug)}/reviews`, {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Something went wrong. Please try again.");
        setStatus("error");
        return;
      }
      form.reset();
      setRating(0);
      setStatus("sent");
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  if (status === "sent") {
    return (
      <p className="rounded-md bg-gray-50 px-3 py-2 text-sm text-black">
        Thanks for your review! It will appear here once approved.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>}
      <div>
        <span className={labelClass}>Your rating</span>
        <div className="mt-1 flex items-center gap-1" onMouseLeave={() => setHoverRating(0)}>
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoverRating(star)}
              aria-label={`${star} star${star === 1 ? "" : "s"}`}
              className="p-0.5"
            >
              <StarIcon
                filled={star <= (hoverRating || rating)}
                className={`h-6 w-6 ${star <= (hoverRating || rating) ? "text-amber-500" : "text-gray-300"}`}
              />
            </button>
          ))}
        </div>
      </div>
      <label className={labelClass}>
        Your review (optional)
        <textarea name="comment" rows={3} className={inputClass} />
      </label>
      <button
        type="submit"
        disabled={status === "submitting"}
        className={`${primaryButtonClass} self-start disabled:opacity-60`}
      >
        {status === "submitting" ? "Submitting..." : "Submit Review"}
      </button>
    </form>
  );
}
