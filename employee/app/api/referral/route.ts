import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@//lib/mongodb";
import { User } from "@//models/User";
import { generateReferralCode } from "@//lib/referral";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function GET() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const userId = new mongoose.Types.ObjectId(auth.sub);
    let user = await User.findById(userId).select("referralCode").lean();

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (!user.referralCode) {
      let code: string;
      do {
        code = generateReferralCode();
      } while (await User.exists({ referralCode: code }));

      await User.findByIdAndUpdate(userId, { referralCode: code });
      user = { ...user, referralCode: code };
    }

    const referredCount = await User.countDocuments({ referredBy: userId });

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001";

    const shareUrl = `${baseUrl}/signup?ref=${user.referralCode}`;

    return NextResponse.json(
      {
        code: user.referralCode,
        shareUrl,
        referredCount,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Referral GET error:", err);
    return NextResponse.json(
      { error: "Failed to fetch referral info" },
      { status: 500 }
    );
  }
}
