import crypto from "crypto";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import connectionPool from "../../db";

const COOKIE_NAME = "user_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7;

type SessionPayload = {
  userId: number;
  exp: number;
};

function sign(value: string) {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error("SESSION_SECRET is not set");
  return crypto.createHmac("sha256", secret).update(value).digest("hex");
}

function safeEqual(a: string, b: string) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function createUserSessionToken(userId: number) {
  const payload: SessionPayload = { userId, exp: Date.now() + SESSION_TTL_SECONDS * 1000 };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${encoded}.${sign(encoded)}`;
}

export function verifyUserSessionToken(token: string | undefined): SessionPayload | null {
  if (!token) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature || !safeEqual(sign(encoded), signature)) return null;
  try {
    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getUserSession() {
  const store = await cookies();
  return verifyUserSessionToken(store.get(COOKIE_NAME)?.value);
}

export async function setUserSessionCookie(userId: number) {
  const store = await cookies();
  store.set(COOKIE_NAME, createUserSessionToken(userId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export async function clearUserSessionCookie() {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

export async function verifyUserCredentials(email: string, password: string) {
  const result = await connectionPool.query(
    "select id, password_hash from users where email = $1",
    [email]
  );
  const user = result.rows[0];
  if (!user) return null;
  const valid = await bcrypt.compare(password, user.password_hash);
  return valid ? (user.id as number) : null;
}

export async function createUser({
  name,
  email,
  phone,
  password,
}: {
  name: string;
  email: string;
  phone: string | null;
  password: string;
}) {
  const passwordHash = await bcrypt.hash(password, 10);
  try {
    const result = await connectionPool.query(
      "insert into users (name, email, phone, password_hash) values ($1, $2, $3, $4) returning id",
      [name, email, phone, passwordHash]
    );
    return result.rows[0].id as number;
  } catch (err) {
    if (err && typeof err === "object" && "code" in err && err.code === "23505") {
      return null;
    }
    throw err;
  }
}

export async function getUserById(userId: number) {
  const result = await connectionPool.query("select id, name, email from users where id = $1", [userId]);
  return result.rows[0] as { id: number; name: string; email: string } | undefined;
}
