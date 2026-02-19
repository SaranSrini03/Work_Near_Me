"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/LogoutButton";
import { PostJobModal } from "@/components/employer/PostJobModal";
import { EmergencyHiringModal } from "@/components/employer/EmergencyHiringModal";
import { ActiveJobsDashboard } from "@/components/employer/ActiveJobsDashboard";
import { DemandBoard } from "@/components/employer/DemandBoard";
import { SkillsAvailabilityCard } from "@/components/employer/SkillsAvailabilityCard";
import { NotificationPanel } from "@/components/employer/NotificationPanel";
import { EmployerSetupModal } from "@/components/employer/EmployerSetupModal";
import { TrustAndVerification } from "@/components/employer/TrustAndVerification";
import { ReferralCard } from "@/components/employer/ReferralCard";

type Language = "en" | "ta" | "hi";

const translations = {
  en: {
    appName: "WorkNearMe+ (Employer)",
    postJob: "Post Job",
    emergencyHiring: "Emergency Hiring",
    activeJobs: "Active Jobs",
    skillsAvailable: "Workers Available Near You",
    notifications: "Notifications",
    verified: "Verified",
    workerSite: "Worker site",
  },
  ta: {
    appName: "வொர்க்நியர் மீ+ (உதவி)",
    postJob: "வேலை வெளியிடு",
    emergencyHiring: "அவசர வேலை",
    activeJobs: "செயலில் உள்ள வேலைகள்",
    skillsAvailable: "உங்களுக்கு அருகில் கிடைக்கும் தொழிலாளர்கள்",
    notifications: "அறிவிப்புகள்",
    verified: "சரிபார்க்கப்பட்டது",
    workerSite: "தொழிலாளர் தளம்",
  },
  hi: {
    appName: "वर्क नियर मी+ (कर्मचारी)",
    postJob: "नौकरी पोस्ट करें",
    emergencyHiring: "आपातकालीन भर्ती",
    activeJobs: "सक्रिय नौकरियां",
    skillsAvailable: "आपके पास उपलब्ध श्रमिक",
    notifications: "सूचनाएं",
    verified: "सत्यापित",
    workerSite: "श्रमिक साइट",
  },
};

interface JobData {
  id: string;
  title: string;
  location: string;
  wage: number;
  wageUnit: string;
  workType: string;
  workersRequired: number;
  status: string;
  urgencyFlag: boolean;
  aiCallEnabled: boolean;
  applicantsCount: number;
  interestedCount: number;
  aiCallCount: number;
  expiresAt?: string | null;
  [key: string]: unknown;
}

function buildNotificationsFromJobs(
  jobs: JobData[]
): Array<{ id: string; type: string; message: string }> {
  const list: Array<{ id: string; type: string; message: string }> = [];
  const now = Date.now();
  const twoHours = 2 * 60 * 60 * 1000;

  jobs.forEach((job) => {
    if (job.interestedCount && job.interestedCount > 0) {
      list.push({
        id: `interested-${job.id}`,
        type: "info",
        message: `${job.interestedCount} worker${job.interestedCount > 1 ? "s" : ""} accepted your job: ${job.title}`,
      });
    }
    if (job.urgencyFlag && job.expiresAt) {
      const end = new Date(job.expiresAt).getTime();
      const diff = end - now;
      if (diff > 0 && diff <= twoHours) {
        const m = Math.floor(diff / (60 * 1000));
        list.push({
          id: `expiry-${job.id}`,
          type: "warning",
          message: `Emergency job "${job.title}" expires in ${m} minutes`,
        });
      }
    }
  });

  if (list.length === 0) {
    list.push({
      id: "default",
      type: "info",
      message: "Post a job or enable AI Auto-Call to see worker responses here.",
    });
  }

  return list.slice(0, 5);
}

interface SkillsData {
  village: string;
  skills: Array<{ name: string; count: number }>;
}

const WORKER_SITE_URL = "http://localhost:3000";

