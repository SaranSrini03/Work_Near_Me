"use client";

import { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Home,
  Map,
  Briefcase,
  User,
  MapPin,
  Search,
  Mic,
  Shield,
  AlertTriangle,
  Wifi,
  WifiOff,
  Navigation,
  DollarSign,
  CheckCircle,
  Clock,
  Camera,
  Edit2,
  Award,
  TrendingUp,
  Filter,
  X,
  Bell,
  Volume2,
  Globe,
  BookOpen,
  Copy,
  Share2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LogoutButton } from "@/components/LogoutButton";
import { JobsList } from "@/components/jobs/JobsList";
import dynamic from "next/dynamic";

const JobsMap = dynamic(() => import("@/components/jobs/JobsMap").then((m) => m.JobsMap), {
  ssr: false,
  loading: () => (
    <div className="flex items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900/50 h-[300px]">
      <span className="text-zinc-500 text-sm">Loading map...</span>
    </div>
  ),
});
import { IVRVoiceChat } from "@/components/ivr/IVRVoiceChat";
import { LanguageSelector } from "@/components/LanguageSelector";
import type { JobForWorker } from "@/lib/get-jobs-for-worker";
import { useLanguage } from "@/lib/language-context";
import { loadStoredLocation, saveStoredLocation } from "@/lib/location-storage";

type Tab = "home" | "map" | "jobs" | "heatmap" | "profile";
type EmergencyType = "weather" | "safety" | "health" | null;
type EmergencyLang = "en" | "ta" | "hi" | "kn" | "te" | "ml" | "ko";

const stateToLanguage: Record<string, EmergencyLang> = {
  "Tamil Nadu": "ta",
  "Puducherry": "ta",
  "Andaman and Nicobar Islands": "ta",
  "Andhra Pradesh": "hi",
  "Arunachal Pradesh": "hi",
  "Assam": "hi",
  "Bihar": "hi",
  "Chhattisgarh": "hi",
  "Goa": "hi",
  "Gujarat": "hi",
  "Haryana": "hi",
  "Himachal Pradesh": "hi",
  "Jharkhand": "hi",
  "Karnataka": "hi",
  "Kerala": "hi",
  "Madhya Pradesh": "hi",
  "Maharashtra": "hi",
  "Manipur": "hi",
  "Meghalaya": "hi",
  "Mizoram": "hi",
  "Nagaland": "hi",
  "Odisha": "hi",
  "Punjab": "hi",
  "Rajasthan": "hi",
  "Sikkim": "hi",
  "Telangana": "hi",
  "Tripura": "hi",
  "Uttar Pradesh": "hi",
  "Uttarakhand": "hi",
  "West Bengal": "hi",
  "Delhi": "hi",
  "Chandigarh": "hi",
};

