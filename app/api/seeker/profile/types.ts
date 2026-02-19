export interface UserProfile {
  name: string;
  age: string;
  gender: string;
  phone: string;
  alternatePhone: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  skills: string[];
  experience: string;
  education: string;
  emergencyContact: string;
  emergencyRelation: string;
  languages: string[];
  profileImage: string;
  idProof: string;
  bankAccount: string;
  ifscCode: string;
  upiId: string;
  coins?: number;
  safetyPrefs?: {
    noNight: boolean;
    localOnly: boolean;
    verifiedOnly: boolean;
    femaleFriendly: boolean;
    transportProvided: boolean;
  };
}
