import { NextResponse } from "next/server";
import { getWageSuggestion } from "@//lib/wage-intelligence";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function POST(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { wage, skill, location, workType } = body;

    if (!wage || !skill || !location || !workType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const suggestion = await getWageSuggestion(
      Number(wage),
      skill,
      location,
      workType
    );

    return NextResponse.json(suggestion, { status: 200 });
  } catch (err) {
    console.error("Wage suggestion error:", err);
    return NextResponse.json(
      { error: "Failed to get wage suggestion" },
      { status: 500 }
    );
  }
}
