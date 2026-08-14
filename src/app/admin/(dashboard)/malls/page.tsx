import Link from "next/link";
import { primaryButtonClass, pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Mall = {
  id: number;
  name: string;
  city: string | null;
  state: string | null;
  mobile_number: string | null;
  status: string;
};

export default async function MallsListPage() {
  const result = await connectionPool.query(
    "select id, name, city, state, mobile_number, status from malls order by created_at desc"
  );
  const malls: Mall[] = result.rows;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className={pageHeadingClass}>Malls / Complex List</h1>
          <p className={pageSubClass}>
            {malls.length} mall{malls.length === 1 ? "" : "s"} total
          </p>
        </div>
        <Link href="/admin/malls/new" className={primaryButtonClass}>
          + Add New Mall
        </Link>
      </div>

      {malls.length === 0 ? (
        <EmptyState message="No malls added yet." action={{ href: "/admin/malls/new", label: "+ Add New Mall" }} />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>Name</AdminTableCell>
            <AdminTableCell header>City</AdminTableCell>
            <AdminTableCell header>State</AdminTableCell>
            <AdminTableCell header>Mobile Number</AdminTableCell>
            <AdminTableCell header>Status</AdminTableCell>
            <AdminTableCell header align="right">Actions</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {malls.map((mall) => (
              <AdminTableRow key={mall.id}>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{mall.name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{mall.city ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{mall.state ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{mall.mobile_number ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={mall.status} kind="listing" />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <Link
                    href={`/admin/malls/${mall.id}/edit`}
                    className="font-medium text-admin-accent hover:underline"
                  >
                    Edit
                  </Link>
                </AdminTableCell>
              </AdminTableRow>
            ))}
          </tbody>
        </AdminTable>
      )}
    </div>
  );
}
