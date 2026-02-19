import { NextResponse } from "next/server";
import { connectDB } from "@//lib/mongodb";
import { Job } from "@//models/Job";
import { matchWorkersForJob } from "@//lib/worker-matching";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function GET(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const jobId = searchParams.get("jobId");

  if (!jobId) {
    return NextResponse.json({ error: "jobId is required" }, { status: 400 });
  }

  try {
    await connectDB();

    const job = await Job.findById(jobId).lean();
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const matchedWorkers = await matchWorkersForJob(job);

    return NextResponse.json(matchedWorkers, { status: 200 });
  } catch (err) {
    console.error("Match workers error:", err);
    return NextResponse.json(
      { error: "Failed to match workers" },
      { status: 500 }
    );
  }
}
