import { NextResponse } from "next/server";
import { connectDB } from "@//lib/mongodb";
import { Job } from "@//models/Job";
import { Employer } from "@//models/Employer";
import { getAuthFromCookie } from "@//lib/auth-server";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { status, wage } = body;

    await connectDB();

    const employer = await Employer.findOne({ userId: auth.sub });
    if (!employer) {
      return NextResponse.json({ error: "Employer profile not found" }, { status: 404 });
    }

    const job = await Job.findById(id);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    if (job.employerId.toString() !== employer._id.toString()) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    if (status) {
      job.status = status as "open" | "filled" | "closed" | "urgent";
    }
    if (wage) {
      job.wage = Number(wage);
    }

    await job.save();

    return NextResponse.json(
      { message: "Job updated successfully" },
      { status: 200 }
    );
  } catch (err) {
    console.error("Update job error:", err);
    return NextResponse.json(
      { error: "Failed to update job" },
      { status: 500 }
    );
  }
}
