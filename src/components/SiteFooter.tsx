import Link from "next/link";
import { containerClass } from "@/lib/siteUi";
import connectionPool from "../../db";

type NamedSlug = { id: number; name: string; slug: string };

const CONTACT_EMAIL = "biharmart@gmail.com";

const QUICK_LINKS = [
  { href: "/", label: "Home" },
  { href: "/listings", label: "Listings" },
  { href: "/categories", label: "Categories" },
  { href: "/markets", label: "Markets" },
  { href: "/malls", label: "Malls" },
  { href: "/jobs", label: "Jobs" },
];

function FooterLinkColumn({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  if (links.length === 0) return null;
  return (
    <div>
      <p className="text-sm font-semibold text-black">{title}</p>
      <ul className="mt-2 space-y-1.5">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-gray-600 hover:text-black hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default async function SiteFooter() {
  const [categoriesResult, marketsResult, mallsResult] = await Promise.all([
    connectionPool.query("select id, name, slug from categories where status = 'A' order by name limit 12"),
    connectionPool.query("select id, name, slug from markets where status = 'A' order by name limit 12"),
    connectionPool.query("select id, name, slug from malls where status = 'A' order by name limit 12"),
  ]);
  const categories: NamedSlug[] = categoriesResult.rows;
  const markets: NamedSlug[] = marketsResult.rows;
  const malls: NamedSlug[] = mallsResult.rows;

  return (
    <footer className="border-t border-gray-200 bg-gray-50 mt-16">
      <div className={`${containerClass} py-10 grid grid-cols-2 gap-8 sm:grid-cols-3 lg:grid-cols-5`}>
        <div className="col-span-2 sm:col-span-3 lg:col-span-1">
          <p className="text-sm font-semibold text-black">Bihar Mart</p>
          <p className="mt-2 text-sm text-gray-600">
            Directory of business listings, offices and companies across Bihar.
          </p>
          <p className="mt-4 text-sm font-semibold text-black">Contact</p>
          <a href={`mailto:${CONTACT_EMAIL}`} className="mt-1 block text-sm text-gray-600 hover:text-black hover:underline">
            {CONTACT_EMAIL}
          </a>
        </div>

        <FooterLinkColumn title="Quick Links" links={QUICK_LINKS} />
        <FooterLinkColumn
          title="Categories"
          links={categories.map((c) => ({ href: `/categories/${c.slug}`, label: c.name }))}
        />
        <FooterLinkColumn
          title="Markets"
          links={markets.map((m) => ({ href: `/markets/${m.slug}`, label: m.name }))}
        />
        <FooterLinkColumn title="Malls" links={malls.map((m) => ({ href: `/malls/${m.slug}`, label: m.name }))} />
      </div>

      <div className="border-t border-gray-200">
        <div className={`${containerClass} py-4 flex flex-col sm:flex-row items-center justify-between gap-2`}>
          <p className="text-sm text-black">&copy; {new Date().getFullYear()} Bihar Mart. All rights reserved.</p>
          <Link href="/advertise-with-us" className="text-sm font-medium text-black hover:underline">
            Advertise With Us
          </Link>
        </div>
      </div>
    </footer>
  );
}
