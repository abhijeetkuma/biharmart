import Link from "next/link";
import { notFound } from "next/navigation";
import MarketForm from "@/components/MarketForm";
import connectionPool from "@/lib/db";
import { pageHeadingClass } from "@/lib/adminUi";

export default async function EditMarketPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  const { id } = await params;
  const { error } = await searchParams;

  const result = await connectionPool.query("select * from markets where id = $1", [id]);
  const market = result.rows[0];
  if (!market) notFound();

  return (
    <div className="max-w-2xl mx-auto">
      <Link href="/admin/markets" className="text-sm text-admin-accent hover:underline">
        &larr; Back to Markets List
      </Link>
      <h1 className={`${pageHeadingClass} mt-2 mb-6`}>Edit Market</h1>
      {error && (
        <p className="rounded-md bg-[#d03b3b]/10 px-3 py-2 text-sm text-[#d03b3b] mb-4">{error}</p>
      )}
      {market.banner_image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={market.banner_image}
          alt={market.name}
          className="h-40 w-full max-w-md object-cover rounded-lg border border-admin-border mb-6"
        />
      )}
      <MarketForm
        action={`/api/admin/markets/${market.id}`}
        submitLabel="Update Market"
        values={{
          name: market.name,
          about_us: market.about_us,
          status: market.status,
          address: market.address,
          city: market.city,
          state: market.state,
          pincode: market.pincode,
          mobile_number: market.mobile_number,
          meta_title: market.meta_title,
          meta_description: market.meta_description,
          meta_keywords: market.meta_keywords,
        }}
      />
    </div>
  );
}
