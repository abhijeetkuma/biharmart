import Link from "next/link";
import MallForm from "@/components/MallForm";
import { pageHeadingClass } from "@/lib/adminUi";

export default async function NewMallPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/malls" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Malls List
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Add New Mall / Complex</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      <MallForm action="/api/admin/malls" submitLabel="Save Mall / Complex" />
    </div>
  );
}
