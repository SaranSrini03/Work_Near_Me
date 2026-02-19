"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/LogoutButton";
import { PostJobModal } from "@/components/employer/PostJobModal";
import { EmergencyHiringModal } from "@/components/employer/EmergencyHiringModal";
import { ActiveJobsDashboard } from "@/components/employer/ActiveJobsDashboard";
import { SkillsAvailabilityCard } from "@/components/employer/SkillsAvailabilityCard";
import { NotificationPanel } from "@/components/employer/NotificationPanel";
import { EmployerSetupModal } from "@/components/employer/EmployerSetupModal";
import { TrustAndVerification } from "@/components/employer/TrustAndVerification";

type Language = "en" | "ta" | "hi";

const translations = {
  en: {
    appName: "WorkNearMe+",
    postJob: "Post Job",
    emergencyHiring: "Emergency Hiring",
    activeJobs: "Active Jobs",
    skillsAvailable: "Workers Available Near You",
    notifications: "Notifications",
    verified: "Verified",
  },
  ta: {
    appName: "வொர்க்நியர் மீ+",
    postJob: "வேலை வெளியிடு",
    emergencyHiring: "அவசர வேலை",
    activeJobs: "செயலில் உள்ள வேலைகள்",
    skillsAvailable: "உங்களுக்கு அருகில் கிடைக்கும் தொழிலாளர்கள்",
    notifications: "அறிவிப்புகள்",
    verified: "சரிபார்க்கப்பட்டது",
  },
  hi: {
    appName: "वर्क नियर मी+",
    postJob: "नौकरी पोस्ट करें",
    emergencyHiring: "आपातकालीन भर्ती",
    activeJobs: "सक्रिय नौकरियां",
    skillsAvailable: "आपके पास उपलब्ध श्रमिक",
    notifications: "सूचनाएं",
    verified: "सत्यापित",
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

export default function EmployerHomePage() {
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
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold">{t.appName}</h1>
            <span className="rounded-md bg-muted px-2 py-1 text-sm font-medium">
              {coins} coins
            </span>
            {verified && (
              <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-800 dark:bg-green-900 dark:text-green-200">
                ✓ {t.verified}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="rounded-md border border-input bg-background px-2 py-1 text-sm"
            >
              <option value="en">English</option>
              <option value="ta">தமிழ்</option>
              <option value="hi">हिंदी</option>
            </select>

            <Button variant="outline" size="sm" onClick={() => setShowPostJob(true)}>
              + {t.postJob}
            </Button>

            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowEmergency(true)}
            >
              🚨 {t.emergencyHiring}
            </Button>

            <Button asChild variant="ghost" size="sm">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link href="/jobs">View Jobs (Worker)</Link>
            </Button>
            <LogoutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <ActiveJobsDashboard jobs={jobs} onRefresh={loadData} language={language} />
          </div>

          <div className="space-y-6">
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
