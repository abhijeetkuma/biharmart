import { NextResponse } from "next/server";
import { getUserSession, getUserById } from "@/lib/userAuth";

export async function GET() {
  const session = await getUserSession();
  if (!session) {
    return NextResponse.json({ loggedIn: false });
  }
  const user = await getUserById(session.userId);
  if (!user) {
    return NextResponse.json({ loggedIn: false });
  }
  return NextResponse.json({ loggedIn: true, name: user.name });
}
