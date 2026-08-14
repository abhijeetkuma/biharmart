import Link from "next/link";
import { notFound } from "next/navigation";
import AdvertisementForm from "@/components/AdvertisementForm";
import connectionPool from "@/lib/db";
import { pageHeadingClass } from "@/lib/adminUi";

export default async function EditAdvertisementPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const result = await connectionPool.query("select * from advertisements where id = $1", [id]);
  const ad = result.rows[0];
  if (!ad) notFound();

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/advertisements" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Advertisements
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Edit Advertisement</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      {ad.banner_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={ad.banner_image}
          alt={ad.title}
          className="h-40 w-full max-w-md object-cover rounded-lg border border-admin-border mb-6"
        />
      )}
      <AdvertisementForm
        action={`/api/admin/advertisements/${ad.id}`}
        submitLabel="Update Advertisement"
        bannerRequired={!ad.banner_image}
        values={{
          title: ad.title,
          link_url: ad.link_url,
          display_position: ad.display_position,
          start_date: ad.start_date,
          end_date: ad.end_date,
          status: ad.status,
        }}
      />
    </div>
  );
}
