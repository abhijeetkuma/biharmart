"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { containerClass } from "@/lib/siteUi";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Business Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/markets", label: "Markets" },
  { href: "/malls", label: "Malls & Complex" },
  { href: "/jobs", label: "Jobs" },
  { href: "/company", label: "Company" },
];

function SearchForm({ className }: { className?: string }) {
  const [value, setValue] = useState("");
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <form action="/search" method="GET" className={className}>
      <div
        className={`relative w-full rounded-full border bg-gray-50 transition-all duration-200 ${
          focused
            ? "border-black bg-white shadow-md ring-2 ring-black/10 scale-[1.02]"
            : "border-gray-300 hover:border-gray-400 hover:bg-white"
        }`}
      >
        <svg
          className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transition-colors duration-200 ${
            focused ? "text-black" : "text-gray-400"
          }`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.35-4.35m1.35-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          ref={inputRef}
          type="text"
          name="q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoComplete="off"
          placeholder="Search business listings, categories, markets..."
          className="w-full rounded-full bg-transparent py-2 pl-9 pr-8 text-sm focus:outline-none"
        />
        {value && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setValue("");
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded-full text-gray-400 transition-colors hover:bg-gray-200 hover:text-black"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </form>
  );
}

function AccountLinks({
  onNavigate,
  variant,
}: {
  onNavigate?: () => void;
  variant: "desktop" | "mobile";
}) {
  const pathname = usePathname();
  const [account, setAccount] = useState<{ loggedIn: boolean; name?: string } | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => res.json())
      .then(setAccount)
      .catch(() => setAccount({ loggedIn: false }));
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  if (!account) return null;

  function closeAll() {
    setMenuOpen(false);
    onNavigate?.();
  }

  if (account.loggedIn) {
    const isDashboardActive =
      (pathname === "/dashboard" || pathname?.startsWith("/dashboard/")) && !pathname?.startsWith("/dashboard/jobs");
    const isJobsActive = pathname?.startsWith("/dashboard/jobs");

    const links = (
      <>
        <Link
          href="/dashboard"
          onClick={closeAll}
          className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            isDashboardActive ? "bg-black text-white" : "text-gray-600 hover:bg-gray-100 hover:text-black"
          }`}
        >
          My Business Listings
        </Link>
        <Link
          href="/dashboard/jobs"
          onClick={closeAll}
          className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            isJobsActive ? "bg-black text-white" : "text-gray-600 hover:bg-gray-100 hover:text-black"
          }`}
        >
          My Job Posts
        </Link>
        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-black"
          >
            Logout
          </button>
        </form>
      </>
    );

    if (variant === "mobile") {
      return (
        <div className="flex flex-col border-t border-gray-200 mt-2 pt-2">
          <p className="px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-gray-400">
            {account.name ?? "My Account"}
          </p>
          {links}
        </div>
      );
    }

    return (
      <div className="relative ml-2" ref={menuRef}>
        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-expanded={menuOpen}
          className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-black text-xs font-semibold text-white">
            {(account.name ?? "?").charAt(0).toUpperCase()}
          </span>
          <span className="max-w-40 truncate">{account.name}</span>
          <svg
            className={`h-4 w-4 shrink-0 text-gray-400 transition-transform duration-200 ${menuOpen ? "rotate-180" : ""}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {menuOpen && (
          <div className="absolute right-0 mt-2 w-56 rounded-lg border border-gray-200 bg-white p-1.5 shadow-lg">
            {links}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={variant === "mobile" ? "flex flex-col border-t border-gray-200 mt-2 pt-2" : "flex items-center gap-1 ml-2"}>
      <Link
        href="/login"
        onClick={onNavigate}
        className="rounded-lg px-3 py-2 text-sm font-medium text-gray-600 hover:text-black"
      >
        Login
      </Link>
      <Link
        href="/register"
        onClick={onNavigate}
        className="rounded-lg bg-black px-3 py-2 text-sm font-medium text-white hover:bg-gray-800"
      >
        Register
      </Link>
    </div>
  );
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-gray-200">
      <div className={`${containerClass} flex items-center gap-4 h-16`}>
        <Link href="/" className="flex items-center gap-2 shrink-0" onClick={() => setOpen(false)}>
          <Image src="/logo.png" alt="Bihar Mart" width={140} height={58} className="h-8 w-auto" priority />
        </Link>

        <SearchForm className="hidden md:block flex-1 max-w-md" />

        <div className="hidden md:flex items-center gap-1 ml-auto">
          <ul className="flex items-center gap-1">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                      isActive ? "bg-gray-100 text-black" : "text-gray-600 hover:text-black"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <AccountLinks variant="desktop" />
        </div>

        <button
          type="button"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="md:hidden inline-flex items-center justify-center rounded-lg p-2 text-black hover:bg-gray-100"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-gray-200 px-4 py-2">
          <SearchForm className="py-2" />
          <ul className="flex flex-col">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                      isActive ? "bg-gray-100 text-black" : "text-gray-600 hover:bg-gray-100 hover:text-black"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <AccountLinks onNavigate={() => setOpen(false)} variant="mobile" />
        </div>
      )}
    </header>
  );
}
