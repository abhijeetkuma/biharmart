import Link from "next/link";
import { cardClass, primaryButtonClass } from "@/lib/adminUi";
import { CITY_JOIN_SQL, CITY_SELECT_SQL } from "@/lib/listings";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";

type Listing = {
  id: number;
  name: string;
  city: string | null;
  phone: string | null;
  status: string;
  views_count: number;
  category_names: string | null;
  primary_image: string | null;
  owner_name: string | null;
  owner_email: string | null;
};

export default async function ListingsListPage() {
  const result = await connectionPool.query(`
    select s.id, s.name, ${CITY_SELECT_SQL}, s.phone, s.status, s.views_count,
      (select string_agg(c.name, ', ' order by c.name)
       from listing_categories sc join categories c on c.id = sc.category_id
       where sc.listing_id = s.id) as category_names,
      (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image,
      u.name as owner_name, u.email as owner_email
    from listings s
    ${CITY_JOIN_SQL}
    left join users u on u.id = s.user_id
    order by s.created_at desc
  `);
  const listings: Listing[] = result.rows;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-admin-ink">Business Listings</h1>
          <p className="text-sm text-admin-ink-subtle">
            {listings.length} business listing{listings.length === 1 ? "" : "s"} total
          </p>
        </div>
        <Link href="/admin/listings/new" className={primaryButtonClass}>
          + Add New Business Listing
        </Link>
      </div>

      {listings.length === 0 ? (
        <div className={`${cardClass} p-10 text-center text-admin-ink-subtle`}>No business listings added yet.</div>
      ) : (
        <div className={`${cardClass} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-admin-bg text-xs font-semibold uppercase tracking-wide text-admin-ink-subtle">
                  <th className="py-3 px-4">Image</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">City</th>
                  <th className="py-3 px-4">Phone</th>
                  <th className="py-3 px-4">Owner</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Views</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {listings.map((listing) => (
                  <tr key={listing.id} className="border-t border-admin-border hover:bg-admin-bg/60 transition-colors">
                    <td className="py-3 px-4">
                      {listing.primary_image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={listing.primary_image}
                          alt={listing.name}
                          className="h-11 w-11 object-cover rounded-lg border border-admin-border"
                        />
                      ) : (
                        <div className="h-11 w-11 rounded-lg bg-admin-bg" />
                      )}
                    </td>
                    <td className="py-3 px-4 font-medium text-admin-ink">{listing.name}</td>
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center rounded-full bg-admin-accent/10 px-2.5 py-0.5 text-xs font-medium text-admin-accent">
                        {listing.category_names ?? "Uncategorized"}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-admin-ink-muted">{listing.city ?? "-"}</td>
                    <td className="py-3 px-4 text-admin-ink-muted">{listing.phone ?? "-"}</td>
                    <td className="py-3 px-4 text-admin-ink-muted">
                      {listing.owner_name ? (
                        <span title={listing.owner_email ?? undefined}>{listing.owner_name}</span>
                      ) : (
                        "Admin"
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <StatusBadge value={listing.status} kind="listing" />
                    </td>
                    <td className="py-3 px-4 text-admin-ink-muted">{listing.views_count}</td>
                    <td className="py-3 px-4 text-right">
                      <Link
                        href={`/admin/listings/${listing.id}/edit`}
                        className="font-medium text-admin-accent hover:underline"
                      >
                        Edit
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
