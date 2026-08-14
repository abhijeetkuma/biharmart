import Link from "next/link";
import { badgeClass, cardClass, secondaryButtonClass } from "@/lib/siteUi";
import { MapPinIcon, PhoneIcon } from "@/components/icons";
import EnquiryModal from "@/components/EnquiryModal";

// Local, dependency-free tag stripper for the plain-text preview below — this component
// is rendered from the client-side ShopsGrid, so it must not pull in server-only modules
// (lib/shops.ts imports the pg driver / node fs, which can't be bundled for the browser).
function stripHtmlPreview(html: string | null): string | null {
  if (!html) return null;
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  return text ? text : null;
}

export type ShopCardData = {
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

export default function ShopCard({ shop }: { shop: ShopCardData }) {
  return (
    <Link
      href={`/shops/${shop.slug}`}
      className={`${cardClass} overflow-hidden flex flex-col hover:shadow-md hover:border-gray-400 transition-all`}
    >
      {shop.primary_image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={shop.primary_image} alt={shop.name} className="h-44 w-full object-cover" />
      ) : (
        <div className="h-44 w-full bg-gray-100" />
      )}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <div className="flex items-start justify-between gap-2">
          <h2 className="business-listing-title font-semibold text-lg leading-snug">{shop.name}</h2>
          {shop.category_names && <span className={`${badgeClass} shrink-0`}>{shop.category_names}</span>}
        </div>
        {shop.description && (
          <p className="text-sm text-gray-600 line-clamp-2">{stripHtmlPreview(shop.description)}</p>
        )}
        <div className="mt-auto pt-2 flex flex-col gap-0.5">
          {(shop.address || shop.city) && (
            <p className="flex items-start gap-1.5 text-sm text-gray-600">
              <MapPinIcon className="h-4 w-4 mt-0.5 shrink-0 text-gray-400" />
              {[shop.address, shop.city, shop.state].filter(Boolean).join(", ")}
            </p>
          )}
          {shop.phone && (
            <p className="flex items-center gap-1.5 text-sm text-gray-600">
              <PhoneIcon className="h-4 w-4 shrink-0 text-gray-400" />
              {shop.phone}
            </p>
          )}
        </div>
        <EnquiryModal
          slug={shop.slug}
          shopName={shop.name}
          buttonClassName={`${secondaryButtonClass} w-full mt-1`}
        />
      </div>
    </Link>
  );
}
