"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuGroups = [
  {
    title: "Dashboard",
    links: [{ href: "/admin", label: "Overview" }],
  },
  {
    title: "Business Listings",
    links: [
      { href: "/admin/shops", label: "Business Listings List" },
      { href: "/admin/shops/new", label: "Add New Business Listing" },
    ],
  },
  {
    title: "Categories",
    links: [
      { href: "/admin/categories", label: "Categories List" },
      { href: "/admin/categories/new", label: "Add New Category" },
    ],
  },
  {
    title: "Markets",
    links: [
      { href: "/admin/markets", label: "Markets List" },
      { href: "/admin/markets/new", label: "Add New Market" },
    ],
  },
  {
    title: "Brands",
    links: [
      { href: "/admin/brands", label: "Brands List" },
      { href: "/admin/brands/new", label: "Add New Brand" },
    ],
  },
  {
    title: "Enquiries",
    links: [{ href: "/admin/enquiries", label: "Enquiries List" }],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 min-h-screen bg-slate-900 text-slate-200 p-5 flex flex-col justify-between">
      <div>
        <div className="mb-8 px-2">
          <p className="text-lg font-bold text-white">Bihar Mart</p>
          <p className="text-xs text-slate-400">Admin Panel</p>
        </div>
        <nav className="flex flex-col gap-6">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="px-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                {group.title}
              </p>
              <ul className="flex flex-col gap-1">
                {group.links.map((link) => {
                  const isActive = pathname === link.href;
                  return (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "bg-violet-600 text-white"
                            : "text-slate-300 hover:bg-slate-800 hover:text-white"
                        }`}
                      >
                        {link.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>
      <form action="/api/admin/logout" method="POST">
        <button
          type="submit"
          className="w-full rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 hover:text-white transition-colors"
        >
          Log out
        </button>
      </form>
    </aside>
  );
}
