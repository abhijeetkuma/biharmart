import { headers } from "next/headers";
import connectionPool from "../../db";

export async function getClientIp(): Promise<string | null> {
  const headersList = await headers();
  const forwardedFor = headersList.get("x-forwarded-for");
  if (forwardedFor) return forwardedFor.split(",")[0].trim();
  return headersList.get("x-real-ip");
}

export async function logSearch(keyword: string) {
  const ip = await getClientIp();
  await connectionPool.query("insert into search_logs (keyword, ip_address) values ($1, $2)", [keyword, ip]);
}
