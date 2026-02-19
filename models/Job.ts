import mongoose, { Schema, model, models } from "mongoose";

export type WorkType = "daily" | "seasonal" | "full_time" | "micro_job";
export type JobStatus = "open" | "filled" | "closed" | "urgent";
export type WageLevel = "low" | "fair" | "high";

export interface IJob {
  _id: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  title: string;
  description: string;
  workType: WorkType;
  wage: number;
  wageUnit: "per_day" | "per_hour";
  location: string;
  village?: string;
  taluk?: string;
  duration?: string;
  workersRequired: number;
  requiredSkills: string[];
  contactMethod: "call" | "whatsapp";
  aiCallEnabled: boolean;
  aiCallTriggered?: boolean;
  urgencyFlag: boolean;
  status: JobStatus;
  employerName: string;
  expiresAt?: Date;
  wageLevel?: WageLevel;
  createdAt: Date;
}

const jobSchema = new Schema<IJob>(
  {
    employerId: { type: Schema.Types.ObjectId, ref: "Employer", required: true },
    title: { type: String, required: true },
    description: { type: String, required: true },
    workType: {
      type: String,
      enum: ["daily", "seasonal", "full_time", "micro_job"],
      required: true,
    },
    wage: { type: Number, required: true },
    wageUnit: { type: String, enum: ["per_day", "per_hour"], default: "per_day" },
    location: { type: String, required: true },
    village: { type: String },
    taluk: { type: String },
    duration: { type: String },
    workersRequired: { type: Number, required: true, default: 1 },
    requiredSkills: [{ type: String }],
    contactMethod: { type: String, enum: ["call", "whatsapp"], default: "call" },
    aiCallEnabled: { type: Boolean, default: false },
    aiCallTriggered: { type: Boolean, default: false },
    urgencyFlag: { type: Boolean, default: false },
    status: {
      type: String,
      enum: ["open", "filled", "closed", "urgent"],
      default: "open",
    },
    employerName: { type: String, required: true },
    expiresAt: { type: Date },
    wageLevel: { type: String, enum: ["low", "fair", "high"] },
  },
  { timestamps: true }
);

export const Job = models.Job ?? model<IJob>("Job", jobSchema);
