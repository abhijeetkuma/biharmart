import Link from "next/link";
import { notFound } from "next/navigation";
import MallForm from "@/components/MallForm";
import connectionPool from "@/lib/db";
import { pageHeadingClass } from "@/lib/adminUi";

export default async function EditMallPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const result = await connectionPool.query("select * from malls where id = $1", [id]);
  const mall = result.rows[0];
  if (!mall) notFound();

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/malls" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Malls List
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Edit Mall / Complex</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      {mall.banner_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={mall.banner_image}
          alt={mall.name}
          className="h-40 w-full max-w-md object-cover rounded-lg border border-admin-border mb-6"
        />
      )}
      <MallForm
        action={`/api/admin/malls/${mall.id}`}
        submitLabel="Update Mall / Complex"
        values={{
          name: mall.name,
          about_us: mall.about_us,
          status: mall.status,
          address: mall.address,
          city: mall.city,
          state: mall.state,
          pincode: mall.pincode,
          mobile_number: mall.mobile_number,
          meta_title: mall.meta_title,
          meta_description: mall.meta_description,
          meta_keywords: mall.meta_keywords,
        }}
      />
    </div>
  );
}
