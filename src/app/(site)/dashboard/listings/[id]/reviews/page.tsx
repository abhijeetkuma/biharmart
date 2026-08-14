import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getUserSession } from "@/lib/userAuth";
import { cardClass, containerClass } from "@/lib/siteUi";
import ReviewStars from "@/components/ReviewStars";
import connectionPool from "../../../../../../../db";

type Review = {
  id: number;
  rating: number;
  comment: string | null;
  status: string;
  created_at: string;
  reviewer_name: string;
};

const STATUS_LABEL: Record<string, string> = {
  A: "Approved",
  P: "Pending",
  D: "Rejected",
};

export default async function ListingReviewsPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await getUserSession();
  if (!session) redirect("/login");

  const { id } = await params;

  const [listingResult, reviewsResult] = await Promise.all([
    connectionPool.query("select id, name, user_id from listings where id = $1", [id]),
    connectionPool.query(
      `select r.id, r.rating, r.comment, r.status, r.created_at, u.name as reviewer_name
       from reviews r
       join users u on u.id = r.user_id
       where r.listing_id = $1
       order by r.created_at desc`,
      [id]
    ),
  ]);

  const listing = listingResult.rows[0];
  if (!listing || listing.user_id !== session.userId) notFound();

  const reviews: Review[] = reviewsResult.rows;

  return (
    <div className={`${containerClass} py-10 sm:py-14`}>
      <div className="max-w-3xl mx-auto">
        <Link href="/dashboard" className="text-sm text-black hover:underline">
          &larr; Back to My Business Listings
        </Link>
        <h1 className="text-2xl font-bold text-[#FFAB00] mt-2 mb-1">Reviews for {listing.name}</h1>
        <p className="text-sm text-gray-600 mb-6">
          {reviews.length} review{reviews.length === 1 ? "" : "s"}. Approve or reject reviews below.
        </p>

        {reviews.length === 0 ? (
          <div className={`${cardClass} p-10 text-center text-gray-600`}>No reviews submitted yet.</div>
        ) : (
          <div className="flex flex-col gap-4">
            {reviews.map((review) => (
              <div key={review.id} className={`${cardClass} p-5`}>
                <div className="flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <h2 className="font-semibold text-black">{review.reviewer_name}</h2>
                    <ReviewStars rating={review.rating} className="h-3.5 w-3.5 mt-1" />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-500">{STATUS_LABEL[review.status] ?? review.status}</span>
                    <span className="text-xs text-gray-500">
                      {new Date(review.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                {review.comment && <p className="mt-2 text-sm text-black leading-relaxed">{review.comment}</p>}
                <div className="mt-3 flex gap-3">
                  {review.status !== "A" && (
                    <form action={`/api/dashboard/listings/${id}/reviews/${review.id}`} method="POST">
                      <input type="hidden" name="status" value="A" />
                      <button type="submit" className="text-sm font-medium text-[#0ca30c] hover:underline">
                        Approve
                      </button>
                    </form>
                  )}
                  {review.status !== "D" && (
                    <form action={`/api/dashboard/listings/${id}/reviews/${review.id}`} method="POST">
                      <input type="hidden" name="status" value="D" />
                      <button type="submit" className="text-sm font-medium text-[#d03b3b] hover:underline">
                        Reject
                      </button>
                    </form>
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
