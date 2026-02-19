import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Worker } from "@/models/Worker";
import { Application } from "@/models/Application";
import { getAuthFromCookie } from "@/lib/auth-server";
import { getJobsForWorker } from "@/lib/get-jobs-for-worker";

export interface SeekerStats {
  jobsAvailable: number;
  coins: number;
  applicationsCount: number;
  totalEarned: number;
  jobsCompleted: number;
  avgEarned: number;
  pending: number;
}

export async function GET() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const userId = new mongoose.Types.ObjectId(auth.sub);
    const worker = await Worker.findOne({ userId }).lean();
    if (!worker) {
      return NextResponse.json(
        {
          jobsAvailable: 0,
          coins: 0,
          applicationsCount: 0,
          totalEarned: 0,
          jobsCompleted: 0,
          avgEarned: 0,
          pending: 0,
        } satisfies SeekerStats,
        { status: 200 }
      );
    }

    const workerId = worker._id;
    const workerData = {
      skills: worker.skills ?? [],
      village: worker.village ?? "",
    };

    const [jobs, applications] = await Promise.all([
      getJobsForWorker(workerData),
      Application.countDocuments({
        workerId,
        interestStatus: "interested",
      }),
    ]);

    const coins = (worker.coins as number) ?? 0;
    const jobsAvailable = jobs.length;
    const applicationsCount = applications;
    const totalEarned = 0;
    const jobsCompleted = 0;
    const avgEarned = 0;
    const pending = 0;

    return NextResponse.json(
      {
        jobsAvailable,
        coins,
        applicationsCount,
        totalEarned,
        jobsCompleted,
        avgEarned,
        pending,
      } satisfies SeekerStats,
      { status: 200 }
    );
  } catch (err) {
    console.error("Seeker stats GET error:", err);
    return NextResponse.json(
      { error: "Failed to fetch stats" },
      { status: 500 }
    );
  }
}
