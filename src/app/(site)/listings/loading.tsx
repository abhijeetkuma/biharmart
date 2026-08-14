import { cardClass, containerClass } from "@/lib/siteUi";

function ListingCardSkeleton() {
  return (
    <div className={`${cardClass} overflow-hidden flex flex-col animate-pulse`}>
      <div className="h-44 w-full bg-gray-200" />
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="h-5 w-2/3 rounded bg-gray-200" />
          <div className="h-5 w-16 rounded-full bg-gray-200" />
        </div>
        <div className="h-4 w-full rounded bg-gray-200" />
        <div className="h-4 w-4/5 rounded bg-gray-200" />
        <div className="mt-auto pt-2 flex flex-col gap-1.5">
          <div className="h-4 w-3/4 rounded bg-gray-200" />
          <div className="h-4 w-1/2 rounded bg-gray-200" />
        </div>
        <div className="h-9 w-full rounded-lg bg-gray-200 mt-1" />
      </div>
    </div>
  );
}

export default function ListingsLoading() {
  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="mb-8 animate-pulse">
        <div className="h-9 w-72 rounded bg-gray-200" />
        <div className="h-4 w-40 rounded bg-gray-200 mt-2" />
      </div>

      <div className={`${cardClass} mb-8 p-5 animate-pulse hidden lg:grid grid-cols-5 gap-4 items-end`}>
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-10 rounded bg-gray-200" />
        ))}
      </div>

      <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <ListingCardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
