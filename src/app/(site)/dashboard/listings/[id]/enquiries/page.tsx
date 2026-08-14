import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import { cardClass, containerClass } from "@/lib/siteUi";
import connectionPool from "../../../../../../../db";

type Enquiry = {
  id: number;
  name: string;
  email: string;
  mobile: string;
  city: string | null;
  comment: string | null;
  created_at: string;
};

export default async function ListingEnquiriesPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const [listingResult, enquiriesResult] = await Promise.all([
    connectionPool.query("select id, name, user_id from listings where id = $1", [id]),
    connectionPool.query(
      `select id, name, email, mobile, city, comment, created_at
       from enquiries
       where listing_id = $1 and status = 'A'
       order by created_at desc`,
      [id]
    ),
  ]);

  const listing = listingResult.rows[0];
  if (!listing || listing.user_id !== session.userId) notFound();

  const enquiries: Enquiry[] = enquiriesResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="max-w-3xl mx-auto">
        <Link href="/dashboard" className="text-sm text-black hover:underline">
          &larr; Back to My Business Listings
        </Link>
        <h1 className="text-2xl font-bold text-[#FFAB00] mt-2 mb-1">Enquiries for {listing.name}</h1>
        <p className="text-sm text-gray-600 mb-6">
          {enquiries.length} approved enquir{enquiries.length === 1 ? "y" : "ies"}
        </p>

        {enquiries.length === 0 ? (
          <div className={`${cardClass} p-10 text-center text-gray-600`}>
            No approved enquiries yet. Enquiries submitted by visitors appear here once approved by the admin.
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {enquiries.map((enquiry) => (
              <div key={enquiry.id} className={`${cardClass} p-5`}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <h2 className="font-semibold text-black">{enquiry.name}</h2>
                  <span className="text-xs text-gray-500">
                    {new Date(enquiry.created_at).toLocaleDateString()}
                  </span>
                </div>
                <div className="mt-2 flex flex-col gap-1 text-sm text-gray-700">
                  <p>
                    <span className="text-gray-500">Email: </span>
                    <a href={`mailto:${enquiry.email}`} className="hover:underline">
                      {enquiry.email}
                    </a>
                  </p>
                  <p>
                    <span className="text-gray-500">Mobile: </span>
                    <a href={`tel:${enquiry.mobile}`} className="hover:underline">
                      {enquiry.mobile}
                    </a>
                  </p>
                  {enquiry.city && (
                    <p>
                      <span className="text-gray-500">City: </span>
                      {enquiry.city}
                    </p>
                  )}
                  {enquiry.comment && (
                    <p className="mt-1">
                      <span className="text-gray-500">Comment: </span>
                      {enquiry.comment}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
