import Link from "next/link";
import { primaryButtonClass, pageHeadingClass, pageSubClass } from "@/lib/adminUi";
import connectionPool from "@/lib/db";
import StatusBadge from "@/components/admin/StatusBadge";
import EmptyState from "@/components/admin/EmptyState";
import { AdminTable, AdminTableHead, AdminTableRow, AdminTableCell } from "@/components/admin/AdminTable";

type Category = {
  id: number;
  name: string;
  status: string;
};

export default async function CategoriesListPage() {
  const result = await connectionPool.query("select id, name, status from categories order by name");
  const categories: Category[] = result.rows;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className={pageHeadingClass}>Categories List</h1>
          <p className={pageSubClass}>
            {categories.length} categor{categories.length === 1 ? "y" : "ies"} total
          </p>
        </div>
        <Link href="/admin/categories/new" className={primaryButtonClass}>
          + Add New Category
        </Link>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          message="No categories added yet."
          action={{ href: "/admin/categories/new", label: "+ Add New Category" }}
        />
      ) : (
        <AdminTable>
          <AdminTableHead>
            <AdminTableCell header>ID</AdminTableCell>
            <AdminTableCell header>Name</AdminTableCell>
            <AdminTableCell header>Status</AdminTableCell>
            <AdminTableCell header align="right">Actions</AdminTableCell>
          </AdminTableHead>
          <tbody>
            {categories.map((category) => (
              <AdminTableRow key={category.id}>
                <AdminTableCell>
                  <span className="text-admin-ink-subtle">{category.id}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <span className="font-medium text-admin-ink">{category.name}</span>
                </AdminTableCell>
                <AdminTableCell>
                  <StatusBadge value={category.status} kind="listing" />
                </AdminTableCell>
                <AdminTableCell align="right">
                  <Link
                    href={`/admin/categories/${category.id}/edit`}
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
