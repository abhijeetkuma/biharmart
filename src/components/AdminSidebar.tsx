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
      { href: "/admin/listings", label: "Business Listings List" },
      { href: "/admin/listings/new", label: "Add New Business Listing" },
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
    title: "Malls / Complex",
    links: [
      { href: "/admin/malls", label: "Malls List" },
      { href: "/admin/malls/new", label: "Add New Mall" },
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
  {
    title: "Reviews",
    links: [{ href: "/admin/reviews", label: "Reviews List" }],
  },
  {
    title: "Search Logs",
    links: [{ href: "/admin/search-logs", label: "Search Logs List" }],
  },
  {
    title: "Advertisements",
    links: [
      { href: "/admin/advertisements", label: "Advertisements List" },
      { href: "/admin/advertisements/new", label: "Add New Advertisement" },
    ],
  },
  {
    title: "Jobs",
    links: [{ href: "/admin/jobs", label: "Jobs List" }],
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-64 shrink-0 min-h-screen bg-admin-surface border-r border-admin-border text-admin-ink-muted p-5 flex flex-col justify-between font-sans">
      <div>
        <div className="mb-8 px-2">
          <p className="text-lg font-semibold tracking-tight text-admin-ink">Bihar Mart</p>
          <p className="text-xs text-admin-ink-subtle">Admin Panel</p>
        </div>
        <nav className="flex flex-col gap-6">
          {menuGroups.map((group) => (
            <div key={group.title}>
              <p className="px-2 text-xs font-semibold uppercase tracking-wider text-admin-ink-subtle mb-2">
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
                            ? "bg-admin-accent text-white"
                            : "text-admin-ink-muted hover:bg-admin-bg hover:text-admin-ink"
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
          className="w-full rounded-lg border border-admin-border px-4 py-2 text-sm font-medium text-admin-ink-muted hover:bg-admin-bg hover:text-admin-ink transition-colors"
        >
          Log out
        </button>
      </form>
    </aside>
  );
}
