"use client";

import { useEffect } from "react";

export default function JobViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const url = `/api/jobs/${encodeURIComponent(slug)}/view`;
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url);
    } else {
      fetch(url, { method: "POST", keepalive: true }).catch(() => {});
    }
  }, [slug]);

  return null;
}
