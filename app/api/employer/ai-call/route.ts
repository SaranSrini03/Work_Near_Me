import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Job } from "@/models/Job";
import { Application } from "@/models/Application";
import { matchWorkersForJob } from "@/lib/worker-matching";
import { getAuthFromCookie } from "@/lib/auth-server";

/** Simulate AI call to workers (MVP - mocked). */
export async function POST(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { jobId } = body;

    if (!jobId) {
      return NextResponse.json({ error: "jobId is required" }, { status: 400 });
    }

    await connectDB();

    const job = await Job.findById(jobId).lean();
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const matchedWorkers = await matchWorkersForJob(job);

    const callResults = await Promise.all(
      matchedWorkers.slice(0, 10).map(async (worker) => {
        const existingApp = await Application.findOne({
          jobId,
          workerId: worker.id,
        });

        if (existingApp) {
          return {
            workerId: worker.id,
            status: existingApp.interestStatus,
            source: existingApp.source,
          };
        }

        const simulatedResponse = Math.random() > 0.5 ? "interested" : "no_response";

        await Application.create({
          jobId,
          workerId: worker.id,
          interestStatus: simulatedResponse === "interested" ? "interested" : "pending",
          source: "ai_call",
        });

        return {
          workerId: worker.id,
          status: simulatedResponse,
          source: "ai_call",
        };
      })
    );

    const interestedCount = callResults.filter((r) => r.status === "interested").length;

    return NextResponse.json(
      {
        callsSent: callResults.length,
        interestedCount,
        pendingCount: callResults.filter((r) => r.status === "pending" || r.status === "no_response").length,
        results: callResults,
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("AI call error:", err);
    return NextResponse.json(
      { error: "Failed to initiate AI calls" },
      { status: 500 }
    );
  }
}
