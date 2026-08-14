import Link from "next/link";
import AdvertisementForm from "@/components/AdvertisementForm";
import { pageHeadingClass } from "@/lib/adminUi";

export default async function NewAdvertisementPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/advertisements" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Advertisements
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Add New Advertisement</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      <AdvertisementForm action="/api/admin/advertisements" submitLabel="Save Advertisement" />
    </div>
  );
}
