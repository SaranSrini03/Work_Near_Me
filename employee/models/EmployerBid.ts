import mongoose, { Schema, model, models } from "mongoose";

export type EmployerBidStatus = "pending" | "accepted" | "rejected";

export interface IEmployerBid {
  _id: mongoose.Types.ObjectId;
  employerId: mongoose.Types.ObjectId;
  skill: string;
  village: string;
  bidAmount: number;
  wageUnit: "per_day" | "per_hour";
  workersNeeded: number;
  message?: string;
  status: EmployerBidStatus;
  createdAt: Date;
}

const employerBidSchema = new Schema<IEmployerBid>(
  {
    employerId: { type: Schema.Types.ObjectId, ref: "Employer", required: true },
    skill: { type: String, required: true },
    village: { type: String, required: true },
    bidAmount: { type: Number, required: true, min: 0 },
    wageUnit: {
      type: String,
      enum: ["per_day", "per_hour"],
      default: "per_day",
      required: true,
    },
    workersNeeded: { type: Number, required: true, min: 1 },
    message: { type: String, default: "" },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

employerBidSchema.index({ employerId: 1, skill: 1, village: 1 }, { unique: true });
employerBidSchema.index({ skill: 1, village: 1, status: 1 });

export const EmployerBid =
  models.EmployerBid ?? model<IEmployerBid>("EmployerBid", employerBidSchema);
