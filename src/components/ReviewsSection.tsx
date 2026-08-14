import Link from "next/link";
import { getUserSession } from "@/lib/userAuth";
import { primaryButtonClass } from "@/lib/siteUi";
import ReviewStars from "@/components/ReviewStars";
import ReviewForm from "@/components/ReviewForm";
import connectionPool from "../../db";

type Review = {
  id: number;
  rating: number;
  comment: string | null;
  created_at: string;
  reviewer_name: string;
};

export default async function ReviewsSection({ listingId, slug }: { listingId: number; slug: string }) {
  const session = await getUserSession();

  const [reviewsResult, ownReviewResult] = await Promise.all([
    connectionPool.query(
      `select r.id, r.rating, r.comment, r.created_at, u.name as reviewer_name
       from reviews r
       join users u on u.id = r.user_id
       where r.listing_id = $1 and r.status = 'A'
       order by r.created_at desc`,
      [listingId]
    ),
    session
      ? connectionPool.query("select status from reviews where listing_id = $1 and user_id = $2", [
          listingId,
          session.userId,
        ])
      : Promise.resolve(null),
  ]);

  const reviews: Review[] = reviewsResult.rows;
  const ownReviewStatus: string | null = ownReviewResult?.rows[0]?.status ?? null;
  const averageRating =
    reviews.length > 0 ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <h2 className="text-lg font-semibold text-black">Reviews</h2>
        {reviews.length > 0 && (
          <div className="flex items-center gap-2">
            <ReviewStars rating={averageRating} />
            <span className="text-sm text-gray-600">
              {averageRating.toFixed(1)} ({reviews.length} review{reviews.length === 1 ? "" : "s"})
            </span>
          </div>
        )}
      </div>

      {reviews.length === 0 ? (
        <p className="mt-4 text-sm text-gray-600">No reviews yet.</p>
      ) : (
        <div className="mt-4 flex flex-col gap-4">
          {reviews.map((review) => (
            <div key={review.id} className="border-t border-gray-100 pt-4 first:border-t-0 first:pt-0">
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <span className="font-medium text-black text-sm">{review.reviewer_name}</span>
                <span className="text-xs text-gray-500">
                  {new Date(review.created_at).toLocaleDateString()}
                </span>
              </div>
              <ReviewStars rating={review.rating} className="h-3.5 w-3.5 mt-1" />
              {review.comment && <p className="mt-2 text-sm text-black leading-relaxed">{review.comment}</p>}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 border-t border-gray-100 pt-5">
        {!session ? (
          <div className="flex items-center gap-3 flex-wrap">
            <p className="text-sm text-gray-600">Log in to write a review.</p>
            <Link href="/login" className={primaryButtonClass}>
              Log in to Review
            </Link>
          </div>
        ) : ownReviewStatus === "P" ? (
          <p className="text-sm text-gray-600">Your review is awaiting approval.</p>
        ) : (
          <>
            <h3 className="text-sm font-semibold text-black mb-3">
              {ownReviewStatus ? "Update your review" : "Write a review"}
            </h3>
            <ReviewForm slug={slug} />
          </>
        )}
      </div>
    </div>
  );
}
