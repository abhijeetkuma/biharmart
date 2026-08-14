import { pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Review = {
  id: number;
  rating: number;
  comment: string | null;
  status: string;
  created_at: string;
  listing_name: string;
  reviewer_name: string;
};

export default async function AdminReviewsPage() {
  const result = await connectionPool.query(`
    select r.id, r.rating, r.comment, r.status, r.created_at, s.name as listing_name, u.name as reviewer_name
    from reviews r
    join listings s on s.id = r.listing_id
    join users u on u.id = r.user_id
    order by r.created_at desc
  `);
  const reviews: Review[] = result.rows;

  return (
    <div>
      <div className="mb-6">
        <h1 className={pageHeadingClass}>Reviews</h1>
        <p className={pageSubClass}>
          {reviews.length} review{reviews.length === 1 ? "" : "s"} total
        </p>
      </div>

      {reviews.length === 0 ? (
        <EmptyState message="No reviews submitted yet." />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>Business Listing</AdminTableCell>
            <AdminTableCell header>Reviewer</AdminTableCell>
            <AdminTableCell header>Rating</AdminTableCell>
            <AdminTableCell header>Comment</AdminTableCell>
            <AdminTableCell header>Status</AdminTableCell>
            <AdminTableCell header align="right">Actions</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {reviews.map((review) => (
              <AdminTableRow key={review.id}>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{review.listing_name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{review.reviewer_name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{review.rating} / 5</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted max-w-xs block">{review.comment ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={review.status} kind="review" />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <div className="flex justify-end gap-3">
                    {review.status !== "A" && (
                      <form action={`/api/admin/reviews/${review.id}`} method="POST">
                        <input type="hidden" name="status" value="A" />
                        <button type="submit" className="font-medium text-[#0ca30c] hover:underline">
                          Approve
                        </button>
                      </form>
                    )}
                    {review.status !== "D" && (
                      <form action={`/api/admin/reviews/${review.id}`} method="POST">
                        <input type="hidden" name="status" value="D" />
                        <button type="submit" className="font-medium text-[#d03b3b] hover:underline">
                          Reject
                        </button>
                      </form>
                    )}
                  </div>
                </AdminTableCell>
              </AdminTableRow>
            ))}
          </tbody>
        </AdminTable>
      )}
    </div>
  );
}
