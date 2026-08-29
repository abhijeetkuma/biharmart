import Link from "next/link";
import { absoluteUrl } from "@/lib/site";

export type Crumb = {
  label: string;
  href?: string;
};

/**
 * Renders a breadcrumb trail plus a matching BreadcrumbList JSON-LD block.
 * The last crumb is treated as the current page (no link).
 */
export default function Breadcrumbs({ items }: { items: Crumb[] }) {
  const crumbs = items.filter((c) => c.label);
  if (crumbs.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: absoluteUrl(c.href) } : {}),
    })),
  };

  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-gray-500">
        {crumbs.map((crumb, i) => {
          const isLast = i === crumbs.length - 1;
          return (
            <li key={i} className="flex items-center gap-x-1.5">
              {crumb.href && !isLast ? (
                <Link href={crumb.href} className="font-medium text-black hover:underline">
                  {crumb.label}
                </Link>
              ) : (
                <span className={isLast ? "text-gray-700" : "font-medium text-black"} aria-current={isLast ? "page" : undefined}>
                  {crumb.label}
                </span>
              )}
              {!isLast && <span aria-hidden="true">/</span>}
            </li>
          );
        })}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </nav>
  );
}
