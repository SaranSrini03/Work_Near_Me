import mongoose, { Schema, model, models } from "mongoose";

export interface IEmployer {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  village: string;
  taluk?: string;
  verifiedStatus: boolean;
  coins: number;
  balance: number;
  createdAt: Date;
}

const employerSchema = new Schema<IEmployer>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true },
    village: { type: String, required: true },
    taluk: { type: String },
    verifiedStatus: { type: Boolean, default: false },
    coins: { type: Number, default: 10 },
    balance: { type: Number, default: 10000 },
  },
  { timestamps: true }
);

export const Employer = models.Employer ?? model<IEmployer>("Employer", employerSchema);
