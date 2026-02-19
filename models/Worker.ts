import mongoose, { Schema, model, models } from "mongoose";

export interface ISafetyPrefs {
  noNight: boolean;
  localOnly: boolean;
  verifiedOnly: boolean;
  femaleFriendly: boolean;
  transportProvided: boolean;
}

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
  age?: string;
  gender?: string;
  alternatePhone?: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  experience?: string;
  education?: string;
  emergencyContact?: string;
  emergencyRelation?: string;
  languages?: string[];
  profileImage?: string;
  idProof?: string;
  bankAccount?: string;
  ifscCode?: string;
  upiId?: string;
  safetyPrefs?: ISafetyPrefs;
  coins: number;
  createdAt: Date;
}

const safetyPrefsSchema = new Schema<ISafetyPrefs>(
  {
    noNight: { type: Boolean, default: false },
    localOnly: { type: Boolean, default: false },
    verifiedOnly: { type: Boolean, default: false },
    femaleFriendly: { type: Boolean, default: false },
    transportProvided: { type: Boolean, default: false },
  },
  { _id: false }
);

const workerSchema = new Schema<IWorker>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    name: { type: String, default: "" },
    skills: [{ type: String }],
    village: { type: String, default: "" },
    taluk: { type: String },
    verifiedStatus: { type: Boolean, default: false },
    phone: { type: String, required: true },
    available: { type: Boolean, default: true },
    age: { type: String },
    gender: { type: String },
    alternatePhone: { type: String },
    email: { type: String },
    address: { type: String },
    city: { type: String },
    state: { type: String },
    pincode: { type: String },
    experience: { type: String },
    education: { type: String },
    emergencyContact: { type: String },
    emergencyRelation: { type: String },
    languages: [{ type: String }],
    profileImage: { type: String },
    idProof: { type: String },
    bankAccount: { type: String },
    ifscCode: { type: String },
    upiId: { type: String },
    safetyPrefs: { type: safetyPrefsSchema },
    coins: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Worker = models.Worker ?? model<IWorker>("Worker", workerSchema);
