import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { Worker } from "@/models/Worker";
import { User } from "@/models/User";
import { getAuthFromCookie } from "@/lib/auth-server";
import type { UserProfile } from "./types";

function toApiProfile(
  worker: Record<string, unknown> | null,
  phone: string
): UserProfile & { village?: string } {
  if (!worker) {
    return {
      name: "",
      age: "",
      gender: "",
      phone: phone || "",
      alternatePhone: "",
      email: "",
      address: "",
      city: "",
      state: "",
      pincode: "",
      skills: [],
      experience: "",
      education: "",
      emergencyContact: "",
      emergencyRelation: "",
      languages: [],
      profileImage: "",
      idProof: "",
      bankAccount: "",
      ifscCode: "",
      upiId: "",
      safetyPrefs: {
        noNight: false,
        localOnly: false,
        verifiedOnly: false,
        femaleFriendly: false,
        transportProvided: false,
      },
      coins: 0,
    };
  }
  const sp = (worker.safetyPrefs ?? {}) as Record<string, boolean>;
  const city = (worker.city as string) ?? "";
  const village = (worker.village as string) ?? "";
  return {
    name: (worker.name as string) ?? "",
    age: (worker.age as string) ?? "",
    gender: (worker.gender as string) ?? "",
    phone: (worker.phone as string) ?? phone ?? "",
    alternatePhone: (worker.alternatePhone as string) ?? "",
    email: (worker.email as string) ?? "",
    address: (worker.address as string) ?? "",
    city,
    state: (worker.state as string) ?? "",
    pincode: (worker.pincode as string) ?? "",
    skills: Array.isArray(worker.skills) ? (worker.skills as string[]) : [],
    experience: (worker.experience as string) ?? "",
    education: (worker.education as string) ?? "",
    emergencyContact: (worker.emergencyContact as string) ?? "",
    emergencyRelation: (worker.emergencyRelation as string) ?? "",
    languages: Array.isArray(worker.languages) ? (worker.languages as string[]) : [],
    profileImage: (worker.profileImage as string) ?? "",
    idProof: (worker.idProof as string) ?? "",
    bankAccount: (worker.bankAccount as string) ?? "",
    ifscCode: (worker.ifscCode as string) ?? "",
    upiId: (worker.upiId as string) ?? "",
    safetyPrefs: {
      noNight: !!sp.noNight,
      localOnly: !!sp.localOnly,
      verifiedOnly: !!sp.verifiedOnly,
      femaleFriendly: !!sp.femaleFriendly,
      transportProvided: !!sp.transportProvided,
    },
    village,
    coins: (worker.coins as number) ?? 0,
  };
}

export async function GET() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const userId = new mongoose.Types.ObjectId(auth.sub);
    const user = await User.findById(userId).select("phone").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const worker = await Worker.findOne({ userId }).lean();
    const profile = toApiProfile(worker as Record<string, unknown> | null, user.phone ?? "");

    return NextResponse.json(profile, { status: 200 });
  } catch (err) {
    console.error("Seeker profile GET error:", err);
    return NextResponse.json(
      { error: "Failed to fetch profile" },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  const auth = await getAuthFromCookie();
  if (!auth) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await request.json();
    await connectDB();

    const userId = new mongoose.Types.ObjectId(auth.sub);
    const user = await User.findById(userId).select("phone referredBy").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const city = typeof body.city === "string" ? body.city : "";
    const village = (typeof body.village === "string" ? body.village : null) ?? city;
    const update: Record<string, unknown> = {
      phone: user.phone,
      name: typeof body.name === "string" ? body.name : "",
      village: village,
      age: typeof body.age === "string" ? body.age : undefined,
      gender: typeof body.gender === "string" ? body.gender : undefined,
      alternatePhone: typeof body.alternatePhone === "string" ? body.alternatePhone : undefined,
      email: typeof body.email === "string" ? body.email : undefined,
      address: typeof body.address === "string" ? body.address : undefined,
      city: city || undefined,
      state: typeof body.state === "string" ? body.state : undefined,
      pincode: typeof body.pincode === "string" ? body.pincode : undefined,
      skills: Array.isArray(body.skills) ? body.skills : [],
      experience: typeof body.experience === "string" ? body.experience : undefined,
      education: typeof body.education === "string" ? body.education : undefined,
      emergencyContact: typeof body.emergencyContact === "string" ? body.emergencyContact : undefined,
      emergencyRelation: typeof body.emergencyRelation === "string" ? body.emergencyRelation : undefined,
      languages: Array.isArray(body.languages) ? body.languages : [],
      profileImage: typeof body.profileImage === "string" ? body.profileImage : undefined,
      idProof: typeof body.idProof === "string" ? body.idProof : undefined,
      bankAccount: typeof body.bankAccount === "string" ? body.bankAccount : undefined,
      ifscCode: typeof body.ifscCode === "string" ? body.ifscCode : undefined,
      upiId: typeof body.upiId === "string" ? body.upiId : undefined,
    };

    if (body.safetyPrefs && typeof body.safetyPrefs === "object") {
      update.safetyPrefs = {
        noNight: !!body.safetyPrefs.noNight,
        localOnly: !!body.safetyPrefs.localOnly,
        verifiedOnly: !!body.safetyPrefs.verifiedOnly,
        femaleFriendly: !!body.safetyPrefs.femaleFriendly,
        transportProvided: !!body.safetyPrefs.transportProvided,
      };
    }

    const refereeBonus = user.referredBy ? 1 : 0;
    const worker = await Worker.findOneAndUpdate(
      { userId },
      { $set: update, $setOnInsert: { coins: refereeBonus } },
      { upsert: true, new: true }
    ).lean();

    const profile = toApiProfile(worker as Record<string, unknown>, user.phone ?? "");

    return NextResponse.json(profile, { status: 200 });
  } catch (err) {
    console.error("Seeker profile PUT error:", err);
    return NextResponse.json(
      { error: "Failed to save profile" },
      { status: 500 }
    );
  }
}
