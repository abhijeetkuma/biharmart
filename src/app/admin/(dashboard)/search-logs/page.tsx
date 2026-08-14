import { pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import { formatIST } from "@/lib/date";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type SearchLog = {
  id: number;
  keyword: string;
  ip_address: string | null;
  location: string | null;
  created_at: string;
};

export default async function AdminSearchLogsPage() {
  const result = await connectionPool.query(`
    select id, keyword, ip_address, location, created_at
    from search_logs
    order by created_at desc
    limit 500
  `);
  const searchLogs: SearchLog[] = result.rows;

  return (
    <div>
      <div className="mb-6">
        <h1 className={pageHeadingClass}>Search Logs</h1>
        <p className={pageSubClass}>
          {searchLogs.length} search{searchLogs.length === 1 ? "" : "es"} logged (most recent 500, IST)
        </p>
      </div>

      {searchLogs.length === 0 ? (
        <EmptyState message="No searches logged yet." />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>Keyword</AdminTableCell>
            <AdminTableCell header>IP Address</AdminTableCell>
            <AdminTableCell header>Location</AdminTableCell>
            <AdminTableCell header>Date &amp; Time (IST)</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {searchLogs.map((log) => (
              <AdminTableRow key={log.id}>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{log.keyword}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{log.ip_address ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{log.location ?? "-"}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{formatIST(log.created_at)}</span>
                </AdminTableCell>
              </AdminTableRow>
            ))}
          </tbody>
        </AdminTable>
      )}
    </div>
  );
}
