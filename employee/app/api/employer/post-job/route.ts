import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@//lib/mongodb";
import { Job } from "@//models/Job";
import { Employer } from "@//models/Employer";
import { getAuthFromCookie } from "@//lib/auth-server";
import { getWageSuggestion } from "@//lib/wage-intelligence";
import type { WorkType } from "@//models/Job";

export async function POST(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const {
      title,
      description,
      workType,
      wage,
      wageUnit,
      location,
      village,
      taluk,
      duration,
      workersRequired,
      requiredSkills,
      contactMethod,
      aiCallEnabled,
      urgencyFlag,
    } = body;

    if (!title || !wage || !location || !workType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    await connectDB();

    const userId = new mongoose.Types.ObjectId(auth.sub);
    const wageNum = Math.max(0, Number(wage) || 0);

    const employer = await Employer.findOne({ userId }).lean();
    if (!employer) {
      return NextResponse.json({ error: "Employer profile not found" }, { status: 404 });
    }

    const emp = employer as { coins?: number; balance?: number };
    const currentCoins = emp.coins ?? 10;
    const currentBalance = emp.balance ?? 10000;

    if (currentCoins < 1) {
      return NextResponse.json(
        { error: "Insufficient coins. Posting costs 1 coin." },
        { status: 402 }
      );
    }
    if (currentBalance < wageNum) {
      return NextResponse.json(
        { error: `Insufficient balance. Wage is Rs ${wageNum}, you have Rs ${currentBalance}.` },
        { status: 402 }
      );
    }

    const updated = await Employer.findByIdAndUpdate(
      employer._id,
      [
        { $set: { balance: { $ifNull: ["$balance", 10000] } } },
        { $set: { coins: { $subtract: [{ $ifNull: ["$coins", 10] }, 1] }, balance: { $subtract: ["$balance", wageNum] } } },
      ],
      { new: true, updatePipeline: true }
    );
    if (!updated) {
      return NextResponse.json({ error: "Failed to deduct wallet" }, { status: 500 });
    }

    const primarySkill = requiredSkills?.[0] || "general";
    const wageSuggestion = await getWageSuggestion(
      wage,
      primarySkill,
      village || location,
      workType as WorkType
    );
    const wageLevel =
      wageSuggestion.comparison === "below_average"
        ? "low"
        : wageSuggestion.comparison === "competitive"
          ? "high"
          : "fair";

    const job = await Job.create({
      employerId: employer._id,
      title,
      description: description || "",
      workType: workType as WorkType,
      wage: Number(wage),
      wageUnit: wageUnit || "per_day",
      location,
      village: village || location,
      taluk,
      duration,
      workersRequired: Number(workersRequired) || 1,
      requiredSkills: requiredSkills || [],
      contactMethod: contactMethod || "call",
      aiCallEnabled: aiCallEnabled === true,
      urgencyFlag: urgencyFlag === true,
      status: urgencyFlag ? "urgent" : "open",
      employerName: employer.name,
      expiresAt: urgencyFlag
        ? new Date(Date.now() + 6 * 60 * 60 * 1000)
        : undefined,
      wageLevel,
    });

    return NextResponse.json(
      {
        jobId: job._id.toString(),
        wageSuggestion,
        message: urgencyFlag ? "Emergency job posted successfully" : "Job posted successfully",
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Post job error:", err);
    return NextResponse.json(
      { error: "Failed to post job" },
      { status: 500 }
    );
  }
}
