import { NextResponse } from "next/server";
import { connectDB } from "@//lib/mongodb";
import { Employer } from "@//models/Employer";
import { EmployerBid } from "@//models/EmployerBid";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function POST(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const skill = typeof body?.skill === "string" ? body.skill.trim() : "";
    const village = typeof body?.village === "string" ? body.village.trim() : "";
    const bidAmount =
      typeof body?.bidAmount === "number" && Number.isFinite(body.bidAmount)
        ? body.bidAmount
        : undefined;
    const wageUnit =
      body?.wageUnit === "per_hour" || body?.wageUnit === "per_day"
        ? body.wageUnit
        : "per_day";
    const workersNeeded =
      typeof body?.workersNeeded === "number" &&
      Number.isInteger(body.workersNeeded) &&
      body.workersNeeded >= 1
        ? body.workersNeeded
        : 1;
    const message =
      typeof body?.message === "string" ? body.message.trim().slice(0, 500) : "";

    if (!skill || !village) {
      return NextResponse.json(
        { error: "skill and village required" },
        { status: 400 }
      );
    }
    if (bidAmount == null || bidAmount < 0) {
      return NextResponse.json(
        { error: "bidAmount required (non-negative number)" },
        { status: 400 }
      );
    }

    await connectDB();

    const employer = await Employer.findOne({ userId: auth.sub });
    if (!employer) {
      return NextResponse.json({ error: "Employer profile not found" }, { status: 404 });
    }

    const normalizedSkill = skill.charAt(0).toUpperCase() + skill.slice(1).toLowerCase();

    const existing = await EmployerBid.findOne({
      employerId: employer._id,
      skill: normalizedSkill,
      village,
      status: "pending",
    });

    if (existing) {
      existing.bidAmount = bidAmount;
      existing.wageUnit = wageUnit;
      existing.workersNeeded = workersNeeded;
      existing.message = message;
      await existing.save();
      return NextResponse.json(
        { message: "Bid updated", bidId: existing._id.toString() },
        { status: 200 }
      );
    }

    const bid = await EmployerBid.create({
      employerId: employer._id,
      skill: normalizedSkill,
      village,
      bidAmount,
      wageUnit,
      workersNeeded,
      message,
      status: "pending",
    });

    return NextResponse.json(
      { message: "Bid placed", bidId: bid._id.toString() },
      { status: 201 }
    );
  } catch (err) {
    console.error("Demand bid error:", err);
    return NextResponse.json(
      { error: "Failed to place bid" },
      { status: 500 }
    );
  }
}
