import Link from "next/link";
import { cardClass, pageHeadingClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatTile from "@/components/admin/StatTile";
import StatusBadge from "@/components/admin/StatusBadge";
import TrendLine from "@/components/admin/charts/TrendLine";
import HorizontalBarBreakdown from "@/components/admin/charts/HorizontalBarBreakdown";
import SegmentedBar from "@/components/admin/charts/SegmentedBar";

const STATUS_LABEL: Record<string, string> = { A: "Active", P: "Pending", D: "Inactive" };
const STATUS_TONE: Record<string, "good" | "warning" | "neutral"> = { A: "good", P: "warning", D: "neutral" };

export default async function AdminDashboard() {
  const [kpiResult, statusResult, categoryResult, topListingsResult, recentEnquiriesResult, trendResult] =
    await Promise.all([
      connectionPool.query(`
        select
          (select count(*) from listings)::int as total_listings,
          (select count(*) from listings where status = 'P')::int as pending_listings,
          (select count(*) from enquiries)::int as total_enquiries,
          (select count(*) from enquiries where status = 'P')::int as pending_enquiries
      `),
      connectionPool.query("select status, count(*)::int as count from listings group by status"),
      connectionPool.query(`
        select c.name as label, count(*)::int as value
        from listing_categories sc join categories c on c.id = sc.category_id
        group by c.name order by value desc limit 8
      `),
      connectionPool.query("select id, name, views_count from listings order by views_count desc limit 5"),
      connectionPool.query(`
        select e.id, e.name, e.status, e.created_at, s.name as listing_name
        from enquiries e join listings s on s.id = e.listing_id
        order by e.created_at desc limit 5
      `),
      connectionPool.query(`
        select d::date as day, count(e.id)::int as count
        from generate_series(current_date - interval '29 days', current_date, interval '1 day') d
        left join enquiries e on e.created_at::date = d::date
        group by d order by d
      `),
    ]);

  const kpis = kpiResult.rows[0];
  const statusBreakdown: { status: string; count: number }[] = statusResult.rows;
  const categoryBreakdown: { label: string; value: number }[] = categoryResult.rows;
  const topListings: { id: number; name: string; views_count: number }[] = topListingsResult.rows;
  const recentEnquiries: { id: number; name: string; status: string; created_at: string; listing_name: string }[] =
    recentEnquiriesResult.rows;
  const trend: { day: string; count: number }[] = trendResult.rows;

  const trendPoints = trend.map((row) => ({
    date: new Date(row.day).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    value: row.count,
  }));

  const segments = statusBreakdown.map((row) => ({
    label: STATUS_LABEL[row.status] ?? row.status,
    value: row.count,
    tone: STATUS_TONE[row.status] ?? "neutral",
  }));

  return (
    <div className="flex flex-col gap-6">
      <h1 className={pageHeadingClass}>Dashboard</h1>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatTile label="Total Listings" value={kpis.total_listings} />
        <StatTile
          label="Pending Approvals"
          value={kpis.pending_listings}
          tone={kpis.pending_listings > 0 ? "warning" : "neutral"}
        />
        <StatTile label="Total Enquiries" value={kpis.total_enquiries} />
        <StatTile
          label="Pending Enquiries"
          value={kpis.pending_enquiries}
          tone={kpis.pending_enquiries > 0 ? "warning" : "neutral"}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className={`${cardClass} p-5`}>
          <h2 className="text-sm font-semibold text-admin-ink mb-4">Enquiries — last 30 days</h2>
          <TrendLine points={trendPoints} />
        </div>
        <div className={`${cardClass} p-5`}>
          <h2 className="text-sm font-semibold text-admin-ink mb-4">Business Listings by Status</h2>
          <SegmentedBar segments={segments} />
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-4">
        <div className={`${cardClass} p-5`}>
          <h2 className="text-sm font-semibold text-admin-ink mb-4">Business Listings by Category</h2>
          <HorizontalBarBreakdown items={categoryBreakdown} />
        </div>

        <div className="flex flex-col gap-4">
          <div className={`${cardClass} p-5`}>
            <h2 className="text-sm font-semibold text-admin-ink mb-3">Top Viewed Listings</h2>
            <div className="flex flex-col gap-2">
              {topListings.map((listing) => (
                <Link
                  key={listing.id}
                  href={`/admin/listings/${listing.id}/edit`}
                  className="flex items-center justify-between text-sm hover:text-admin-accent"
                >
                  <span className="text-admin-ink-muted truncate">{listing.name}</span>
                  <span className="font-medium tabular-nums text-admin-ink shrink-0 ml-2">
                    {listing.views_count} views
                  </span>
                </Link>
              ))}
            </div>
          </div>

          <div className={`${cardClass} p-5`}>
            <h2 className="text-sm font-semibold text-admin-ink mb-3">Recent Enquiries</h2>
            <div className="flex flex-col gap-3">
              {recentEnquiries.map((enquiry) => (
                <div key={enquiry.id} className="flex items-center justify-between gap-2 text-sm">
                  <div className="min-w-0">
                    <p className="text-admin-ink truncate">{enquiry.name}</p>
                    <p className="text-admin-ink-subtle truncate">{enquiry.listing_name}</p>
                  </div>
                  <StatusBadge value={enquiry.status} kind="enquiry" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
