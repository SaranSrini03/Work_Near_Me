import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Employer } from "@/models/Employer";
import { getAuthFromCookie } from "@/lib/auth-server";

export async function POST(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, village, taluk } = body;

    if (!name || !village) {
      return NextResponse.json(
        { error: "Name and village are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await Employer.findOne({ userId: auth.sub });
    if (existing) {
      return NextResponse.json(
        { error: "Employer profile already exists" },
        { status: 409 }
      );
    }

    const employer = await Employer.create({
      userId: auth.sub,
      name,
      village,
      taluk,
      verifiedStatus: false,
      coins: 10,
      balance: 10000,
    });

    return NextResponse.json(
      {
        employerId: employer._id.toString(),
        message: "Employer profile created successfully",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Setup employer error:", err);
    return NextResponse.json(
      { error: "Failed to create employer profile" },
      { status: 500 }
    );
  }
}
