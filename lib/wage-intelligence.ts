import { connectDB } from "@/lib/mongodb";
import { Job } from "@/models/Job";

export type WageComparison = "below_average" | "fair" | "competitive";

export interface WageSuggestion {
  averageWage: number;
  comparison: WageComparison;
  suggestion: string;
}

/** Calculate average wage for a skill/location combination. */
export async function getAverageWage(
  skill: string,
  location: string,
  workType: "daily" | "seasonal" | "full_time" | "micro_job"
): Promise<number> {
  await connectDB();

  const jobs = await Job.find({
    requiredSkills: { $in: [skill] },
    location: { $regex: location, $options: "i" },
    workType,
    status: { $in: ["open", "filled"] },
  })
    .select("wage")
    .lean();

  if (jobs.length === 0) {
    return 0;
  }

  const totalWage = jobs.reduce((sum, job) => sum + (job.wage || 0), 0);
  return Math.round(totalWage / jobs.length);
}

/** Compare offered wage with average and return suggestion. */
export async function getWageSuggestion(
  offeredWage: number,
  skill: string,
  location: string,
  workType: "daily" | "seasonal" | "full_time" | "micro_job"
): Promise<WageSuggestion> {
  const averageWage = await getAverageWage(skill, location, workType);

  if (averageWage === 0) {
    return {
      averageWage: 0,
      comparison: "fair",
      suggestion: "No data available for comparison",
    };
  }

  const percentageDiff = ((offeredWage - averageWage) / averageWage) * 100;

  let comparison: WageComparison;
  let suggestion: string;

  if (percentageDiff < -10) {
    comparison = "below_average";
    suggestion = `Your wage is ${Math.abs(Math.round(percentageDiff))}% below the local average`;
  } else if (percentageDiff <= 10) {
    comparison = "fair";
    suggestion = "Your wage matches the local average";
  } else {
    comparison = "competitive";
    suggestion = `Your wage is ${Math.round(percentageDiff)}% above the local average`;
  }

  return {
    averageWage,
    comparison,
    suggestion,
  };
}
