import { connectDB } from "@/lib/mongodb";
import { Application } from "@/models/Application";
import { Employer } from "@/models/Employer";
import type { IJob } from "@/models/Job";
import type { IWorker } from "@/models/Worker";
import mongoose from "mongoose";

export interface JobApplicationCounts {
  interestedViaApp: number;
  interestedViaAI: number;
}

/** Aggregate application counts per job (interested only). */
export async function getApplicationCounts(
  jobIds: mongoose.Types.ObjectId[]
): Promise<Map<string, JobApplicationCounts>> {
  if (jobIds.length === 0) return new Map();
  await connectDB();

  const apps = await Application.aggregate<{
    _id: mongoose.Types.ObjectId;
    app: number;
    ai: number;
  }>([
    {
      $match: {
        jobId: { $in: jobIds },
        interestStatus: "interested",
      },
    },
    {
      $group: {
        _id: "$jobId",
        app: { $sum: { $cond: [{ $eq: ["$source", "app"] }, 1, 0] } },
        ai: { $sum: { $cond: [{ $eq: ["$source", "ai_call"] }, 1, 0] } },
      },
    },
  ]);

  const map = new Map<string, JobApplicationCounts>();
  for (const a of apps) {
    map.set(a._id.toString(), { interestedViaApp: a.app, interestedViaAI: a.ai });
  }
  for (const id of jobIds) {
    if (!map.has(id.toString())) {
      map.set(id.toString(), { interestedViaApp: 0, interestedViaAI: 0 });
    }
  }
  return map;
}

/** Get employer verified status for jobs. */
export async function getEmployerVerifiedForJobs(
  employerIds: mongoose.Types.ObjectId[]
): Promise<Map<string, boolean>> {
  if (employerIds.length === 0) return new Map();
  await connectDB();

  const employers = await Employer.find({ _id: { $in: employerIds } })
    .select("_id verifiedStatus")
    .lean();
  const map = new Map<string, boolean>();
  for (const e of employers) {
    map.set(e._id.toString(), !!e.verifiedStatus);
  }
  return map;
}

/** Compute skill match score 0-100 from worker skills and job required skills. */
export function computeMatchScore(
  workerSkills: string[],
  jobRequiredSkills: string[]
): number {
  if (jobRequiredSkills.length === 0) return 100;
  const workerSet = new Set(workerSkills.map((s) => s.toLowerCase().trim()));
  let match = 0;
  for (const s of jobRequiredSkills) {
    if (workerSet.has(s.toLowerCase().trim())) match++;
  }
  return Math.round((match / jobRequiredSkills.length) * 100);
}

/** Placeholder distance in km (same village = 0, else 1-10). Replace with real geocoding later. */
export function computeDistanceKm(workerVillage: string, jobLocation: string): number {
  const w = (workerVillage || "").toLowerCase().trim();
  const j = (jobLocation || "").toLowerCase().trim();
  if (!w || !j) return 0;
  if (w === j) return 0;
  const hash = (s: string) => {
    let h = 0;
    for (let i = 0; i < s.length; i++) h = (h << 5) - h + s.charCodeAt(i);
    return Math.abs(h);
  };
  return (hash(w + j) % 10) + 1;
}
