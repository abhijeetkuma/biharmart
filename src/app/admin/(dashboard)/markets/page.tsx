import Link from "next/link";
import { primaryButtonClass, pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Market = {
  id: number;
  name: string;
  city: string | null;
  state: string | null;
  mobile_number: string | null;
  status: string;
};

export default async function MarketsListPage() {
  const result = await connectionPool.query(
    "select id, name, city, state, mobile_number, status from markets order by created_at desc"
  );
  const markets: Market[] = result.rows;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className={pageHeadingClass}>Markets List</h1>
          <p className={pageSubClass}>
            {markets.length} market{markets.length === 1 ? "" : "s"} total
          </p>
        </div>
        <Link href="/admin/markets/new" className={primaryButtonClass}>
          + Add New Market
        </Link>
      </div>

      {markets.length === 0 ? (
        <EmptyState message="No markets added yet." action={{ href: "/admin/markets/new", label: "+ Add New Market" }} />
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
            {markets.map((market) => (
              <AdminTableRow key={market.id}>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{market.name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{market.city ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{market.state ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{market.mobile_number ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={market.status} kind="listing" />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <Link
                    href={`/admin/markets/${market.id}/edit`}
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
