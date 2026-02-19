import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Job } from "@/models/Job";
import { Worker } from "@/models/Worker";
import { getAuthFromCookie } from "@/lib/auth-server";
import {
  computeMatchScore,
  computeDistanceKm,
} from "@/lib/job-list-enrichment";
import mongoose from "mongoose";

/** Returns match score and distance for the current user (worker) for a given job. */
export async function GET(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("jobId");
  if (!jobId) {
    return NextResponse.json({ error: "jobId required" }, { status: 400 });
  }

  try {
    await connectDB();
    const worker = await Worker.findOne({
      userId: new mongoose.Types.ObjectId(auth.sub),
    })
      .select("skills village")
      .lean();
    if (!worker) {
      return NextResponse.json(
        { matchScore: null, distanceKm: null, hasWorkerProfile: false },
        { status: 200 }
      );
    }

    const job = await Job.findById(jobId)
      .select("requiredSkills location village")
      .lean();
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const matchScore = computeMatchScore(
      worker.skills ?? [],
      job.requiredSkills ?? []
    );
    const distanceKm = computeDistanceKm(
      worker.village ?? "",
      job.village ?? job.location ?? ""
    );

    return NextResponse.json(
      { matchScore, distanceKm, hasWorkerProfile: true },
      { status: 200 }
    );
  } catch (err) {
    console.error("Job match error:", err);
    return NextResponse.json(
      { error: "Failed to compute match" },
      { status: 500 }
    );
  }
}
