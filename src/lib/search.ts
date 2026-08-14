import { headers } from "next/headers";
import connectionPool from "../../db";

export async function getClientIp(): Promise<string | null> {
  const headersList = await headers();
  const forwardedFor = headersList.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return headersList.get("x-real-ip");
}

async function locateIp(ip: string | null): Promise<string | null> {
  if (!ip) return null;
  try {
    // Loaded lazily: geoip-lite reads its .dat files as a side effect of
    // being imported, so a static import would crash the whole page if
    // those files are missing on the deployment host.
    const normalizedIp = ip.replace(/^::ffff:/, "");
    const { default: geoip } = await import("geoip-lite");
    const geo = geoip.lookup(normalizedIp);
    if (!geo) return null;
    return [geo.city, geo.region, geo.country].filter(Boolean).join(", ") || null;
  } catch (error) {
    console.error("geoip lookup failed:", error);
    return null;
  }
}

export async function logSearch(keyword: string) {
  try {
    const ip = await getClientIp();
    const location = await locateIp(ip);
    await connectionPool.query(
      "insert into search_logs (keyword, ip_address, location) values ($1, $2, $3)",
      [keyword, ip, location]
    );
  } catch (error) {
    console.error("logSearch failed:", error);
  }
}
