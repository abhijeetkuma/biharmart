import Link from "next/link";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminSidebar from "@/components/AdminSidebar";
import BrandForm from "@/components/BrandForm";

export default async function NewBrandPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/admin/login");

  const { error } = await searchParams;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <AdminSidebar />
      <main className="flex-1 p-8">
        <div className="max-w-2xl mx-auto">
          <Link href="/admin/brands" className="text-sm text-violet-600 hover:underline">
            &larr; Back to Brands List
          </Link>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white mt-2 mb-6">Add New Brand</h1>
          {error && (
            <p className="rounded-md bg-red-50 dark:bg-red-950 px-3 py-2 text-sm text-red-600 dark:text-red-400 mb-4">
              {error}
            </p>
          )}
          <BrandForm action="/api/admin/brands" submitLabel="Save Brand" />
        </div>
      </main>
    </div>
  );
}
