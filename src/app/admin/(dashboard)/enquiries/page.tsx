import { pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Enquiry = {
  id: number;
  name: string;
  email: string;
  mobile: string;
  city: string | null;
  comment: string | null;
  status: string;
  created_at: string;
  listing_name: string;
};

export default async function AdminEnquiriesPage() {
  const result = await connectionPool.query(`
    select e.id, e.name, e.email, e.mobile, e.city, e.comment, e.status, e.created_at, s.name as listing_name
    from enquiries e
    join listings s on s.id = e.listing_id
    order by e.created_at desc
  `);
  const enquiries: Enquiry[] = result.rows;

  return (
    <div>
      <div className="mb-6">
        <h1 className={pageHeadingClass}>Enquiries</h1>
        <p className={pageSubClass}>
          {enquiries.length} enquir{enquiries.length === 1 ? "y" : "ies"} total
        </p>
      </div>

      {enquiries.length === 0 ? (
        <EmptyState message="No enquiries submitted yet." />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>Business Listing</AdminTableCell>
            <AdminTableCell header>Name</AdminTableCell>
            <AdminTableCell header>Email</AdminTableCell>
            <AdminTableCell header>Mobile</AdminTableCell>
            <AdminTableCell header>City</AdminTableCell>
            <AdminTableCell header>Comment</AdminTableCell>
            <AdminTableCell header>Status</AdminTableCell>
            <AdminTableCell header align="right">Actions</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {enquiries.map((enquiry) => (
              <AdminTableRow key={enquiry.id}>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{enquiry.listing_name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{enquiry.name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{enquiry.email}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{enquiry.mobile}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{enquiry.city ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted max-w-xs block">{enquiry.comment ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={enquiry.status} kind="enquiry" />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <div className="flex justify-end gap-3">
                    {enquiry.status !== "A" && (
                      <form action={`/api/admin/enquiries/${enquiry.id}`} method="POST">
                        <input type="hidden" name="status" value="A" />
                        <button type="submit" className="font-medium text-[#0ca30c] hover:underline">
                          Approve
                        </button>
                      </form>
                    )}
                    {enquiry.status !== "D" && (
                      <form action={`/api/admin/enquiries/${enquiry.id}`} method="POST">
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
