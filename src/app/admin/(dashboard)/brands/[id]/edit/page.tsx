import Link from "next/link";
import { notFound } from "next/navigation";
import BrandForm from "@/components/BrandForm";
import connectionPool from "@/lib/db";
import { pageHeadingClass } from "@/lib/adminUi";

export default async function EditBrandPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const result = await connectionPool.query("select * from brands where id = $1", [id]);
  const brand = result.rows[0];
  if (!brand) notFound();

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/brands" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Brands List
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Edit Brand</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      {brand.image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={brand.image}
          alt={brand.name}
          className="h-40 w-full max-w-md object-cover rounded-lg border border-admin-border mb-6"
        />
      )}
      <BrandForm
        action={`/api/admin/brands/${brand.id}`}
        submitLabel="Update Brand"
        values={{
          name: brand.name,
          slug: brand.slug,
          about: brand.about,
          status: brand.status,
          meta_title: brand.meta_title,
          meta_description: brand.meta_description,
          meta_keywords: brand.meta_keywords,
        }}
      />
    </div>
  );
}
