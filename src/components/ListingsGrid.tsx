"use client";

import { useEffect, useRef, useState } from "react";
import ListingCard, { type ListingCardData } from "@/components/ListingCard";
import type { ListingsFilters } from "@/lib/listings";

const PAGE_SIZE = 30;

export default function ListingsGrid({
  initialListings,
  initialHasMore,
  filters,
}: {
  initialListings: ListingCardData[];
  initialHasMore: boolean;
  filters: ListingsFilters;
}) {
  const [listings, setListings] = useState(initialListings);
  const [offset, setOffset] = useState(initialListings.length);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const offsetRef = useRef(offset);
  offsetRef.current = offset;

  useEffect(() => {
    setListings(initialListings);
    setOffset(initialListings.length);
    setHasMore(initialHasMore);
  }, [initialListings, initialHasMore]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loadingRef.current) {
          loadingRef.current = true;
          setLoading(true);
          loadMore(offsetRef.current).finally(() => {
            loadingRef.current = false;
            setLoading(false);
          });
        }
      },
      { rootMargin: "200px" }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasMore, offset, filters]);

  async function loadMore(currentOffset: number) {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value) params.set(key, value);
    }
    params.set("limit", String(PAGE_SIZE));
    params.set("offset", String(currentOffset));

    const res = await fetch(`/api/listings?${params.toString()}`);
    const data: { listings: ListingCardData[]; hasMore: boolean } = await res.json();
    setListings((prev) => [...prev, ...data.listings]);
    setOffset((prev) => prev + data.listings.length);
    setHasMore(data.hasMore);
  }

  return (
    <>
      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </div>

      {hasMore && (
        <div ref={sentinelRef} className="h-10 flex items-center justify-center mt-6">
          {loading && <span className="text-sm text-gray-500">Loading more…</span>}
        </div>
      )}
    </>
  );
}
