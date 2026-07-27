import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import ShopForm from "@/components/ShopForm";
import connectionPool from "../../../../../db";

type Category = {
  id: number;
  name: string;
};

type Market = {
  id: number;
  name: string;
};

type Brand = {
  id: number;
  name: string;
};

export default async function NewShopPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const { error } = await searchParams;
  const [categoriesResult, marketsResult, brandsResult] = await Promise.all([
    connectionPool.query("select id, name from categories order by name"),
    connectionPool.query("select id, name from markets order by name"),
    connectionPool.query("select id, name from brands order by name"),
  ]);
  const categories: Category[] = categoriesResult.rows;
  const markets: Market[] = marketsResult.rows;
  const brands: Brand[] = brandsResult.rows;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-2xl mx-auto">
          <Link href="/admin/shops" className="text-sm text-violet-600 hover:underline">
            &larr; Back to Business Listings
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2 mb-6">Add New Business Listing</h1>
          {error && (
            <p className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>
          )}
          <ShopForm
            categories={categories}
            markets={markets}
            brands={brands}
            action="/api/admin/shops"
            submitLabel="Save Business Listing"
          />
        </div>
      </main>
    </div>
  );
}
