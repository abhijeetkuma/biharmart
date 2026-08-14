import Link from "next/link";
import { redirect } from "next/navigation";
import { getUserSession, getUserById } from "@/lib/userAuth";
import { cardClass, containerClass, primaryButtonClass, secondaryButtonClass } from "@/lib/siteUi";
import { CITY_JOIN_SQL, CITY_SELECT_SQL } from "@/lib/listings";
import connectionPool from "../../../../db";

type Listing = {
  id: number;
  name: string;
  city: string | null;
  status: string;
  category_names: string | null;
  primary_image: string | null;
};

function StatusBadge({ status }: { status: string }) {
  if (status === "A") {
    return (
      <span className="inline-flex items-center rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-medium text-green-700">
        Active
      </span>
    );
  }
  if (status === "P") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        Pending Approval
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600">
      Inactive
    </span>
  );
}

export default async function DashboardPage() {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const [user, listingsResult] = await Promise.all([
    getUserById(session.userId),
    connectionPool.query(
      `select s.id, s.name, ${CITY_SELECT_SQL}, s.status,
        (select string_agg(c.name, ', ' order by c.name)
         from listing_categories sc join categories c on c.id = sc.category_id
         where sc.listing_id = s.id) as category_names,
        (select image_url from listing_images si where si.listing_id = s.id order by is_primary desc, id asc limit 1) as primary_image
       from listings s
       ${CITY_JOIN_SQL}
       where s.user_id = $1
       order by s.created_at desc`,
      [session.userId]
    ),
  ]);
  const listings: Listing[] = listingsResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-[#FFAB00]">My Business Listings</h1>
          <p className="text-sm text-gray-600 mt-1">
            {user ? `Welcome back, ${user.name}. ` : ""}
            {listings.length} business listing{listings.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/dashboard/listings/new" className={primaryButtonClass}>
            + Add New Business Listing
          </Link>
          <form action="/api/auth/logout" method="POST">
            <button type="submit" className={secondaryButtonClass}>
              Logout
            </button>
          </form>
        </div>
      </div>

      {listings.length === 0 ? (
        <div className={`${cardClass} p-12 text-center text-gray-600`}>
          You haven&apos;t added any business listings yet.
        </div>
      ) : (
        <div className="grid gap-5 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <div key={listing.id} className={`${cardClass} overflow-hidden flex flex-col`}>
              {listing.primary_image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={listing.primary_image} alt={listing.name} className="h-40 w-full object-cover" />
              ) : (
                <div className="h-40 w-full bg-gray-100" />
              )}
              <div className="p-4 flex flex-col gap-2 flex-1">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="font-semibold text-black">{listing.name}</h2>
                  <StatusBadge status={listing.status} />
                </div>
                <p className="text-sm text-gray-600">{listing.category_names ?? "Uncategorized"}</p>
                <p className="text-sm text-gray-500">{listing.city ?? "-"}</p>
                <div className="mt-auto pt-2 flex items-center gap-4">
                  <Link
                    href={`/dashboard/listings/${listing.id}/edit`}
                    className="text-sm font-medium text-black hover:underline"
                  >
                    Edit Business Listing
                  </Link>
                  <Link
                    href={`/dashboard/listings/${listing.id}/enquiries`}
                    className="text-sm font-medium text-black hover:underline"
                  >
                    View Enquiries
                  </Link>
                  <Link
                    href={`/dashboard/listings/${listing.id}/reviews`}
                    className="text-sm font-medium text-black hover:underline"
                  >
                    View Reviews
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