export default function EmployerPage() {
  const [language, setLanguage] = useState<Language>("en");
  const [showPostJob, setShowPostJob] = useState(false);
  const [showEmergency, setShowEmergency] = useState(false);
  const [jobs, setJobs] = useState<JobData[]>([]);
  const [skillsData, setSkillsData] = useState<SkillsData | null>(null);
  const [notifications, setNotifications] = useState<
    Array<{ id: string; type: string; message: string }>
  >([]);
  const [verified, setVerified] = useState(false);
  const [coins, setCoins] = useState(0);
  const [balance, setBalance] = useState(0);
  const [needsSetup, setNeedsSetup] = useState<boolean | null>(null);

  const t = translations[language];

  async function loadData() {
    try {
      const [meRes, jobsRes, skillsRes] = await Promise.all([
        fetch("/api/employer/me"),
        fetch("/api/employer/jobs"),
        fetch("/api/employer/skills-availability"),
      ]);

      if (meRes.ok) {
        const me = await meRes.json();
        if (me.employer?.coins != null) setCoins(me.employer.coins);
      }

      if (jobsRes.ok) {
        const jobsData = await jobsRes.json();
        setJobs(jobsData);
        setNotifications(buildNotificationsFromJobs(jobsData));
      }

      if (skillsRes.ok) {
        const skills = await skillsRes.json();
        setSkillsData(skills);
      }
    } catch (err) {
      console.error("Load data error:", err);
    }
  }

  useEffect(() => {
    (async () => {
      try {
        const meRes = await fetch("/api/employer/me");
        if (!meRes.ok) {
          setNeedsSetup(true);
          return;
        }
        const me = await meRes.json();
        if (!me.hasProfile) {
          setNeedsSetup(true);
          return;
        }
        setNeedsSetup(false);
        setVerified(me.employer?.verifiedStatus ?? false);
        setCoins(me.employer?.coins ?? 10);
        setBalance(me.employer?.balance ?? 10000);

        const [jobsRes, skillsRes] = await Promise.all([
          fetch("/api/employer/jobs"),
          fetch("/api/employer/skills-availability"),
        ]);

        if (jobsRes.ok) {
          const jobsData = await jobsRes.json();
          setJobs(jobsData);
          setNotifications(buildNotificationsFromJobs(jobsData));
        }

        if (skillsRes.ok) {
          const skills = await skillsRes.json();
          setSkillsData(skills);
        }
      } catch (err) {
        console.error("Load data error:", err);
        setNeedsSetup(true);
      }
    })();
  }, []);

  if (needsSetup === true) {
    return (
      <EmployerSetupModal
        onSuccess={() => {
          setNeedsSetup(false);
          loadData();
        }}
      />
    );
  }

  if (needsSetup === null) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black">
        <p className="text-zinc-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <header className="sticky top-0 z-50 border-b border-zinc-800/80 bg-black/90 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <h1 className="text-sm font-medium tracking-tight text-zinc-100">{t.appName}</h1>
            <span className="rounded px-2 py-0.5 text-xs text-zinc-500">{coins} coins</span>
            <span className="rounded px-2 py-0.5 text-xs text-zinc-500">
              Rs {balance.toLocaleString()}
            </span>
            {verified && (
              <span className="rounded-full bg-emerald-950/50 px-2 py-0.5 text-xs font-medium text-emerald-400">
                {t.verified}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded border border-zinc-700 bg-zinc-900/50 px-2 py-1 text-xs text-zinc-100 focus:outline-none focus:ring-1 focus:ring-zinc-600"
            >
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
              <option value="hi">हिंदी</option>
            </select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPostJob(true)}
              className="border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-zinc-100"
            >
              + {t.postJob}
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowEmergency(true)}
            >
              {t.emergencyHiring}
            </Button>

            <Button asChild variant="ghost" size="sm" className="text-zinc-400 hover:text-zinc-100">
              <a href={WORKER_SITE_URL} target="_blank" rel="noopener noreferrer">
                {t.workerSite}
              </a>
            </Button>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <ActiveJobsDashboard jobs={jobs} onRefresh={loadData} language={language} />
          </div>

          <div className="space-y-6">
            <DemandBoard onBidPlaced={loadData} />
            <ReferralCard language={language} />
            <SkillsAvailabilityCard data={skillsData} language={language} />
            <NotificationPanel notifications={notifications} language={language} />
            <TrustAndVerification employerVerified={verified} language={language} />
          </div>
        </div>
      </main>

      {showPostJob && (
        <PostJobModal
          open={showPostJob}
          onClose={() => {
            setShowPostJob(false);
            loadData();
          }}
          language={language}
        />
      )}

      {showEmergency && (
        <EmergencyHiringModal
          open={showEmergency}
          onClose={() => {
            setShowEmergency(false);
            loadData();
          }}
          language={language}
        />
      )}
    </div>
  );
}
