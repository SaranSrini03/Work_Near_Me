import mongoose, { Schema, model, models } from "mongoose";

export type InterestStatus = "interested" | "not_interested" | "no_response" | "pending";
export type ApplicationSource = "app" | "ai_call" | "sms";

export interface IApplication {
  _id: mongoose.Types.ObjectId;
  jobId: mongoose.Types.ObjectId;
  workerId: mongoose.Types.ObjectId;
  interestStatus: InterestStatus;
  source: ApplicationSource;
  createdAt: Date;
}

const applicationSchema = new Schema<IApplication>(
  {
    jobId: { type: Schema.Types.ObjectId, ref: "Job", required: true },
    workerId: { type: Schema.Types.ObjectId, ref: "Worker", required: true },
    interestStatus: {
      type: String,
      enum: ["interested", "not_interested", "no_response", "pending"],
      default: "pending",
    },
    source: {
      type: String,
      enum: ["app", "ai_call", "sms"],
      required: true,
    },
  },
  { timestamps: true }
);

applicationSchema.index({ jobId: 1, workerId: 1 }, { unique: true });

export const Application =
  models.Application ?? model<IApplication>("Application", applicationSchema);
