import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Application } from "@/models/Application";
import { Job } from "@/models/Job";
import { Worker } from "@/models/Worker";
import { User } from "@/models/User";
import { getAuthFromCookie } from "@/lib/auth-server";
import mongoose from "mongoose";

/** Get or create a minimal worker for the current user (for applying without full profile). */
async function getOrCreateWorker(userId: mongoose.Types.ObjectId, phone: string) {
  let worker = await Worker.findOne({ userId }).lean();
  if (worker) return worker;

  const created = await Worker.create({
    userId,
    name: "User",
    village: "Not set",
    phone,
    skills: [],
    verifiedStatus: false,
    available: true,
  });
  return created.toObject();
}

export async function POST(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const jobId = body?.jobId;
    if (!jobId) {
      return NextResponse.json({ error: "jobId required" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(auth.sub).select("phone").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const job = await Job.findById(jobId).select("_id status").lean();
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }
    if (job.status === "closed" || job.status === "filled") {
      return NextResponse.json({ error: "Job is no longer open" }, { status: 400 });
    }

    const userId = new mongoose.Types.ObjectId(auth.sub);
    const worker = await getOrCreateWorker(userId, user.phone);
    const workerId = worker._id;

    const existing = await Application.findOne({
      jobId: new mongoose.Types.ObjectId(jobId),
      workerId,
    });
    if (existing) {
      return NextResponse.json(
        { message: "Already applied", applicationId: existing._id.toString() },
        { status: 200 }
      );
    }

    await Application.create({
      jobId: new mongoose.Types.ObjectId(jobId),
      workerId,
      interestStatus: "interested",
      source: "app",
    });

    return NextResponse.json(
      { message: "Application submitted", source: "app" },
      { status: 201 }
    );
  } catch (err) {
    console.error("Apply error:", err);
    return NextResponse.json(
      { error: "Failed to submit application" },
      { status: 500 }
    );
  }
}
