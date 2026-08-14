import Link from "next/link";
import { badgeClass, cardClass, secondaryButtonClass } from "@/lib/siteUi";
import { MapPinIcon, PhoneIcon } from "@/components/icons";
import EnquiryModal from "@/components/EnquiryModal";

// Local, dependency-free tag stripper for the plain-text preview below — this component
// is rendered from the client-side ListingsGrid, so it must not pull in server-only modules
// (lib/listings.ts imports the pg driver / node fs, which can't be bundled for the browser).
function stripHtmlPreview(html: string | null): string | null {
  if (!html) return null;
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text ? text : null;
}

export type ListingCardData = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  phone: string | null;
  category_names: string | null;
  primary_image: string | null;
};

export default function ListingCard({ listing }: { listing: ListingCardData }) {
  return (
    <Link
      href={`/listings/${listing.slug}`}
      className={`${cardClass} overflow-hidden flex flex-col hover:shadow-md hover:border-gray-400 transition-all`}
    >
      {listing.primary_image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={listing.primary_image} alt={listing.name} className="h-44 w-full object-cover" />
      ) : (
        <div className="h-44 w-full bg-gray-100" />
      )}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h2 className="business-listing-title font-semibold text-lg leading-snug">{listing.name}</h2>
          {listing.category_names && <span className={`${badgeClass} shrink-0`}>{listing.category_names}</span>}
        </div>
        {listing.description && (
          <p className="text-sm text-gray-600 line-clamp-2">{stripHtmlPreview(listing.description)}</p>
        )}
        <div className="mt-auto pt-2 flex flex-col gap-0.5">
          {(listing.address || listing.city) && (
            <p className="flex items-start gap-1.5 text-sm text-gray-600">
              <MapPinIcon className="h-4 w-4 mt-0.5 shrink-0 text-gray-400" />
              {[listing.address, listing.city, listing.state].filter(Boolean).join(", ")}
            </p>
          )}
          {listing.phone && (
            <p className="flex items-center gap-1.5 text-sm text-gray-600">
              <PhoneIcon className="h-4 w-4 shrink-0 text-gray-400" />
              {listing.phone}
            </p>
          )}
        </div>
        <EnquiryModal
          slug={listing.slug}
          listingName={listing.name}
          buttonClassName={`${secondaryButtonClass} w-full mt-1`}
        />
      </div>
    </Link>
  );
}
