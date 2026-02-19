import { NextResponse } from "next/server";
import { connectDB } from "@//lib/mongodb";
import { Job } from "@//models/Job";
import { Application } from "@//models/Application";
import { Bid } from "@//models/Bid";
import { Employer } from "@//models/Employer";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function GET() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();

    const employer = await Employer.findOne({ userId: auth.sub });
    if (!employer) {
      return NextResponse.json({ error: "Employer profile not found" }, { status: 404 });
    }

    const jobs = await Job.find({ employerId: employer._id })
      .sort({ createdAt: -1 })
      .lean();

    const jobsWithStats = await Promise.all(
      jobs.map(async (job) => {
        const applications = await Application.find({ jobId: job._id }).lean();
        const interestedCount = applications.filter(
          (app) => app.interestStatus === "interested"
        ).length;
        const aiCallCount = applications.filter((app) => app.source === "ai_call").length;

        return {
          id: job._id.toString(),
          title: job.title,
          location: job.location,
          village: job.village,
          wage: job.wage,
          wageUnit: job.wageUnit,
          workType: job.workType,
          workersRequired: job.workersRequired,
          status: job.status,
          urgencyFlag: job.urgencyFlag,
          aiCallEnabled: job.aiCallEnabled,
          applicantsCount: applications.length,
          interestedCount,
          aiCallCount,
          expiresAt: job.expiresAt,
          createdAt: job.createdAt,
        };
      })
    );

    return NextResponse.json(jobsWithStats, { status: 200 });
  } catch (err) {
    console.error("Get jobs error:", err);
    return NextResponse.json(
      { error: "Failed to fetch jobs" },
      { status: 500 }
    );
  }
}
