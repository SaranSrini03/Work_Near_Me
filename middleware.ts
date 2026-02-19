import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { COOKIE_NAME, verifyToken } from "@/lib/auth";

const protectedPaths = [
  "/seeker",
  "/api/seeker",
  "/jobs",
  "/api/jobs",
  "/api/apply",
  "/api/voice-enquiry",
  "/api/job-match",
  "/api/me",
  "/employer",
  "/api/employer",
  "/dashboard",
];
const authPaths = ["/login", "/signup"];

function getToken(request: NextRequest): string | undefined {
  return request.cookies.get(COOKIE_NAME)?.value;
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = getToken(request);
  const payload = token ? await verifyToken(token) : null;
  const isAuthenticated = !!payload;

  const isProtected = protectedPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const isAuthPage = authPaths.some((p) => pathname === p || pathname.startsWith(p + "/"));

  if (isProtected && !isAuthenticated) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isAuthPage && isAuthenticated) {
    return NextResponse.redirect(new URL("/seeker", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/seeker",
    "/seeker/:path*",
    "/jobs",
    "/jobs/:path*",
    "/login",
    "/signup",
    "/employer",
    "/employer/:path*",
    "/dashboard",
    "/api/jobs",
    "/api/jobs/:path*",
    "/api/apply",
    "/api/apply/voice",
    "/api/voice-enquiry",
    "/api/job-match",
    "/api/me",
    "/api/me/worker",
    "/api/seeker",
    "/api/seeker/:path*",
    "/api/employer",
    "/api/employer/:path*",
  ],
};
