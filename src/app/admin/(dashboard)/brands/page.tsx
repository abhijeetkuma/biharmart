import Link from "next/link";
import { primaryButtonClass, pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Brand = {
  id: number;
  name: string;
  slug: string;
  image: string | null;
  status: string;
};

export default async function BrandsListPage() {
  const result = await connectionPool.query(
    "select id, name, slug, image, status from brands order by created_at desc"
  );
  const brands: Brand[] = result.rows;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className={pageHeadingClass}>Brands List</h1>
          <p className={pageSubClass}>
            {brands.length} brand{brands.length === 1 ? "" : "s"} total
          </p>
        </div>
        <Link href="/admin/brands/new" className={primaryButtonClass}>
          + Add New Brand
        </Link>
      </div>

      {brands.length === 0 ? (
        <EmptyState message="No brands added yet." action={{ href: "/admin/brands/new", label: "+ Add New Brand" }} />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>Logo</AdminTableCell>
            <AdminTableCell header>Name</AdminTableCell>
            <AdminTableCell header>Slug</AdminTableCell>
            <AdminTableCell header>Status</AdminTableCell>
            <AdminTableCell header align="right">Actions</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {brands.map((brand) => (
              <AdminTableRow key={brand.id}>
                <AdminTableCell>
                  {brand.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={brand.image}
                      alt={brand.name}
                      className="h-10 w-10 object-cover rounded-md border border-admin-border"
                    />
                  ) : (
                    <span className="text-admin-ink-subtle">-</span>
                  )}
                </AdminTableCell>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{brand.name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="text-admin-ink-muted">{brand.slug}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={brand.status} kind="listing" />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <Link
                    href={`/admin/brands/${brand.id}/edit`}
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
