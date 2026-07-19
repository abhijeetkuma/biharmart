"use client";

import { useEffect } from "react";

export default function ShopViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const url = `/api/shops/${encodeURIComponent(slug)}/view`;
    if (navigator.sendBeacon) {
      navigator.sendBeacon(url);
    } else {
      fetch(url, { method: "POST", keepalive: true }).catch(() => {});
    }
  }, [slug]);

  return null;
}
