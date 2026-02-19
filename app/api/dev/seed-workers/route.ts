import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/mongodb";
import { Worker } from "@/models/Worker";
import { User } from "@/models/User";
import mongoose from "mongoose";

const VILLAGES = ["Kattur", "Melur", "Thiruvannamalai", "Vellore", "Kanchipuram"];
const SKILL_SETS: string[][] = [
  ["Farm Workers", "Masons"],
  ["Masons", "Carpenters"],
  ["Drivers", "Electricians"],
  ["Electricians", "Plumbers"],
  ["Tailors", "Painters"],
  ["Farm Workers"],
  ["Masons", "Painters"],
  ["Drivers"],
  ["Plumbers", "Electricians"],
  ["Carpenters", "Masons"],
];
const NAMES = [
  "Ramesh",
  "Suresh",
  "Murugan",
  "Lakshman",
  "Arun",
  "Kumar",
  "Raj",
  "Vijay",
  "Senthil",
  "Prakash",
];

/** Seed sample workers for testing. Only runs when no workers exist. */
export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Not available in production" }, { status: 403 });
  }

  try {
    await connectDB();

    const existing = await Worker.countDocuments();
    if (existing > 0) {
      return NextResponse.json(
        { message: "Workers already exist", count: existing },
        { status: 200 }
      );
    }

    const users = await User.find().limit(20).select("_id").lean();
    const userIds = users.map((u) => u._id);

    if (userIds.length < 10) {
      const hashed = await bcrypt.hash("seedworker1", 10);
      for (let i = 0; i < 10; i++) {
        const phone = `9999999${String(i).padStart(4, "0")}`;
        const existingUser = await User.findOne({ phone });
        if (!existingUser) {
          const newUser = await User.create({
            phone,
            password: hashed,
          });
          userIds.push(newUser._id);
        }
      }
    }

    const workersToCreate = Math.min(10, userIds.length);
    const created = [];

    for (let i = 0; i < workersToCreate; i++) {
      const userId = userIds[i] ?? new mongoose.Types.ObjectId();
      const worker = await Worker.create({
        userId,
        name: NAMES[i % NAMES.length] + " " + (i + 1),
        skills: SKILL_SETS[i % SKILL_SETS.length],
        village: VILLAGES[i % VILLAGES.length],
        taluk: "Block " + (i % 3),
        verifiedStatus: i % 3 === 0,
        phone: `9876543${String(i).padStart(4, "0")}`,
        available: true,
      });
      created.push(worker._id.toString());
    }

    return NextResponse.json(
      { message: "Workers seeded", count: created.length, ids: created },
      { status: 201 }
    );
  } catch (err) {
    console.error("Seed workers error:", err);
    return NextResponse.json(
      { error: "Failed to seed workers" },
      { status: 500 }
    );
  }
}