const emergencyTranslations: Record<EmergencyLang, {
  title: string;
  callEmergency: string;
  reportSafety: string;
  helpline: string;
  calling: string;
  addPhoneFirst: string;
  callInitiated: string;
  directDial: string;
  talkToAI: string;
  tapToSpeak: string;
  listening: string;
  thinking: string;
  speaking: string;
  typeHere?: string;
}> = {
  en: {
    title: "Voice Job Assistant",
    callEmergency: "Talk to AI Assistant",
    reportSafety: "Report Safety Issue",
    helpline: "Contact Helpline",
    calling: "Calling...",
    addPhoneFirst: "Add phone in Profile first",
    callInitiated: "Calling your phone. Answer to connect.",
    directDial: "Direct dial 108",
    talkToAI: "Talk to AI",
    tapToSpeak: "Tap to start",
    listening: "Listening...",
    thinking: "Thinking...",
    speaking: "Speaking...",
    typeHere: "Or type here...",
  },
  ta: {
    title: "குரல் வேலை உதவி",
    callEmergency: "அவசர அழைப்பு (108)",
    reportSafety: "பாதுகாப்பு பிரச்சனை அறிவி",
    helpline: "ஹெல்ப்லைனைத் தொடர்பு கொள்",
    calling: "அழைக்கிறது...",
    addPhoneFirst: "முதலில் சுயவிவரத்தில் தொலைபேசி சேர்",
    callInitiated: "உங்கள் தொலைபேசிக்கு அழைக்கிறது. இணைய சரிசெய்ய பதிலளிக்கவும்.",
    directDial: "108 நேரடி அழைப்பு",
    talkToAI: "AI உடன் பேசுங்கள்",
    tapToSpeak: "தொடங்க தட்டவும்",
    listening: "கேட்கிறது...",
    thinking: "சிந்திக்கிறது...",
    speaking: "பேசுகிறது...",
    typeHere: "அல்லது இங்கே தட்டச்சு செய்யுங்கள்...",
  },
  hi: {
    title: "वॉयस जॉब असिस्टेंट",
    callEmergency: "आपातकालीन कॉल (108)",
    reportSafety: "सुरक्षा समस्या की रिपोर्ट करें",
    helpline: "हेल्पलाइन से संपर्क करें",
    calling: "कॉल हो रही है...",
    addPhoneFirst: "पहले प्रोफाइल में फोन नंबर जोड़ें",
    callInitiated: "आपके फोन पर कॉल हो रही है। जुड़ने के लिए उठाएं।",
    directDial: "108 सीधा डायल",
    talkToAI: "AI से बात करें",
    tapToSpeak: "शुरू करने के लिए टैप करें",
    listening: "सुन रहा है...",
    thinking: "सोच रहा है...",
    speaking: "बोल रहा है...",
    typeHere: "या यहाँ टाइप करें...",
  },
  kn: {
    title: "ವಾಯ್ಸ್ ಜಾಬ್ ಅಸಿಸ್ಟೆಂಟ್",
    callEmergency: "ಎಮರ್ಜೆನ್ಸಿ ಕಾಲ್ (108)",
    reportSafety: "ಭದ್ರತಾ ಸಮಸ್ಯೆ ವರದಿ ಮಾಡಿ",
    helpline: "ಹೆಲ್ಪ್‌ಲೈನ್ ಸಂಪರ್ಕಿಸಿ",
    calling: "ಕರೆ ಮಾಡುತ್ತಿದೆ...",
    addPhoneFirst: "ಮೊದಲು ಪ್ರೊಫೈಲ್ನಲ್ಲಿ ಫೋನ್ ಸೇರಿಸಿ",
    callInitiated: "ನಿಮ್ಮ ಫೋನ್‌ಗೆ ಕರೆ ಮಾಡುತ್ತಿದೆ. ಸಂಪರ್ಕಿಸಲು ಉತ್ತರಿಸಿ.",
    directDial: "108 ನೇರ ಡಯಲ್",
    talkToAI: "AI ಜೊತೆ ಮಾತನಾಡಿ",
    tapToSpeak: "ಪ್ರಾರಂಭಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ",
    listening: "ಕೇಳುತ್ತಿದೆ...",
    thinking: "ಯೋಚಿಸುತ್ತಿದೆ...",
    speaking: "ಮಾತನಾಡುತ್ತಿದೆ...",
    typeHere: "ಅಥವಾ ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ...",
  },
  te: {
    title: "వాయిస్ జాబ్ అసిస్టెంట్",
    callEmergency: "ఎమర్జెన్సీ కాల్ (108)",
    reportSafety: "భద్రతా సమస్య రిపోర్ట్ చేయండి",
    helpline: "హెల్ప్‌లైన్ సంప్రదించండి",
    calling: "కాల్ చేస్తోంది...",
    addPhoneFirst: "మొదట ప్రొఫైల్‌లో ఫోన్ జోడించండి",
    callInitiated: "మీ ఫోన్‌కు కాల్ చేస్తోంది. కనెక్ట్ కావడానికి జవాబు ఇవ్వండి.",
    directDial: "108 డైరెక్ట్ డయల్",
    talkToAI: "AIతో మాట్లాడండి",
    tapToSpeak: "ప్రారంభించడానికి టాప్ చేయండి",
    listening: "వినడం...",
    thinking: "ఆలోచిస్తోంది...",
    speaking: "మాట్లాడుతోంది...",
    typeHere: "లేదా ఇక్కడ టైప్ చేయండి...",
  },
  ml: {
    title: "വോയിസ് ജോബ് അസിസ്റ്റന്റ്",
    callEmergency: "എമർജൻസി കോൾ (108)",
    reportSafety: "സുരക്ഷാ പ്രശ്നം റിപ്പോർട്ട് ചെയ്യുക",
    helpline: "ഹെൽപ്പ്‌ലൈൻ സമ്പർക്കം",
    calling: "കോൾ ചെയ്യുന്നു...",
    addPhoneFirst: "ആദ്യം പ്രൊഫൈലിൽ ഫോൺ ചേർക്കുക",
    callInitiated: "നിങ്ങളുടെ ഫോണിൽ കോൾ ചെയ്യുന്നു. കണക്റ്റ് ചെയ്യാൻ മറുപടി നൽകുക.",
    directDial: "108 ഡയറക്ട് ഡയൽ",
    talkToAI: "AI യോട് സംസാരിക്കുക",
    tapToSpeak: "ആരംഭിക്കാൻ ടാപ്പ് ചെയ്യുക",
    listening: "കേൾക്കുന്നു...",
    thinking: "ചിന്തിക്കുന്നു...",
    speaking: "സംസാരിക്കുന്നു...",
    typeHere: "അല്ലെങ്കിൽ ഇവിടെ ടൈപ്പ് ചെയ്യുക...",
  },
  ko: {
    title: "음성 일자리 도우미",
    callEmergency: "긴급 전화 (108)",
    reportSafety: "안전 문제 신고",
    helpline: "헬프라인 연락",
    calling: "연결 중...",
    addPhoneFirst: "먼저 프로필에 전화번호를 추가하세요",
    callInitiated: "전화를 연결하고 있습니다. 받아서 연결하세요.",
    directDial: "108 직접 전화",
    talkToAI: "AI와 대화",
    tapToSpeak: "시작하려면 탭하세요",
    listening: "듣는 중...",
    thinking: "생각 중...",
    speaking: "말하는 중...",
    typeHere: "또는 여기에 입력하세요...",
  },
};

interface SafetyPreferences {
  noNight: boolean;
  localOnly: boolean;
  verifiedOnly: boolean;
  femaleFriendly: boolean;
  transportProvided: boolean;
}

interface UserProfile {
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
}

