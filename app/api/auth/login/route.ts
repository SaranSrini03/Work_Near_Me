import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { User } from "@/models/User";
import { setAuthCookie } from "@/lib/auth-server";
import { normalizePhone } from "@/lib/validation";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const rawPhone = body.phone as unknown;
    const rawPassword = body.password as unknown;

    const phone = typeof rawPhone === "string" ? normalizePhone(rawPhone) : "";
    const password = typeof rawPassword === "string" ? rawPassword : "";

    if (!phone || !password) {
      return NextResponse.json(
        { error: "Phone and password are required" },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({ phone });
    if (!user) {
      return NextResponse.json(
        { error: "Invalid phone or password" },
        { status: 401 }
      );
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return NextResponse.json(
        { error: "Invalid phone or password" },
        { status: 401 }
      );
    }

    await setAuthCookie(user._id.toString(), user.phone);

    return NextResponse.json(
      { message: "Logged in successfully", userId: user._id.toString() },
      { status: 200 }
    );
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
