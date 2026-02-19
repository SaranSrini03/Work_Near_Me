import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "auth-token";

export interface JWTPayload {
  sub: string;
  phone: string;
  iat?: number;
  exp?: number;
}

function getSecret(): Uint8Array {
  const envSecret = process.env.JWT_SECRET;
  const value =
    envSecret && envSecret.length > 0
      ? envSecret
      : process.env.NODE_ENV === "production"
        ? ""
        : "dev-secret-change-in-production";
  if (!value) throw new Error("JWT_SECRET is not set. Add it to .env.local");
  return new TextEncoder().encode(value);
}

export async function createToken(userId: string, phone: string): Promise<string> {
  return new SignJWT({ phone })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getSecret());
    const sub = payload.sub;
    const phone = payload.phone;
    if (typeof sub !== "string" || typeof phone !== "string") return null;
    return { sub, phone, iat: payload.iat, exp: payload.exp };
  } catch {
    return null;
  }
}
