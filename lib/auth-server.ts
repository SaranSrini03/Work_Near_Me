import { cookies } from "next/headers";
import { COOKIE_NAME, createToken, type JWTPayload, verifyToken } from "@/lib/auth";

/** Issue a JWT for the given user and set HTTP-only cookie. */
export async function setAuthCookie(userId: string, phone: string): Promise<void> {
  const token = await createToken(userId, phone);

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 60 * 60 * 24 * 7,
    path: "/",
  });
}

/** Clear the auth cookie (logout). */
export async function clearAuthCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

/** Read and verify JWT from cookies. Returns payload or null. */
export async function getAuthFromCookie(): Promise<JWTPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

