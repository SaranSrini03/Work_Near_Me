import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Job } from "@/models/Job";
import { getAuthFromCookie } from "@/lib/auth-server";

/** Records a voice enquiry request for a job (IVR integration point). */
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
    const job = await Job.findById(jobId)
      .select("_id title wage wageUnit location employerName duration workType")
      .lean();
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    return NextResponse.json(
      {
        message: "Voice enquiry queued. You may receive a call to ask about this job.",
        jobContext: {
          title: job.title,
          wage: job.wage,
          wageUnit: job.wageUnit,
          location: job.location,
          employerName: job.employerName,
          duration: job.duration,
          workType: job.workType,
        },
      },
      { status: 202 }
    );
  } catch (err) {
    console.error("Voice enquiry error:", err);
    return NextResponse.json(
      { error: "Failed to submit voice enquiry" },
      { status: 500 }
    );
  }
}
