import { NextResponse } from "next/server";

/** Proxies Nominatim reverse geocoding to avoid CORS. */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = searchParams.get("lat");
  const lon = searchParams.get("lon");
  if (!lat || !lon) {
    return NextResponse.json({ error: "lat and lon required" }, { status: 400 });
  }
  const latNum = Number.parseFloat(lat);
  const lonNum = Number.parseFloat(lon);
  if (!Number.isFinite(latNum) || !Number.isFinite(lonNum)) {
    return NextResponse.json({ error: "Invalid lat or lon" }, { status: 400 });
  }

  try {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");
    url.searchParams.set("format", "json");
    url.searchParams.set("lat", String(latNum));
    url.searchParams.set("lon", String(lonNum));
    url.searchParams.set("addressdetails", "1");
    url.searchParams.set("zoom", "10");

    const res = await fetch(url.toString(), {
      headers: {
        Accept: "application/json",
        "User-Agent": "Build2Gether/1.0 (job-matching app; contact@build2gether.example.com)",
      },
    });

    if (!res.ok) {
      const text = await res.text();
      console.error("Nominatim error:", res.status, text);
      return NextResponse.json(
        { error: "Geocoding service unavailable" },
        { status: 502 }
      );
    }

    const data = await res.json();
    const addr = data.address ?? {};
    const district =
      addr.county ??
      addr.district ??
      addr.state_district ??
      addr.municipality ??
      addr.village ??
      addr.city ??
      "";
    const state = addr.state ?? addr.region ?? "";
    return NextResponse.json({
      district: String(district || "Unknown").trim() || "Unknown",
      state: String(state || "Unknown").trim() || "Unknown",
    });
  } catch (err) {
    console.error("Geocode reverse error:", err);
    return NextResponse.json(
      { error: "Geocoding failed" },
      { status: 502 }
    );
  }
}
