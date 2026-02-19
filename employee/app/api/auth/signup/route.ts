import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { connectDB } from "@//lib/mongodb";
import { User } from "@//models/User";
import { Worker } from "@//models/Worker";
import { Employer } from "@//models/Employer";
import { setAuthCookie } from "@//lib/auth-server";
import { isValidPhone, normalizePhone } from "@//lib/validation";
import { generateReferralCode } from "@//lib/referral";

const SALT_ROUNDS = 10;
const REFERRER_COINS = 2;

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawPhone = body.phone as unknown;
    const rawPassword = body.password as unknown;
    const rawRefCode = body.referralCode as unknown;

    const phone = typeof rawPhone === "string" ? normalizePhone(rawPhone) : "";
    const password = typeof rawPassword === "string" ? rawPassword : "";
    const referralCode =
      typeof rawRefCode === "string" ? rawRefCode.trim().toUpperCase() : "";

    if (!phone || !password) {
      return NextResponse.json(
        { error: "Phone and password are required" },
        { status: 400 }
      );
    }

    if (!isValidPhone(phone)) {
      return NextResponse.json(
        { error: "Invalid phone number format. Use 10-15 digits, optional + prefix." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    await connectDB();

    const existing = await User.findOne({ phone });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this phone number already exists" },
        { status: 409 }
      );
    }

    let referredBy: mongoose.Types.ObjectId | undefined;
    if (referralCode) {
      const referrer = await User.findOne({ referralCode }).select("_id").lean();
      if (referrer) {
        referredBy = referrer._id as mongoose.Types.ObjectId;
      }
    }

    let code: string;
    do {
      code = generateReferralCode();
    } while (await User.exists({ referralCode: code }));

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await User.create({
      phone,
      password: hashedPassword,
      referralCode: code,
      referredBy: referredBy ?? undefined,
    });

    if (referredBy) {
      const worker = await Worker.findOneAndUpdate(
        { userId: referredBy },
        { $inc: { coins: REFERRER_COINS } }
      );
      if (!worker) {
        await Employer.findOneAndUpdate(
          { userId: referredBy },
          { $inc: { coins: REFERRER_COINS } }
        );
      }
    }

    await setAuthCookie(user._id.toString(), user.phone);

    return NextResponse.json(
      { message: "Signed up successfully", userId: user._id.toString() },
      { status: 201 }
    );
  } catch (err) {
    console.error("Signup error:", err);
    return NextResponse.json(
      { error: "Signup failed. Please try again." },
      { status: 500 }
    );
  }
}
