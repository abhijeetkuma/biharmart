"use client";

import { useRef, useState } from "react";
import { cardClass } from "@/lib/siteUi";

export type ShopDetailTabsData = {
  description: string | null;
  category_name: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  pincode: string | null;
  phone: string | null;
  email: string | null;
  openingTime: string | null;
  closingTime: string | null;
  daysOpen: string | null;
};

const TABS = ["Details", "Location", "Contact", "Hours"] as const;
type Tab = (typeof TABS)[number];

export default function ShopDetailTabs({ shop }: { shop: ShopDetailTabsData }) {
  const [active, setActive] = useState<Tab>("Details");
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const locationText = [shop.address, shop.city, shop.state, shop.pincode].filter(Boolean).join(", ");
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
      <div role="tablist" aria-label="Shop details" className="flex border-b border-gray-200 overflow-x-auto">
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
          {shop.category_name && (
            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500 mb-2">
              {shop.category_name}
            </p>
          )}
          <p className="text-sm text-black leading-relaxed">
            {shop.description || "No details added yet."}
          </p>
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
          {shop.phone || shop.email ? (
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
            </div>
          ) : (
            <p className="text-sm text-black">No contact details added yet.</p>
          )}
        </div>

        <div role="tabpanel" id="panel-Hours" aria-labelledby="tab-Hours" hidden={active !== "Hours"}>
          {shop.openingTime || shop.closingTime || shop.daysOpen ? (
            <div className="flex flex-col gap-2">
              {(shop.openingTime || shop.closingTime) && (
                <p className="text-sm text-black">
                  {shop.openingTime ?? "-"} - {shop.closingTime ?? "-"}
                </p>
              )}
              {shop.daysOpen && <p className="text-sm text-black">{shop.daysOpen}</p>}
            </div>
          ) : (
            <p className="text-sm text-black">No hours added yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
