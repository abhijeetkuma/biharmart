"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { badgeClass, cardClass } from "@/lib/siteUi";
import { splitServices, WEEKDAYS, type ListingHours } from "@/lib/weekdays";
import { MapPinIcon, PhoneIcon, MailIcon, GlobeIcon } from "@/components/icons";

export type ListingDetailTabsData = {
  description: string | null;
  briefDescription: string | null;
  services: string | null;
  contactPerson: string | null;
  categories: { id: number; name: string }[];
  address: string | null;
  area: string | null;
  landmark: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  hours: ListingHours[];
  brands: { id: number; name: string }[];
};

function formatHourTime(value: string | null) {
  return value ? value.slice(0, 5) : null;
}

const TABS = ["Details", "Location", "Contact", "Hours", "Reviews"] as const;
type Tab = (typeof TABS)[number];

export default function ListingDetailTabs({ listing, reviews }: { listing: ListingDetailTabsData; reviews: ReactNode }) {
  const [active, setActive] = useState<Tab>("Details");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const hasHoursData = listing.hours.some((h) => h.is_closed || h.opens_at || h.closes_at);

  const locationText = [listing.address, listing.area, listing.landmark, listing.city, listing.state, listing.pincode]
    .filter(Boolean)
    .join(", ");
  const mapsHref = locationText
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationText)}`
    : null;

  const locationParts: { text: string; href?: string }[] = [
    listing.address ? { text: listing.address } : null,
    listing.area ? { text: listing.area, href: `/listings?area=${encodeURIComponent(listing.area)}` } : null,
    listing.landmark ? { text: listing.landmark } : null,
    listing.city ? { text: listing.city } : null,
    listing.state ? { text: listing.state } : null,
    listing.pincode ? { text: listing.pincode, href: `/listings?pincode=${encodeURIComponent(listing.pincode)}` } : null,
  ].filter((part): part is { text: string; href?: string } => part !== null);

  function onKeyDown(e: React.KeyboardEvent) {
    const currentIndex = TABS.indexOf(active);
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight") nextIndex = (currentIndex + 1) % TABS.length;
    if (e.key === "ArrowLeft") nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    if (nextIndex !== null) {
      e.preventDefault();
      const nextTab = TABS[nextIndex];
      setActive(nextTab);
      tabRefs.current[nextTab]?.focus();
    }
  }

  return (
    <div className={`${cardClass} mt-8 overflow-hidden`}>
      <div role="tablist" aria-label="Business listing details" className="flex border-b border-gray-200 overflow-x-auto">
        {TABS.map((tab) => {
          const isActive = tab === active;
          return (
            <button
              key={tab}
              ref={(el) => {
                tabRefs.current[tab] = el;
              }}
              role="tab"
              id={`tab-${tab}`}
              aria-selected={isActive}
              aria-controls={`panel-${tab}`}
              tabIndex={isActive ? 0 : -1}
              type="button"
              onClick={() => setActive(tab)}
              onKeyDown={onKeyDown}
              className={`shrink-0 px-4 sm:px-5 py-3 text-sm font-semibold border-b-2 transition-colors ${
                isActive
                  ? "border-black text-black"
                  : "border-transparent text-gray-500 hover:text-black hover:border-gray-300"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      <div className="p-5">
        <div
          role="tabpanel"
          id="panel-Details"
          aria-labelledby="tab-Details"
          hidden={active !== "Details"}
        >
          {listing.categories.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {listing.categories.map((category) => (
                <Link
                  key={category.id}
                  href={`/listings?category=${category.id}`}
                  className={`${badgeClass} hover:bg-gray-200 transition-colors`}
                >
                  {category.name}
                </Link>
              ))}
            </div>
          )}
          {listing.briefDescription && (
            <p className="mb-3 text-sm font-medium text-black leading-relaxed">{listing.briefDescription}</p>
          )}
          {listing.description ? (
            <div
              className="text-sm text-black leading-relaxed [&_p]:mb-2 [&_p:last-child]:mb-0 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-gray-300 [&_blockquote]:pl-3 [&_blockquote]:text-gray-600"
              dangerouslySetInnerHTML={{ __html: listing.description }}
            />
          ) : (
            <p className="text-sm text-black">No details added yet.</p>
          )}
          {splitServices(listing.services).length > 0 && (
            <div className="mt-4">
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-gray-500">Services</h3>
              <ul className="list-disc pl-5 text-sm text-black leading-relaxed">
                {splitServices(listing.services).map((service) => (
                  <li key={service}>{service}</li>
                ))}
              </ul>
            </div>
          )}
          {listing.brands.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {listing.brands.map((brand) => (
                <span key={brand.id} className={badgeClass}>
                  {brand.name}
                </span>
              ))}
            </div>
          )}
        </div>

        <div
          role="tabpanel"
          id="panel-Location"
          aria-labelledby="tab-Location"
          hidden={active !== "Location"}
        >
          <p className="flex items-start gap-2 text-sm text-black leading-relaxed">
            {locationParts.length > 0 && <MapPinIcon className="h-4 w-4 mt-0.5 shrink-0 text-gray-500" />}
            {locationParts.length > 0 ? (
              <span>
                {locationParts.map((part, i) => (
                  <span key={i}>
                    {part.href ? (
                      <Link href={part.href} className="font-medium text-black underline hover:no-underline">
                        {part.text}
                      </Link>
                    ) : (
                      part.text
                    )}
                    {i < locationParts.length - 1 && ", "}
                  </span>
                ))}
              </span>
            ) : (
              "No location added yet."
            )}
          </p>
          {mapsHref && (
            <a
              href={mapsHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 inline-flex items-center text-sm font-medium text-black hover:underline"
            >
              Get Directions &rarr;
            </a>
          )}
        </div>

        <div
          role="tabpanel"
          id="panel-Contact"
          aria-labelledby="tab-Contact"
          hidden={active !== "Contact"}
        >
          {listing.contactPerson || listing.phone || listing.email || listing.website ? (
            <div className="flex flex-col gap-2">
              {listing.contactPerson && (
                <p className="text-sm text-black">
                  <span className="text-gray-500">Contact Person: </span>
                  {listing.contactPerson}
                </p>
              )}
              {listing.phone && (
                <a href={`tel:${listing.phone}`} className="flex items-center gap-2 text-sm text-black hover:underline w-fit">
                  <PhoneIcon className="h-4 w-4 shrink-0 text-gray-500" />
                  {listing.phone}
                </a>
              )}
              {listing.email && (
                <a href={`mailto:${listing.email}`} className="flex items-center gap-2 text-sm text-black hover:underline w-fit">
                  <MailIcon className="h-4 w-4 shrink-0 text-gray-500" />
                  {listing.email}
                </a>
              )}
              {listing.website && (
                <a
                  href={listing.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-sm text-black hover:underline w-fit"
                >
                  <GlobeIcon className="h-4 w-4 shrink-0 text-gray-500" />
                  {listing.website}
                </a>
              )}
            </div>
          ) : (
            <p className="text-sm text-black">No contact details added yet.</p>
          )}
        </div>

        <div role="tabpanel" id="panel-Hours" aria-labelledby="tab-Hours" hidden={active !== "Hours"}>
          {hasHoursData ? (
            <div className="flex flex-col gap-1.5">
              {WEEKDAYS.map((day) => {
                const dayHours = listing.hours.find((h) => h.day_of_week === day.value);
                const opens = formatHourTime(dayHours?.opens_at ?? null);
                const closes = formatHourTime(dayHours?.closes_at ?? null);
                return (
                  <div key={day.value} className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">{day.label}</span>
                    <span className="text-black font-medium">
                      {dayHours?.is_closed || (!opens && !closes) ? "Closed" : `${opens ?? "-"} - ${closes ?? "-"}`}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-sm text-black">Data not available</p>
          )}
        </div>

        <div role="tabpanel" id="panel-Reviews" aria-labelledby="tab-Reviews" hidden={active !== "Reviews"}>
          {reviews}
        </div>
      </div>
    </div>
  );
}
