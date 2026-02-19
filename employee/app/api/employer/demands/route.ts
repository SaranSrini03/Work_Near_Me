import { NextResponse } from "next/server";
import { connectDB } from "@//lib/mongodb";
import { Worker } from "@//models/Worker";
import { Employer } from "@//models/Employer";
import { EmployerBid } from "@//models/EmployerBid";
import { getAuthFromCookie } from "@//lib/auth-server";

const COMMON_SKILLS = [
  "Farm Workers",
  "Masons",
  "Drivers",
  "Electricians",
  "Tailors",
  "Carpenters",
  "Plumbers",
  "Painters",
];

/** Demand = skill + village with worker count. Employers bid on demands. */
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

    const workers = await Worker.find({
      available: true,
      skills: { $exists: true, $ne: [] },
    })
      .select("skills village")
      .lean();

    const demandMap = new Map<string, number>();
    for (const w of workers) {
      const village = (w.village ?? "").trim() || "Unknown";
      for (const skill of w.skills ?? []) {
        const normalized = skill.charAt(0).toUpperCase() + skill.slice(1).toLowerCase();
        if (!COMMON_SKILLS.includes(normalized)) continue;
        const key = `${normalized}|${village}`;
        demandMap.set(key, (demandMap.get(key) ?? 0) + 1);
      }
    }

    const demands = Array.from(demandMap.entries())
      .map(([key, count]) => {
        const [skill, village] = key.split("|");
        return { skill, village, count };
      })
      .filter((d) => d.count > 0)
      .sort((a, b) => b.count - a.count);

    const bidCounts = await EmployerBid.aggregate<{
      skill: string;
      village: string;
      count: number;
    }>([
      { $match: { status: "pending" } },
      { $group: { _id: { skill: "$skill", village: "$village" }, count: { $sum: 1 } } },
    ]);
    const bidCountMap = new Map<string, number>();
    for (const b of bidCounts) {
      bidCountMap.set(`${b._id.skill}|${b._id.village}`, b.count);
    }

    const demandsWithBids = demands.map((d) => ({
      skill: d.skill,
      village: d.village,
      workerCount: d.count,
      bidCount: bidCountMap.get(`${d.skill}|${d.village}`) ?? 0,
    }));

    return NextResponse.json(demandsWithBids, { status: 200 });
  } catch (err) {
    console.error("Get demands error:", err);
    return NextResponse.json(
      { error: "Failed to fetch demands" },
      { status: 500 }
    );
  }
}
