import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Job } from "@/models/Job";
import {
  getApplicationCounts,
  getEmployerVerifiedForJobs,
  computeMatchScore,
  computeDistanceKm,
} from "@/lib/job-list-enrichment";
import type { IWorker } from "@/models/Worker";
import type { WageLevel } from "@/models/Job";

export interface JobForWorker {
  id: string;
  title: string;
  description: string;
  wage: number;
  wageUnit: "per_day" | "per_hour";
  workType: string;
  location: string;
  employerName: string;
  urgencyFlag: boolean;
  expiresAt: Date | null;
  aiCallEnabled: boolean;
  wageLevel: WageLevel | null;
  employerVerified: boolean;
  interestedViaApp: number;
  interestedViaAI: number;
  matchScore: number | null;
  distanceKm: number | null;
  createdAt: Date;
}

/** Close expired urgent/open jobs. */
async function closeExpiredJobs() {
  await Job.updateMany(
    {
      status: { $in: ["open", "urgent"] },
      expiresAt: { $lt: new Date() },
    },
    { $set: { status: "closed" } }
  ).exec();
}

/** Fetch and enrich job list for worker view. Optional worker for match/distance. */
export async function getJobsForWorker(
  worker: Pick<IWorker, "skills" | "village"> | null
): Promise<JobForWorker[]> {
  await connectDB();
  await closeExpiredJobs();

  const raw = await Job.find({ status: { $in: ["open", "urgent", "filled"] } })
    .sort({ createdAt: -1 })
    .lean();

  if (raw.length === 0) return [];

  const jobIds = raw.map((j) => j._id);
  const employerIds: mongoose.Types.ObjectId[] = raw
    .map((j) => (j as { employerId?: mongoose.Types.ObjectId }).employerId)
    .filter((id): id is mongoose.Types.ObjectId => id != null);

  const [countsMap, verifiedMap] = await Promise.all([
    getApplicationCounts(jobIds),
    getEmployerVerifiedForJobs(employerIds),
  ]);

  const workerSkills = worker?.skills ?? [];
  const workerVillage = worker?.village ?? "";

  return raw.map((j) => {
    const job = j as typeof j & {
      wageUnit?: string;
      workType?: string;
      wageLevel?: WageLevel;
      employerId?: { toString: () => string };
      village?: string;
    };
    const eid = job.employerId?.toString?.() ?? "";
    const counts = countsMap.get(job._id.toString()) ?? {
      interestedViaApp: 0,
      interestedViaAI: 0,
    };
    const matchScore =
      workerSkills.length > 0 || workerVillage
        ? computeMatchScore(workerSkills, job.requiredSkills ?? [])
        : null;
    const distanceKm =
      workerVillage && (job.village || job.location)
        ? computeDistanceKm(workerVillage, job.village ?? job.location ?? "")
        : null;

    return {
      id: job._id.toString(),
      title: job.title ?? "",
      description: job.description ?? "",
      wage: typeof job.wage === "number" ? job.wage : 0,
      wageUnit: (job.wageUnit as "per_day" | "per_hour") ?? "per_day",
      workType: (job.workType as string) ?? "",
      location: job.location ?? "",
      employerName: job.employerName ?? "",
      urgencyFlag: !!(job as { urgencyFlag?: boolean }).urgencyFlag,
      expiresAt: job.expiresAt ?? null,
      aiCallEnabled: !!(job as { aiCallEnabled?: boolean }).aiCallEnabled,
      wageLevel: job.wageLevel ?? null,
      employerVerified: verifiedMap.get(eid) ?? false,
      interestedViaApp: counts.interestedViaApp,
      interestedViaAI: counts.interestedViaAI,
      matchScore,
      distanceKm,
      createdAt: job.createdAt ?? new Date(),
    };
  });
}
