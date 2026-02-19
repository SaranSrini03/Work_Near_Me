import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { Worker } from "@/models/Worker";
import { getAuthFromCookie } from "@/lib/auth-server";
import { getJobsForWorker } from "@/lib/get-jobs-for-worker";

export async function GET() {
  const payload = await getAuthFromCookie();
  if (!payload) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    let worker: { skills: string[]; village: string } | null = null;
    try {
      const { connectDB } = await import("@/lib/mongodb");
      await connectDB();
      const w = await Worker.findOne({
        userId: new mongoose.Types.ObjectId(payload.sub),
      })
        .select("skills village")
        .lean();
      if (w) worker = { skills: w.skills ?? [], village: w.village ?? "" };
    } catch {
      worker = null;
    }

    const jobs = await getJobsForWorker(worker);
    return NextResponse.json(jobs, { status: 200 });
  } catch (err) {
    console.error("Jobs fetch error:", err);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}
