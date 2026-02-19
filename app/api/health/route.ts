import { NextResponse } from "next/server";

export async function GET() {
  const hasMongoUri = !!process.env.MONGODB_URI;
  const hasJwtSecret = !!process.env.JWT_SECRET;
  let db: "not configured" | "connected" | "error" = "not configured";
  let errorMessage: string | null = null;

  if (hasMongoUri) {
    try {
      const { connectDB } = await import("@/lib/mongodb");
      await connectDB();
      db = "connected";
    } catch (err) {
      db = "error";
      errorMessage = err instanceof Error ? err.message : "Connection failed";
    }
  }

  if (db === "error") {
    return NextResponse.json(
      { ok: false, db, error: errorMessage, env: { hasMongoUri, hasJwtSecret } },
      { status: 503 }
    );
  }

  return NextResponse.json({
    ok: true,
    db,
    env: { hasMongoUri, hasJwtSecret },
  });
}
