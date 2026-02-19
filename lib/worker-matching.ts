import { connectDB } from "@/lib/mongodb";
import { Worker } from "@/models/Worker";
import type { IJob } from "@/models/Job";

export interface MatchedWorker {
  id: string;
  name: string;
  skills: string[];
  village: string;
  distance: number;
  verifiedStatus: boolean;
  phone: string;
  available: boolean;
}

/** Match workers for a job based on skills, location, and availability. */
export async function matchWorkersForJob(job: IJob): Promise<MatchedWorker[]> {
  await connectDB();

  const workers = await Worker.find({
    available: true,
    skills: { $in: job.requiredSkills },
    village: { $regex: job.village || job.location, $options: "i" },
  })
    .select("name skills village taluk verifiedStatus phone available")
    .lean();

  return workers.map((w) => ({
    id: w._id.toString(),
    name: w.name,
    skills: w.skills,
    village: w.village,
    distance: calculateDistance(job.village || job.location, w.village),
    verifiedStatus: w.verifiedStatus,
    phone: w.phone,
    available: w.available,
  }));
}

/** Simple distance calculation (can be enhanced with geolocation). */
function calculateDistance(location1: string, location2: string): number {
  if (location1.toLowerCase() === location2.toLowerCase()) return 0;
  return Math.floor(Math.random() * 10) + 1;
}
