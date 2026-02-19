import { NextResponse } from "next/server";

/** Proxies Nominatim forward geocoding. Returns { lat, lon } or 404. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  if (!q || typeof q !== "string" || !q.trim()) {
    return NextResponse.json({ error: "q required" }, { status: 400 });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/search");
    url.searchParams.set("q", q.trim() + ", India");
    url.searchParams.set("format", "json");
    url.searchParams.set("limit", "1");

    const res = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "Build2Gether/1.0 (job-matching app)",
      },
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: "Geocoding service unavailable" },
        { status: 502 }
      );
    }

    const data = (await res.json()) as Array<{ lat?: string; lon?: string }>;
    const first = data?.[0];
    if (!first?.lat || !first?.lon) {
      return NextResponse.json({ error: "Location not found" }, { status: 404 });
    }

    const lat = parseFloat(first.lat);
    const lon = parseFloat(first.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
      return NextResponse.json({ error: "Invalid coordinates" }, { status: 500 });
    }

    return NextResponse.json({ lat, lon });
  } catch (err) {
    console.error("Geocode search error:", err);
    return NextResponse.json(
      { error: "Geocoding failed" },
      { status: 502 }
    );
  }
}
