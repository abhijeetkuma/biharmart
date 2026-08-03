import Link from "next/link";
import BrandForm from "@/components/BrandForm";
import { pageHeadingClass } from "@/lib/adminUi";

export default async function NewBrandPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/brands" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Brands List
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Add New Brand</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      <BrandForm action="/api/admin/brands" submitLabel="Save Brand" />
    </div>
  );
}