export default function JobSeekerDashboard() {
  const router = useRouter();
  const { t, language } = useLanguage();

  // State Management
  const [activeTab, setActiveTab] = useState<Tab>("home");
  const [searchTerm, setSearchTerm] = useState("");
  const [location, setLocation] = useState("Thiruvallur");
  const [manualLocation, setManualLocation] = useState("");
  const [isOnline, setIsOnline] = useState(true);
  const [emergency, setEmergency] = useState<EmergencyType>(null);
  const [showEmergencyModal, setShowEmergencyModal] = useState(false);
  const [voiceUseSimpleGreeting, setVoiceUseSimpleGreeting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [lowLiteracyMode, setLowLiteracyMode] = useState(false);
  const [voiceInput, setVoiceInput] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [notifications, setNotifications] = useState(3);
  const [showProfilePreview, setShowProfilePreview] = useState(false);
  const [profileCompletion, setProfileCompletion] = useState(45);
  const [jobs, setJobs] = useState<JobForWorker[]>([]);
  const [jobsLoading, setJobsLoading] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileSaveStatus, setProfileSaveStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [coins, setCoins] = useState(0);
  const [stats, setStats] = useState({
    jobsAvailable: 0,
    applicationsCount: 0,
    totalEarned: 0,
    jobsCompleted: 0,
    avgEarned: 0,
    pending: 0,
  });
  const [locationInfo, setLocationInfo] = useState<{ district: string; state: string } | null>(null);
  const [locationFilterString, setLocationFilterString] = useState("");
  const [locationBasedFilter, setLocationBasedFilter] = useState(true);

  const LOCATION_OPTIONS = [
    "Chennai", "Thiruvallur", "Kancheepuram", "Coimbatore", "Madurai", "Tiruchirappalli",
    "Salem", "Tirunelveli", "Erode", "Vellore", "Bangalore", "Hyderabad", "Mumbai",
    "Delhi", "Kolkata", "Pune", "Ahmedabad", "Kochi", "Mysore", "Vijayawada",
  ];
  const [referralData, setReferralData] = useState<{
    code: string;
    shareUrl: string;
    referredCount: number;
  } | null>(null);

  // Safety Preferences
  const [safetyPrefs, setSafetyPrefs] = useState<SafetyPreferences>({
    noNight: false,
    localOnly: false,
    verifiedOnly: false,
    femaleFriendly: false,
    transportProvided: false,
  });

  // User Profile State
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    age: "",
    gender: "",
    phone: "",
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
  });

  // Use real stats; fallback to 0 when not available
  const totalEarned = stats.totalEarned;
  const jobsCount = stats.jobsCompleted > 0 ? stats.jobsCompleted : stats.applicationsCount;
  const pendingAmount = stats.pending;

  useEffect(() => {
    const stored = loadStoredLocation();
    if (stored && stored.locationString) {
      setLocationInfo({ district: stored.district, state: stored.state });
      setLocationFilterString(stored.locationString);
    } else {
      setLocationBasedFilter(false);
    }
  }, []);

  // Network Detection
  useEffect(() => {
    setIsOnline(navigator.onLine);
    const online = () => setIsOnline(true);
    const offline = () => setIsOnline(false);
    window.addEventListener("online", online);
    window.addEventListener("offline", offline);
    return () => {
      window.removeEventListener("online", online);
      window.removeEventListener("offline", offline);
    };
  }, []);

  // Fetch jobs from API (for jobs and heatmap tabs)
  useEffect(() => {
    if (activeTab !== "jobs" && activeTab !== "heatmap" && activeTab !== "map") return;
    setJobsLoading(true);
    fetch("/api/jobs", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : []))
      .then((data: JobForWorker[]) => setJobs(Array.isArray(data) ? data : []))
      .catch(() => setJobs([]))
      .finally(() => setJobsLoading(false));
  }, [activeTab]);

  function refreshStats() {
    fetch("/api/seeker/stats", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setCoins(data.coins ?? 0);
          setStats({
            jobsAvailable: data.jobsAvailable ?? 0,
            applicationsCount: data.applicationsCount ?? 0,
            totalEarned: data.totalEarned ?? 0,
            jobsCompleted: data.jobsCompleted ?? 0,
            avgEarned: data.avgEarned ?? 0,
            pending: data.pending ?? 0,
          });
        }
      })
      .catch(() => {});
  }

  useEffect(() => {
    refreshStats();
  }, []);

  useEffect(() => {
    if (activeTab === "home") refreshStats();
  }, [activeTab]);

  // Fetch profile from API (when profile tab is active)
  useEffect(() => {
    if (activeTab !== "profile") return;
    setProfileLoading(true);
    fetch("/api/seeker/profile", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data === "object") {
          if (typeof data.coins === "number") setCoins(data.coins);
          setProfile({
            name: data.name ?? "",
            age: data.age ?? "",
            gender: data.gender ?? "",
            phone: data.phone ?? "",
            alternatePhone: data.alternatePhone ?? "",
            email: data.email ?? "",
            address: data.address ?? "",
            city: data.city ?? "",
            state: data.state ?? "",
            pincode: data.pincode ?? "",
            skills: Array.isArray(data.skills) ? data.skills : [],
            experience: data.experience ?? "",
            education: data.education ?? "",
            emergencyContact: data.emergencyContact ?? "",
            emergencyRelation: data.emergencyRelation ?? "",
            languages: Array.isArray(data.languages) ? data.languages : [],
            profileImage: data.profileImage ?? "",
            idProof: data.idProof ?? "",
            bankAccount: data.bankAccount ?? "",
            ifscCode: data.ifscCode ?? "",
            upiId: data.upiId ?? "",
          });
          if (data.safetyPrefs && typeof data.safetyPrefs === "object") {
            setSafetyPrefs({
              noNight: !!data.safetyPrefs.noNight,
              localOnly: !!data.safetyPrefs.localOnly,
              verifiedOnly: !!data.safetyPrefs.verifiedOnly,
              femaleFriendly: !!data.safetyPrefs.femaleFriendly,
              transportProvided: !!data.safetyPrefs.transportProvided,
            });
          }
          if (data.city || data.village) {
            setLocation((data.city as string) || (data.village as string) || location);
          }
        }
      })
      .catch(() => {})
      .finally(() => setProfileLoading(false));
  }, [activeTab]);

  useEffect(() => {
    if (activeTab !== "profile") return;
    fetch("/api/referral", { credentials: "include" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && typeof data.code === "string") {
          setReferralData({
            code: data.code,
            shareUrl: typeof data.shareUrl === "string" ? data.shareUrl : "",
            referredCount: typeof data.referredCount === "number" ? data.referredCount : 0,
          });
        }
      })
      .catch(() => {});
  }, [activeTab]);

  const handleUseGPS = () => {
    setIsLoading(true);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation(
            `Lat ${pos.coords.latitude.toFixed(2)}, Lng ${pos.coords.longitude.toFixed(2)}`
          );
          setIsLoading(false);
        },
        (error) => {
          console.error("GPS Error:", error);
          setIsLoading(false);
        }
      );
    }
  };

  function fetchLocationInfo(): Promise<{ district: string; state: string } | null> {
    return new Promise((resolve) => {
      if (typeof navigator === "undefined" || !navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        resolve(null);
        return;
      }
      const options: PositionOptions = {
        enableHighAccuracy: false,
        timeout: 15000,
        maximumAge: 300000,
      };
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const lat = pos.coords.latitude;
          const lon = pos.coords.longitude;
          try {
            const res = await fetch(
              `/api/geocode/reverse?lat=${lat}&lon=${lon}`,
              { credentials: "include" }
            );
            const data = await res.json();
            if (!res.ok) throw new Error(data.error ?? "Geocoding failed");
            const info = {
              district: (data.district ?? "Unknown").trim() || "Unknown",
              state: (data.state ?? "Unknown").trim() || "Unknown",
            };
            resolve(info);
          } catch (err) {
            console.error("Reverse geocode error:", err);
            resolve({ district: "Unknown", state: "Unknown" });
          }
        },
        (error: GeolocationPositionError) => {
          console.error("Geolocation error:", error.code, error.message);
          resolve(null);
        },
        options
      );
    });
  }

  async function handleGetLocation() {
    setIsLoading(true);
    setLocationInfo(null);
    const info = await fetchLocationInfo();
    if (info) {
      setLocationInfo(info);
      const locStr = (info.district !== "Unknown" ? info.district : info.state) || "";
      if (locStr) {
        setLocationFilterString(locStr);
        saveStoredLocation({ district: info.district, state: info.state, locationString: locStr });
      }
    }
    setIsLoading(false);
  }

  function handleSelectLocation(value: string) {
    const trimmed = value.trim();
    if (!trimmed) return;
    setLocationFilterString(trimmed);
    setLocationInfo((prev) => ({
      district: prev?.district ?? trimmed,
      state: prev?.state ?? trimmed,
    }));
    saveStoredLocation({
      district: trimmed,
      state: locationInfo?.state ?? trimmed,
      locationString: trimmed,
    });
  }

  function handleSpeakerClick() {
    setVoiceUseSimpleGreeting(true);
    setShowEmergencyModal(true);
  }

  function handleCallClick() {
    setVoiceUseSimpleGreeting(false);
    setShowEmergencyModal(true);
  }

  function handleVoiceAction(intent: "jobs" | "employer" | "profile" | "home" | "repeat" | "human") {
    setShowEmergencyModal(false);
    if (intent === "jobs") router.push("/jobs");
    else if (intent === "profile") setActiveTab("profile");
    else if (intent === "home") setActiveTab("home");
  }

  // Voice Input
  const startVoiceInput = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      setIsListening(true);
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = 'en-US';
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setVoiceInput(transcript);
        setSearchTerm(transcript);
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
        alert("Voice input failed. Please try again.");
      };

      recognition.start();
    } else {
      alert("Voice input is not supported in your browser.");
    }
  };

  // Filtered Jobs (for Jobs tab)
  const filteredJobs = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    const locStr = locationFilterString.trim().toLowerCase();
    return jobs.filter((job) => {
      const matchesSearch =
        term === "" ||
        job.title.toLowerCase().includes(term) ||
        job.employerName.toLowerCase().includes(term) ||
        job.location.toLowerCase().includes(term) ||
        (job.workType ?? "").toLowerCase().includes(term);
      const matchesSafety = !safetyPrefs.verifiedOnly || job.employerVerified;
      const matchesDistance =
        !safetyPrefs.localOnly || (job.distanceKm != null && job.distanceKm <= 10);
      const matchesLocation =
        !locationBasedFilter ||
        !locStr ||
        job.location.toLowerCase().includes(locStr) ||
        locStr.includes(job.location.toLowerCase());
      return matchesSearch && matchesSafety && matchesDistance && matchesLocation;
    });
  }, [jobs, searchTerm, safetyPrefs, locationBasedFilter, locationFilterString]);

  // Heatmap Color Logic
  const getHeatGradient = (level: number) => {
    if (level >= 8) return "from-red-600 to-orange-500";
    if (level >= 5) return "from-orange-500 to-yellow-500";
    return "from-green-500 to-emerald-500";
  };

  async function handleSaveProfile() {
    setProfileSaveStatus("saving");
    try {
      const res = await fetch("/api/seeker/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          ...profile,
          safetyPrefs: safetyPrefs,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setProfileSaveStatus("saved");
        setTimeout(() => setProfileSaveStatus("idle"), 2000);
      } else {
        setProfileSaveStatus("error");
        setTimeout(() => setProfileSaveStatus("idle"), 3000);
      }
    } catch {
      setProfileSaveStatus("error");
      setTimeout(() => setProfileSaveStatus("idle"), 3000);
    }
  }

  // Profile Completion Calculator
  const calculateProfileCompletion = () => {
    const fields = Object.values(profile).filter(value => 
      typeof value === 'string' ? value !== '' : 
      Array.isArray(value) ? value.length > 0 : true
    ).length;
    const totalFields = Object.keys(profile).length;
    return Math.round((fields / totalFields) * 100);
  };

  useEffect(() => {
    setProfileCompletion(calculateProfileCompletion());
  }, [profile]);

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      {/* Emergency Modal */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative w-[320px] h-[320px] rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 shadow-2xl flex flex-col overflow-hidden">
            <button
              type="button"
              onClick={() => setShowEmergencyModal(false)}
              className="absolute top-3 right-3 z-10 rounded-full p-1.5 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="flex flex-col items-center justify-center flex-1 p-6">
              <p className="text-xs font-medium text-white/70 uppercase tracking-wider mb-4">
                {emergencyTranslations[language as EmergencyLang]?.title ?? emergencyTranslations.en.title}
              </p>
              <IVRVoiceChat
                lang={language as EmergencyLang}
                simpleGreeting={voiceUseSimpleGreeting}
                onAction={handleVoiceAction}
                translations={{
                  tapToSpeak: emergencyTranslations[language as EmergencyLang]?.tapToSpeak ?? emergencyTranslations.en.tapToSpeak,
                  listening: emergencyTranslations[language as EmergencyLang]?.listening ?? emergencyTranslations.en.listening,
                  speaking: emergencyTranslations[language as EmergencyLang]?.speaking ?? emergencyTranslations.en.speaking,
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Header - minimal */}
      <header className="sticky top-0 z-10 border-b border-zinc-800/80 bg-black/90 backdrop-blur-sm">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
          <h1 className="text-sm font-medium tracking-tight text-zinc-100">{t("appName")}</h1>
          <div className="flex items-center gap-1">
            <LanguageSelector />
            <span className="rounded px-2 py-0.5 text-xs text-zinc-500">{coins} {t("coins")}</span>
            <button
              type="button"
              onClick={handleGetLocation}
              disabled={isLoading}
              title="Location"
              className="rounded p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
            >
              <MapPin className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={handleSpeakerClick}
              title="Voice: What can I help you with?"
              className="rounded p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 transition-colors"
            >
              <Volume2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setLowLiteracyMode(!lowLiteracyMode)}
              className={`rounded px-2 py-1 text-xs ${lowLiteracyMode ? "bg-zinc-700 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"}`}
            >
              <BookOpen className="h-4 w-4 inline mr-1 -mt-0.5" />
              {t("voice")}
            </button>
            {lowLiteracyMode && (
              <button
                type="button"
                onClick={startVoiceInput}
                className="rounded p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
              >
                <Mic className={`h-4 w-4 ${isListening ? "animate-pulse text-red-400" : ""}`} />
              </button>
            )}
            <span className={`w-2 h-2 rounded-full ${isOnline ? "bg-emerald-500/80" : "bg-red-500/80"}`} title={isOnline ? t("online") : t("offline")} />
            <button type="button" className="rounded p-2 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 relative">
              <Bell className="h-4 w-4" />
              {notifications > 0 && (
                <span className="absolute top-0.5 right-0.5 w-2 h-2 rounded-full bg-red-500" />
              )}
            </button>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-6 pb-24">
        <div className="mb-4 rounded-lg border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-sm text-zinc-400">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex-1 min-w-0">
              {locationInfo ? (
                <>
                  <span className="font-medium text-zinc-200">{locationInfo.district}</span>
                  <span className="mx-2">·</span>
                  <span>{locationInfo.state}</span>
                </>
              ) : (
                <span className="text-zinc-500">{t("location")}</span>
              )}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleGetLocation}
                disabled={isLoading}
                className="rounded px-2 py-1 text-xs text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
              >
                {isLoading ? "..." : t("getLocation")}
              </button>
              <button
                type="button"
                onClick={() => setLocationBasedFilter(!locationBasedFilter)}
                className={`rounded px-2 py-1 text-xs font-medium ${
                  locationBasedFilter
                    ? "bg-zinc-600 text-zinc-100"
                    : "bg-zinc-800 text-zinc-500 hover:text-zinc-300"
                }`}
              >
                {locationBasedFilter ? t("locationOn") : t("locationOff")}
              </button>
              <select
                value={locationFilterString || ""}
                onChange={(e) => handleSelectLocation(e.target.value)}
                className="rounded border border-zinc-700 bg-zinc-900/50 px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-600"
              >
                <option value="">{t("selectLocation")}</option>
                {LOCATION_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {emergency && (
          <div className="mb-4 flex items-center justify-between rounded-lg border border-red-900/50 bg-red-950/30 px-4 py-3">
            <span className="text-sm text-red-400">{emergency === "weather" ? t("heavyRain") : t("safetyAlert")}</span>
            <Button variant="destructive" size="sm" onClick={handleCallClick}>
              {t("getHelp")}
            </Button>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="mb-4 space-y-2">
            <div className="flex gap-2">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
                <Input
                  type="text"
                  placeholder="Search..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-9 pr-9 border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500 focus-visible:ring-zinc-600"
                />
                {lowLiteracyMode && (
                  <button
                    type="button"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    onClick={startVoiceInput}
                  >
                    <Mic className={`h-4 w-4 ${isListening ? "animate-pulse text-red-400" : ""}`} />
                  </button>
                )}
              </div>
              <Button variant="outline" size="icon" onClick={() => setShowFilters(!showFilters)} className="border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
                <Filter className="h-4 w-4" />
              </Button>
            </div>

            {showFilters && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 space-y-4">
                {Object.entries(safetyPrefs).map(([key, value]) => (
                  <label key={key} className="flex items-center gap-2 text-sm text-zinc-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={value}
                      onChange={() => setSafetyPrefs((prev) => ({ ...prev, [key]: !value }))}
                      className="rounded border-zinc-600 bg-zinc-800"
                    />
                    <span>{key.replace(/([A-Z])/g, " $1").trim()}</span>
                  </label>
                ))}
              </div>
            )}
          </div>
        )}

        <div className="flex gap-1 mb-6 rounded-lg bg-zinc-900/50 p-1">
          {[
            { id: "home", icon: Home, labelKey: "home" as const },
            { id: "map", icon: Map, labelKey: "map" as const },
            { id: "jobs", icon: Briefcase, labelKey: "jobs" as const },
            { id: "heatmap", icon: TrendingUp, labelKey: "demand" as const },
            { id: "profile", icon: User, labelKey: "profile" as const },
          ].map(({ id, icon: Icon, labelKey }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id as Tab)}
              className={`flex-1 flex flex-col items-center gap-1 py-2.5 rounded-md text-xs transition-colors ${
                activeTab === id
                  ? "bg-zinc-700 text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-300"
              }`}
            >
              <Icon className="h-4 w-4" />
              {t(labelKey)}
            </button>
          ))}
        </div>

        {activeTab === "map" && (
          <div className="space-y-4">
            <p className="text-sm text-zinc-400">{t("jobs")} on map</p>
            <JobsMap jobs={jobs} className="h-[400px]" />
          </div>
        )}

        {activeTab === "home" && (
          <div className="space-y-8">
            <div>
              <p className="text-zinc-500 text-sm">{profile.name || t("jobSeeker")}</p>
              <p className="text-2xl font-light text-zinc-100 tracking-tight mt-1">{t("welcomeBack")}</p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
                <p className="text-xs text-zinc-500">{t("total")}</p>
                <p className="text-lg font-medium text-zinc-100">Rs {totalEarned}</p>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
                <p className="text-xs text-zinc-500">{t("jobsCount")}</p>
                <p className="text-lg font-medium text-zinc-100">{jobsCount}</p>
              </div>
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
                <p className="text-xs text-zinc-500">{t("coins")}</p>
                <p className="text-lg font-medium text-zinc-100">{coins}</p>
              </div>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 px-4 py-3 flex justify-between items-center">
              <span className="text-sm text-zinc-400">Available jobs</span>
              <span className="font-medium text-zinc-100">{stats.jobsAvailable}</span>
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 px-4 py-3 flex justify-between items-center">
              <span className="text-sm text-zinc-400">{t("pending")}</span>
              <span className="font-medium text-zinc-100">Rs {pendingAmount}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setActiveTab("jobs")}
                className="rounded-lg border border-zinc-700 bg-zinc-800/50 py-4 text-sm font-medium text-zinc-100 hover:bg-zinc-800 transition-colors"
              >
                {t("findJobs")}
              </button>
              <button
                type="button"
                onClick={() => setShowEmergencyModal(true)}
                className="rounded-lg border border-red-900/50 bg-red-950/30 py-4 text-sm font-medium text-red-400 hover:bg-red-950/50 transition-colors"
              >
                {t("emergency")}
              </button>
            </div>
          </div>
        )}

        {activeTab === "jobs" && (
          <div className="space-y-4">
            {jobsLoading ? (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 py-16 text-center text-zinc-500 text-sm">
                {t("loading")}
              </div>
            ) : filteredJobs.length === 0 ? (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 py-16 text-center">
                <Search className="h-10 w-10 text-zinc-600 mx-auto mb-3" />
                <p className="text-zinc-500 text-sm">
                  {jobs.length === 0 ? t("noJobs") : t("noMatches")}
                </p>
              </div>
            ) : (
              <JobsList jobs={filteredJobs} />
            )}
          </div>
        )}

        {activeTab === "heatmap" && (
          <div className="space-y-6">
            <p className="text-zinc-500 text-sm">Job Demand</p>
            <div className="grid grid-cols-2 gap-3">
              {jobs.map((job) => {
                const demandLevel = Math.min(
                  10,
                  Math.max(1, Math.round((job.wage - 200) / 80))
                );
                return (
                  <div
                    key={job.id}
                    className={`rounded-lg overflow-hidden bg-gradient-to-br ${getHeatGradient(demandLevel)} p-4`}
                  >
                    <p className="font-medium text-white/90 text-sm">{job.employerName}</p>
                    <p className="text-white/70 text-xs mt-1">{job.workType ?? job.title}</p>
                    <div className="mt-3 flex justify-between items-end">
                      <span className="text-2xl font-light text-white">{demandLevel}<span className="text-sm font-normal opacity-80">/10</span></span>
                      <span className="text-white/90 text-xs">Rs {job.wage}/{job.wageUnit === "per_hour" ? "hr" : "day"}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4 space-y-2">
              <div className="flex items-center gap-2 text-zinc-400 text-sm">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                High
              </div>
              <div className="flex items-center gap-2 text-zinc-400 text-sm">
                <div className="w-3 h-3 rounded-full bg-orange-500" />
                Medium
              </div>
              <div className="flex items-center gap-2 text-zinc-400 text-sm">
                <div className="w-3 h-3 rounded-full bg-green-500" />
                Low
              </div>
            </div>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="space-y-6 pb-10">
            {profileLoading ? (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 py-16 text-center text-zinc-500 text-sm">
                Loading...
              </div>
            ) : (
              <>
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm text-zinc-400">Profile</span>
                <span className="text-sm font-medium text-zinc-100">{profileCompletion}%</span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-1.5">
                <div
                  className="bg-zinc-400 h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${profileCompletion}%` }}
                />
              </div>
            </div>

            {referralData && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-zinc-200">Invite Friends</span>
                  <span className="text-xs text-zinc-500">{referralData.referredCount} referred</span>
                </div>
                <p className="text-xs text-zinc-500 mb-3">
                  Share your code. You get 2 coins per signup; they get 1 coin on profile completion.
                </p>
                <div className="flex items-center gap-2">
                  <div className="flex-1 rounded border border-zinc-700 bg-zinc-900/50 px-3 py-2 font-mono text-sm text-zinc-100">
                    {referralData.code}
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0 border-zinc-700 text-zinc-400 hover:text-zinc-100"
                    onClick={() => {
                      navigator.clipboard.writeText(referralData.shareUrl);
                    }}
                    title="Copy link"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="shrink-0 border-zinc-700 text-zinc-400 hover:text-zinc-100"
                    onClick={() => {
                      if (navigator.share && referralData.shareUrl) {
                        navigator.share({
                          title: "WorkNearMe",
                          text: "Join WorkNearMe for local jobs. Use my code: " + referralData.code,
                          url: referralData.shareUrl,
                        });
                      } else {
                        navigator.clipboard.writeText(referralData.shareUrl);
                      }
                    }}
                    title="Share"
                  >
                    <Share2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-zinc-200">Basic Info</span>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-zinc-800 flex items-center justify-center overflow-hidden">
                      {profile.profileImage ? (
                        <img src={profile.profileImage} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        <User className="h-10 w-10 text-zinc-500" />
                      )}
                    </div>
                    <Button size="icon" className="absolute bottom-0 right-0 h-8 w-8 rounded-full">
                      <Camera className="h-4 w-4" />
                    </Button>
                  </div>
                  <div>
                    <p className="font-medium text-zinc-100">{profile.name || "Add name"}</p>
                    <p className="text-sm text-zinc-500">{profile.phone || "Add phone"}</p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-zinc-400 text-sm">Full Name</Label>
                    <Input
                      value={profile.name}
                      onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                      placeholder="Name"
                      className="border-zinc-800 bg-zinc-900/50 text-zinc-100"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Age *</Label>
                    <Input
                      type="number"
                      value={profile.age}
                      onChange={(e) => setProfile({ ...profile, age: e.target.value })}
                      placeholder="Enter your age"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Gender *</Label>
                    <select
                      value={profile.gender}
                      onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label>Phone Number *</Label>
                    <div className="flex">
                      <span className="inline-flex items-center rounded-l-md border border-r-0 border-input bg-muted px-3 text-sm text-muted-foreground">
                        +91
                      </span>
                      <Input
                        type="tel"
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                        placeholder="9876543210"
                        className="rounded-l-none"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input
                      type="email"
                      value={profile.email}
                      onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      placeholder="your@email.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Alternate Phone</Label>
                    <Input
                      type="tel"
                      value={profile.alternatePhone}
                      onChange={(e) => setProfile({ ...profile, alternatePhone: e.target.value })}
                      placeholder="Optional"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <span className="text-sm font-medium text-zinc-200 block mb-4">Address</span>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Address</Label>
                  <Input
                    value={profile.address}
                    onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                    placeholder="Street address"
                  />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>City</Label>
                    <Input
                      value={profile.city}
                      onChange={(e) => setProfile({ ...profile, city: e.target.value })}
                      placeholder="City"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>State</Label>
                    <Input
                      value={profile.state}
                      onChange={(e) => setProfile({ ...profile, state: e.target.value })}
                      placeholder="State"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Pincode</Label>
                    <Input
                      value={profile.pincode}
                      onChange={(e) => setProfile({ ...profile, pincode: e.target.value })}
                      placeholder="Pincode"
                    />
                  </div>
                  <div className="space-y-2 flex items-end">
                    <Button className="w-full" onClick={handleUseGPS}>
                      <Navigation className="h-4 w-4 mr-2" />
                      Use GPS
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <span className="text-sm font-medium text-zinc-200 block mb-4">Skills</span>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Skills (Select multiple)</Label>
                  <div className="flex flex-wrap gap-2">
                    {["Farm Work", "Construction", "Plumbing", "Electrical", "Carpentry", "Driving"].map((skill) => (
                      <Button
                        key={skill}
                        type="button"
                        variant={profile.skills.includes(skill) ? "default" : "outline"}
                        size="sm"
                        className="rounded-full"
                        onClick={() => {
                          const newSkills = profile.skills.includes(skill)
                            ? profile.skills.filter((s) => s !== skill)
                            : [...profile.skills, skill];
                          setProfile({ ...profile, skills: newSkills });
                        }}
                      >
                        {skill}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Years of Experience</Label>
                  <Input
                    type="number"
                    value={profile.experience}
                    onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                    placeholder="e.g., 5"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Education</Label>
                  <select
                    value={profile.education}
                    onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  >
                    <option value="">Select Education</option>
                    <option value="no-formal">No Formal Education</option>
                    <option value="primary">Primary School</option>
                    <option value="secondary">Secondary School</option>
                    <option value="higher-secondary">Higher Secondary</option>
                    <option value="graduate">Graduate</option>
                    <option value="diploma">Diploma</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <span className="text-sm font-medium text-zinc-200 block mb-4">Languages</span>
              <div>
                <div className="flex flex-wrap gap-2">
                  {["Tamil", "English", "Hindi", "Telugu", "Malayalam"].map((lang) => (
                    <Button
                      key={lang}
                      type="button"
                      variant={profile.languages.includes(lang) ? "default" : "outline"}
                      size="sm"
                      className="rounded-full"
                      onClick={() => {
                        const newLanguages = profile.languages.includes(lang)
                          ? profile.languages.filter((l) => l !== lang)
                          : [...profile.languages, lang];
                        setProfile({ ...profile, languages: newLanguages });
                      }}
                    >
                      {lang}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <span className="text-sm font-medium text-zinc-200 block mb-4">Emergency</span>
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Contact Name</Label>
                    <Input
                      value={profile.emergencyContact}
                      onChange={(e) => setProfile({ ...profile, emergencyContact: e.target.value })}
                      placeholder="Emergency contact name"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Relationship</Label>
                    <Input
                      value={profile.emergencyRelation}
                      onChange={(e) => setProfile({ ...profile, emergencyRelation: e.target.value })}
                      placeholder="e.g., Spouse, Parent"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <span className="text-sm font-medium text-zinc-200 block mb-4">Payment</span>
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Bank Account Number</Label>
                    <Input
                      value={profile.bankAccount}
                      onChange={(e) => setProfile({ ...profile, bankAccount: e.target.value })}
                      placeholder="Account number"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>IFSC Code</Label>
                    <Input
                      value={profile.ifscCode}
                      onChange={(e) => setProfile({ ...profile, ifscCode: e.target.value })}
                      placeholder="IFSC code"
                    />
                  </div>
                  <div className="space-y-2 md:col-span-2">
                    <Label>UPI ID</Label>
                    <Input
                      value={profile.upiId}
                      onChange={(e) => setProfile({ ...profile, upiId: e.target.value })}
                      placeholder="example@upi"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
              <span className="text-sm font-medium text-zinc-200 block mb-4">Safety</span>
              <div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {Object.entries(safetyPrefs).map(([key, value]) => (
                    <label key={key} className="flex items-center gap-2 text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={value}
                        onChange={() => setSafetyPrefs((prev) => ({ ...prev, [key]: !value }))}
                        className="rounded border-input"
                      />
                      <span className="capitalize">{key.replace(/([A-Z])/g, " $1").trim()}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              className="w-full h-12 rounded-lg border border-zinc-700 bg-zinc-800 text-zinc-100 font-medium hover:bg-zinc-700 transition-colors disabled:opacity-50"
              onClick={handleSaveProfile}
              disabled={profileLoading || profileSaveStatus === "saving"}
            >
              {profileSaveStatus === "saving"
                ? "Saving..."
                : profileSaveStatus === "saved"
                  ? "Saved"
                  : profileSaveStatus === "error"
                    ? "Failed"
                    : "Save Profile"}
            </button>
              </>
            )}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 left-0 right-0 border-t border-zinc-800 bg-black/95 backdrop-blur py-2 px-4">
        <div className="max-w-4xl mx-auto flex justify-around">
          {[
            { id: "home", icon: Home, label: "Home" },
            { id: "map", icon: Map, label: "Map" },
            { id: "jobs", icon: Briefcase, label: "Jobs" },
            { id: "heatmap", icon: TrendingUp, label: "Demand" },
            { id: "profile", icon: User, label: "Profile" },
          ].map(({ id, icon: Icon, label }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id as Tab)}
              className={`flex flex-col items-center gap-0.5 py-2 px-4 rounded-md transition-colors ${
                activeTab === id ? "text-zinc-100" : "text-zinc-500 hover:text-zinc-400"
              }`}
            >
              <Icon className="h-5 w-5" />
              <span className="text-xs">{label}</span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}

// Add TypeScript declarations for Web Speech API
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}