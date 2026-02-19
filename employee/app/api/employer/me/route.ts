import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@//lib/mongodb";
import { Employer } from "@//models/Employer";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function GET() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const userId = new mongoose.Types.ObjectId(auth.sub);
    const employer = await Employer.findOne({ userId }).lean();

    if (!employer) {
      return NextResponse.json({ hasProfile: false }, { status: 200 });
    }

    const emp = employer as { balance?: number };
    return NextResponse.json(
      {
        hasProfile: true,
        employer: {
          id: employer._id.toString(),
          name: employer.name,
          village: employer.village,
          taluk: employer.taluk,
          verifiedStatus: employer.verifiedStatus,
          coins: employer.coins ?? 10,
          balance: emp.balance ?? 10000,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Employer me error:", err);
    return NextResponse.json(
      { error: "Failed to fetch employer" },
      { status: 500 }
    );
  }
}
