import { NextResponse } from "next/server";
import { connectDB } from "@//lib/mongodb";
import { Worker } from "@//models/Worker";
import { Employer } from "@//models/Employer";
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
      village: { $regex: employer.village, $options: "i" },
    })
      .select("skills")
      .lean();

    const skillCounts: Record<string, number> = {};
    COMMON_SKILLS.forEach((skill) => {
      skillCounts[skill] = 0;
    });

    workers.forEach((worker) => {
      worker.skills.forEach((skill: string) => {
        const normalizedSkill = skill.charAt(0).toUpperCase() + skill.slice(1).toLowerCase();
        if (skillCounts[normalizedSkill] !== undefined) {
          skillCounts[normalizedSkill]++;
        } else {
          skillCounts[normalizedSkill] = 1;
        }
      });
    });

    return NextResponse.json(
      {
        village: employer.village,
        skills: Object.entries(skillCounts).map(([name, count]) => ({
          name,
          count,
        })),
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Get skills availability error:", err);
    return NextResponse.json(
      { error: "Failed to fetch skills availability" },
      { status: 500 }
    );
  }
}
