"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { cardClass, inputClass, labelClass, primaryButtonClass } from "@/lib/siteUi";

export default function EnquiryModal({
  slug,
  listingName,
  buttonClassName,
}: {
  slug: string;
  listingName?: string;
  buttonClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "sent" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  function openModal(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  }

  function closeModal(e?: React.MouseEvent) {
    e?.preventDefault();
    e?.stopPropagation();
    setOpen(false);
    setStatus("idle");
    setError(null);
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = e.currentTarget;
    const formData = new FormData(form);

    try {
      const res = await fetch(`/api/listings/${encodeURIComponent(slug)}/enquiry`, {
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
      setStatus("sent");
    } catch {
      setError("Something went wrong. Please try again.");
      setStatus("error");
    }
  }

  return (
    <>
      <button type="button" onClick={openModal} className={buttonClassName ?? primaryButtonClass}>
        Send Enquiry
      </button>

      {open &&
        createPortal(
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={closeModal}
          >
            <div
              className={`${cardClass} w-full max-w-md max-h-[90vh] overflow-y-auto p-6 relative`}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close"
                className="absolute right-4 top-4 text-gray-400 hover:text-black text-lg leading-none"
              >
                &times;
              </button>

              {status === "sent" ? (
                <div className="py-6 text-center">
                  <p className="text-sm font-medium text-black">
                    Thanks for your enquiry! The business owner will get in touch once it&apos;s reviewed.
                  </p>
                  <button type="button" onClick={closeModal} className={`${primaryButtonClass} mt-4`}>
                    Close
                  </button>
                </div>
              ) : (
                <>
                  <h2 className="text-lg font-semibold text-black mb-4 pr-6">
                    Send an Enquiry{listingName ? ` to ${listingName}` : ""}
                  </h2>
                  <form onSubmit={onSubmit} className="flex flex-col gap-4">
                    {error && (
                      <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</p>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <label className={labelClass}>
                        Name
                        <input name="name" required className={inputClass} />
                      </label>
                      <label className={labelClass}>
                        Email
                        <input name="email" type="email" required className={inputClass} />
                      </label>
                      <label className={labelClass}>
                        Mobile No.
                        <input name="mobile" type="tel" required className={inputClass} />
                      </label>
                      <label className={labelClass}>
                        City
                        <input name="city" className={inputClass} />
                      </label>
                    </div>
                    <label className={labelClass}>
                      Comment
                      <textarea name="comment" rows={4} className={inputClass} />
                    </label>
                    <button
                      type="submit"
                      disabled={status === "submitting"}
                      className={`${primaryButtonClass} self-start disabled:opacity-60`}
                    >
                      {status === "submitting" ? "Sending..." : "Send Enquiry"}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
