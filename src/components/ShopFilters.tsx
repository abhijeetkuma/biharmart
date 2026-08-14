"use client";

import Link from "next/link";
import { useState } from "react";
import { cardClass, inputClass, primaryButtonClass, secondaryButtonClass } from "@/lib/siteUi";

type Category = { id: number; name: string };
type Market = { id: number; name: string };
type Mall = { id: number; name: string };

type FilterValues = {
  category?: string;
  market?: string;
  mall?: string;
  pincode?: string;
  area?: string;
  landmark?: string;
};

export default function ShopFilters({
  categories,
  markets,
  malls,
  values,
  hasFilters,
}: {
  categories: Category[];
  markets: Market[];
  malls: Mall[];
  values: FilterValues;
  hasFilters: boolean;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-8">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className={`${secondaryButtonClass} w-full justify-between lg:hidden`}
      >
        <span className="flex items-center gap-2">
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M3 4h18M6 8h12M9 12h6M11 16h2"
            />
          </svg>
          Filters
          {hasFilters && <span className="h-1.5 w-1.5 rounded-full bg-black" />}
        </span>
        <svg
          className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <form
        action="/shops"
        method="GET"
        className={`${cardClass} ${open ? "grid" : "hidden"} mt-3 grid-cols-1 items-end gap-4 p-5 sm:grid-cols-2 lg:mt-0 lg:grid lg:grid-cols-6`}
      >
        <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
          Category
          <select name="category" defaultValue={values.category ?? ""} className={inputClass}>
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
          Market
          <select name="market" defaultValue={values.market ?? ""} className={inputClass}>
            <option value="">All Markets</option>
            {markets.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
          Mall / Complex
          <select name="mall" defaultValue={values.mall ?? ""} className={inputClass}>
            <option value="">All Malls</option>
            {malls.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
          Pincode
          <input name="pincode" defaultValue={values.pincode} placeholder="800001" className={inputClass} />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
          Area
          <input name="area" defaultValue={values.area} placeholder="Boring Road" className={inputClass} />
        </label>

        <label className="flex flex-col gap-1.5 text-sm font-medium text-gray-700">
          Landmark
          <input name="landmark" defaultValue={values.landmark} placeholder="City Mall" className={inputClass} />
        </label>

        <div className="flex gap-2 sm:col-span-2 lg:col-span-6">
          <button type="submit" className={`${primaryButtonClass} flex-1 sm:flex-none`}>
            Apply Filters
          </button>
          {hasFilters && (
            <Link href="/shops" className={`${secondaryButtonClass} flex-1 text-center sm:flex-none`}>
              Clear Filters
            </Link>
          )}
        </div>
      </form>
    </div>
  );
}
