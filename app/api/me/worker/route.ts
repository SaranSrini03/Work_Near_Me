import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { Worker } from "@/models/Worker";
import { User } from "@/models/User";
import { getAuthFromCookie } from "@/lib/auth-server";
import mongoose from "mongoose";

export async function GET() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const worker = await Worker.findOne({
      userId: new mongoose.Types.ObjectId(auth.sub),
    }).lean();

    if (!worker) {
      return NextResponse.json({ hasProfile: false, coins: 0 }, { status: 200 });
    }

    return NextResponse.json(
      {
        hasProfile: true,
        worker: {
          id: worker._id.toString(),
          name: worker.name,
          skills: worker.skills ?? [],
          village: worker.village,
          taluk: worker.taluk,
          verifiedStatus: worker.verifiedStatus,
          available: worker.available,
          coins: worker.coins ?? 0,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Worker me GET error:", err);
    return NextResponse.json(
      { error: "Failed to fetch worker profile" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { name, skills, village, taluk, available } = body;

    if (!name || !village) {
      return NextResponse.json(
        { error: "Name and village are required" },
        { status: 400 }
      );
    }

    await connectDB();
    const userId = new mongoose.Types.ObjectId(auth.sub);
    const user = await User.findById(userId).select("phone").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const worker = await Worker.findOneAndUpdate(
      { userId },
      {
        name: String(name),
        skills: Array.isArray(skills) ? skills : [],
        village: String(village),
        taluk: taluk != null ? String(taluk) : undefined,
        available: available !== false,
        phone: user.phone,
      },
      { upsert: true, new: true }
    ).lean();

    return NextResponse.json(
      {
        worker: {
          id: worker._id.toString(),
          name: worker.name,
          skills: worker.skills ?? [],
          village: worker.village,
          taluk: worker.taluk,
          verifiedStatus: worker.verifiedStatus,
          available: worker.available,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("Worker me POST error:", err);
    return NextResponse.json(
      { error: "Failed to save worker profile" },
      { status: 500 }
    );
  }
}
