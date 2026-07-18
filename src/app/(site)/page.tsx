import Link from "next/link";
import { containerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/siteUi";

const links = [
  { href: "/shops", label: "Browse Shops", description: "Find shops near you" },
  { href: "/categories", label: "Browse Categories", description: "Explore by category" },
  { href: "/company", label: "Company", description: "About Bihar Mart" },
];

export default function Home() {
  return (
    <div className={`${containerClass} py-16 sm:py-24 flex flex-col items-center text-center gap-6`}>
      <span className="inline-flex items-center rounded-full bg-gray-100 border border-gray-200 px-3 py-1 text-xs font-medium text-black">
        Bihar&apos;s local business directory
      </span>
      <h1 className="text-4xl sm:text-5xl font-bold tracking-tight max-w-2xl text-black">Bihar Mart</h1>
      <p className="text-base sm:text-lg text-black max-w-xl">
        Discover shops, offices and companies across Bihar — all in one place.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 mt-2 w-full sm:w-auto">
        <Link href="/shops" className={`${primaryButtonClass} w-full sm:w-auto`}>
          Browse Shops
        </Link>
        <Link href="/categories" className={`${secondaryButtonClass} w-full sm:w-auto`}>
          Browse Categories
        </Link>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-3 w-full max-w-3xl text-left">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-xl border border-gray-200 bg-white p-5 hover:border-gray-400 hover:shadow-sm transition-all"
          >
            <p className="font-semibold text-black">{link.label}</p>
            <p className="text-sm text-gray-600 mt-1">{link.description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
