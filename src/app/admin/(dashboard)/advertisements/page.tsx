import Link from "next/link";
import { primaryButtonClass, pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import { ADVERTISEMENT_POSITIONS } from "@/lib/advertisements";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Advertisement = {
  id: number;
  title: string;
  banner_image: string | null;
  link_url: string | null;
  display_position: string;
  start_date: string;
  end_date: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  status: string;
};

function positionLabel(value: string) {
  return ADVERTISEMENT_POSITIONS.find((position) => position.value === value)?.label ?? value;
}

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default async function AdminAdvertisementsPage() {
  const result = await connectionPool.query(`
    select id, title, banner_image, link_url, display_position, start_date, end_date, contact_name, contact_email, contact_phone, status
    from advertisements
    order by created_at desc
  `);
  const advertisements: Advertisement[] = result.rows;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className={pageHeadingClass}>Advertisements</h1>
          <p className={pageSubClass}>
            {advertisements.length} ad{advertisements.length === 1 ? "" : "s"} total
          </p>
        </div>
        <Link href="/admin/advertisements/new" className={primaryButtonClass}>
          + Add New Advertisement
        </Link>
      </div>

      {advertisements.length === 0 ? (
        <EmptyState
          message="No advertisements yet."
          action={{ href: "/admin/advertisements/new", label: "+ Add New Advertisement" }}
        />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>Banner</AdminTableCell>
            <AdminTableCell header>Title</AdminTableCell>
            <AdminTableCell header>Position</AdminTableCell>
            <AdminTableCell header>Dates</AdminTableCell>
            <AdminTableCell header>Contact</AdminTableCell>
            <AdminTableCell header>Status</AdminTableCell>
            <AdminTableCell header align="right">Actions</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {advertisements.map((ad) => (
              <AdminTableRow key={ad.id}>
                <AdminTableCell>
                  {ad.banner_image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ad.banner_image}
                      alt={ad.title}
                      className="h-12 w-20 object-cover rounded-md border border-admin-border"
                    />
                  ) : (
                    <span className="text-admin-ink-subtle">-</span>
                  )}
                </AdminTableCell>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink block">{ad.title}</span>
                  {ad.link_url && (
                    <a
                      href={ad.link_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-admin-accent hover:underline break-all"
                    >
                      {ad.link_url}
                    </a>
                  )}
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{positionLabel(ad.display_position)}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">
                    {formatDate(ad.start_date)} &ndash; {formatDate(ad.end_date)}
                  </span>
                </AdminTableCell>
                <AdminTableCell>
                  {ad.contact_name || ad.contact_email ? (
                    <>
                      <span className="text-admin-ink-muted block">{ad.contact_name}</span>
                      <span className="text-admin-ink-subtle text-xs block">{ad.contact_email}</span>
                      {ad.contact_phone && (
                        <span className="text-admin-ink-subtle text-xs block">{ad.contact_phone}</span>
                      )}
                    </>
                  ) : (
                    <span className="text-admin-ink-subtle text-xs">Created by admin</span>
                  )}
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={ad.status} kind="enquiry" />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <div className="flex justify-end gap-3">
                    <Link
                      href={`/admin/advertisements/${ad.id}/edit`}
                      className="font-medium text-admin-accent hover:underline"
                    >
                      Edit
                    </Link>
                    {ad.status !== "A" && (
                      <form action={`/api/admin/advertisements/${ad.id}`} method="POST">
                        <input type="hidden" name="status" value="A" />
                        <button type="submit" className="font-medium text-[#0ca30c] hover:underline">
                          Approve
                        </button>
                      </form>
                    )}
                    {ad.status !== "D" && (
                      <form action={`/api/admin/advertisements/${ad.id}`} method="POST">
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
