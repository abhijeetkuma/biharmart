import { containerClass } from "@/lib/siteUi";
import { getActiveAdvertisement, type AdvertisementPosition } from "@/lib/advertisements";

export default async function AdvertisementBanner({
  position,
  wrap = true,
}: {
  position: AdvertisementPosition;
  /** Wrap in the page container + spacing. Set false when already inside a containerClass parent. */
  wrap?: boolean;
}) {
  const ad = await getActiveAdvertisement(position);
  if (!ad) return null;

  const banner = (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={ad.banner_image}
      alt={ad.title}
      className="w-full max-h-64 object-cover rounded-xl border border-gray-200"
    />
  );

  const content = ad.link_url ? (
    <a href={ad.link_url} target="_blank" rel="noopener noreferrer sponsored" className="block">
      {banner}
    </a>
  ) : (
    banner
  );

  if (!wrap) return content;

  return <div className={`${containerClass} py-4`}>{content}</div>;
}
