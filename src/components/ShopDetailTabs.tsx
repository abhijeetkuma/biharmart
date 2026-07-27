"use client";

import { useRef, useState } from "react";
import { badgeClass, cardClass } from "@/lib/siteUi";
import { WEEKDAYS, type ShopHours } from "@/lib/weekdays";

export type ShopDetailTabsData = {
  description: string | null;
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
  hours: ShopHours[];
  brands: { id: number; name: string }[];
};

function formatHourTime(value: string | null) {
  return value ? value.slice(0, 5) : null;
}

const TABS = ["Details", "Location", "Contact", "Hours"] as const;
type Tab = (typeof TABS)[number];

export default function ShopDetailTabs({ shop }: { shop: ShopDetailTabsData }) {
  const [active, setActive] = useState<Tab>("Details");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const locationText = [shop.address, shop.area, shop.landmark, shop.city, shop.state, shop.pincode]
    .filter(Boolean)
    .join(", ");
  const mapsHref = locationText
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(locationText)}`
    : null;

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
          {shop.categories.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {shop.categories.map((category) => (
                <span key={category.id} className={badgeClass}>
                  {category.name}
                </span>
              ))}
            </div>
          )}
          <p className="text-sm text-black leading-relaxed">
            {shop.description || "No details added yet."}
          </p>
          {shop.brands.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {shop.brands.map((brand) => (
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
          <p className="text-sm text-black leading-relaxed">{locationText || "No location added yet."}</p>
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
          {shop.phone || shop.email || shop.website ? (
            <div className="flex flex-col gap-2">
              {shop.phone && (
                <a href={`tel:${shop.phone}`} className="text-sm text-black hover:underline w-fit">
                  {shop.phone}
                </a>
              )}
              {shop.email && (
                <a href={`mailto:${shop.email}`} className="text-sm text-black hover:underline w-fit">
                  {shop.email}
                </a>
              )}
              {shop.website && (
                <a
                  href={shop.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-black hover:underline w-fit"
                >
                  {shop.website}
                </a>
              )}
            </div>
          ) : (
            <p className="text-sm text-black">No contact details added yet.</p>
          )}
        </div>

        <div role="tabpanel" id="panel-Hours" aria-labelledby="tab-Hours" hidden={active !== "Hours"}>
          {shop.hours.length > 0 ? (
            <div className="flex flex-col gap-1.5">
              {WEEKDAYS.map((day) => {
                const dayHours = shop.hours.find((h) => h.day_of_week === day.value);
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
            <p className="text-sm text-black">No hours added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
