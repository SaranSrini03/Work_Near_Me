import mongoose, { Schema, model, models } from "mongoose";

export interface IWorker {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  name: string;
  skills: string[];
  village: string;
  taluk?: string;
  verifiedStatus: boolean;
  phone: string;
  available: boolean;
  createdAt: Date;
}

const workerSchema = new Schema<IWorker>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, required: true },
    skills: [{ type: String }],
    village: { type: String, required: true },
    taluk: { type: String },
    verifiedStatus: { type: Boolean, default: false },
    phone: { type: String, required: true },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Worker = models.Worker ?? model<IWorker>("Worker", workerSchema);
