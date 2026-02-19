import { NextResponse } from "next/server";
import { connectDB } from "@//lib/mongodb";
import { Job } from "@//models/Job";
import { Application } from "@//models/Application";
import { Employer } from "@//models/Employer";
import { Worker } from "@//models/Worker";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id: jobId } = await params;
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

    const job = await Job.findById(jobId).lean();
    if (!job || job.employerId.toString() !== employer._id.toString()) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    const applications = await Application.find({ jobId }).lean();
    const workerIds = applications.map((a) => a.workerId);
    const workers = await Worker.find({ _id: { $in: workerIds } })
      .select("name skills village phone verifiedStatus")
      .lean();

    const workerMap = new Map(workers.map((w) => [w._id.toString(), w]));

    const list = applications.map((app) => {
      const w = workerMap.get(app.workerId.toString());
      return {
        workerId: app.workerId.toString(),
        name: w?.name ?? "Unknown",
        skills: w?.skills ?? [],
        village: w?.village ?? "",
        phone: w?.phone ?? "",
        verifiedStatus: w?.verifiedStatus ?? false,
        interestStatus: app.interestStatus,
        source: app.source,
      };
    });

    return NextResponse.json(list, { status: 200 });
  } catch (err) {
    console.error("Get applications error:", err);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    );
  }
}
