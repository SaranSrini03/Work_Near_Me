"use client";

import { useState, useMemo, useCallback, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Volume2, Square } from "lucide-react";
import { useLanguage } from "@/lib/language-context";
import type { JobForWorker } from "@/lib/get-jobs-for-worker";

type AppLang = "en" | "ta" | "hi" | "kn" | "te" | "ml" | "ko";

const LANG_CODE: Record<AppLang, string> = {
  en: "en-US",
  ta: "ta-IN",
  hi: "hi-IN",
  kn: "kn-IN",
  te: "te-IN",
  ml: "ml-IN",
  ko: "ko-KR",
};

function formatWorkType(workType: string): string {
  const map: Record<string, string> = {
    daily: "Daily",
    seasonal: "Seasonal",
    full_time: "Full-time",
    micro_job: "Micro-job",
  };
  return (map[workType] ?? workType) || "—";
}

function formatPosted(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (24 * 60 * 60 * 1000));
  if (diffDays === 0) return "Today";
  if (diffDays === 1) return "Yesterday";
  if (diffDays < 7) return `${diffDays} days ago`;
  return d.toLocaleDateString();
}

function CountdownBadge({ expiresAt }: { expiresAt: Date | null }) {
  const text = useMemo(() => {
    if (!expiresAt) return null;
    const now = Date.now();
    const end = new Date(expiresAt).getTime();
    const left = Math.max(0, end - now);
    if (left === 0) return "Ended";
    const h = Math.floor(left / (60 * 60 * 1000));
    const m = Math.floor((left % (60 * 60 * 1000)) / (60 * 1000));
    if (h > 0) return `Ends in ${h}h`;
    return `Ends in ${m}m`;
  }, [expiresAt]);

  if (!expiresAt || !text || text === "Ended") return null;

  return (
    <span className="shrink-0 rounded bg-destructive/20 px-2 py-0.5 text-xs font-medium text-destructive">
      {text}
    </span>
  );
}

function WageLevelBadge({ level }: { level: "low" | "fair" | "high" | null }) {
  if (!level) return null;
  const label = level === "low" ? "Below average" : level === "high" ? "Competitive" : "Fair";
  const className =
    level === "low"
      ? "text-amber-600 dark:text-amber-500"
      : level === "high"
        ? "text-green-600 dark:text-green-500"
        : "text-green-600 dark:text-green-500";
  return <span className={`text-xs font-medium ${className}`}>{label}</span>;
}

interface JobCardProps {
  job: JobForWorker;
}

function buildJobSpeechText(job: JobForWorker): string {
  const wage = Number.isFinite(job.wage)
    ? `Rs ${job.wage.toLocaleString()}${job.wageUnit === "per_hour" ? " per hour" : " per day"}`
    : "";
  const parts = [
    job.title,
    job.employerName ? `by ${job.employerName}` : "",
    job.location,
    wage,
    job.description || "",
  ].filter(Boolean);
  return parts.join(". ");
}

export function JobCard({ job }: JobCardProps) {
  const [applyStatus, setApplyStatus] = useState<"idle" | "applying" | "done" | "error">("idle");
  const [voiceStatus, setVoiceStatus] = useState<"idle" | "applying" | "done" | "error">("idle");
  const [enquiryStatus, setEnquiryStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const { language } = useLanguage();
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  const stopSpeaking = useCallback(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  }, []);

  useEffect(() => {
    return () => {
      if (utteranceRef.current) {
        if (typeof window !== "undefined" && window.speechSynthesis) {
          window.speechSynthesis.cancel();
        }
      }
    };
  }, []);

  const speakJob = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const synth = window.speechSynthesis;
    synth.cancel();

    const text = buildJobSpeechText(job);
    if (!text.trim()) return;

    const lang = LANG_CODE[(language as AppLang) ?? "en"] ?? "en-US";
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = 0.95;
    u.volume = 1;
    u.onend = () => setIsSpeaking(false);
    u.onerror = () => setIsSpeaking(false);
    utteranceRef.current = u;
    synth.speak(u);
    setIsSpeaking(true);
  }, [job, language]);

  const handleApply = async () => {
    setApplyStatus("applying");
    try {
      const res = await fetch("/api/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) setApplyStatus("done");
      else setApplyStatus("error");
    } catch {
      setApplyStatus("error");
    }
  };

  const handleVoiceApply = async () => {
    setVoiceStatus("applying");
    try {
      const res = await fetch("/api/apply/voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      if (res.ok) setVoiceStatus("done");
      else setVoiceStatus("error");
    } catch {
      setVoiceStatus("error");
    }
  };

  const handleVoiceEnquiry = async () => {
    setEnquiryStatus("sending");
    try {
      const res = await fetch("/api/voice-enquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId: job.id }),
      });
      if (res.ok) setEnquiryStatus("done");
      else setEnquiryStatus("error");
    } catch {
      setEnquiryStatus("error");
    }
  };

  const isUrgent = job.urgencyFlag;

  return (
    <div className={`rounded-lg border p-4 space-y-3 transition-colors ${
      isUrgent ? "border-red-900/60 bg-red-950/20" : "border-zinc-800 bg-zinc-900/30"
    }`}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <h3 className="text-sm font-medium text-zinc-100 truncate">{job.title}</h3>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-zinc-400 hover:text-zinc-100"
            onClick={isSpeaking ? stopSpeaking : speakJob}
            aria-label={isSpeaking ? "Stop" : "Listen"}
          >
            {isSpeaking ? (
              <Square className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </Button>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {isUrgent && (
            <span className="rounded px-2 py-0.5 text-xs font-medium text-red-400">
              Urgent
            </span>
          )}
          <CountdownBadge expiresAt={job.expiresAt} />
        </div>
      </div>
      {isSpeaking && (
        <div className="rounded-md border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-xs text-zinc-300">
          <span className="font-medium text-amber-400">Playing:</span>{" "}
          {buildJobSpeechText(job).slice(0, 120)}
          {buildJobSpeechText(job).length > 120 ? "..." : ""}
        </div>
      )}
      <p className="text-xs text-zinc-500">
        {job.employerName} &middot; {job.location}
        {job.workType ? ` &middot; ${formatWorkType(job.workType)}` : ""}
      </p>
      {job.distanceKm != null && (
        <p className="text-xs text-zinc-500">{job.distanceKm} km away</p>
      )}
      <p className="text-xs text-zinc-600">Posted {formatPosted(job.createdAt)}</p>
      <p className="text-sm text-zinc-300">{job.description}</p>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <span className="font-medium text-zinc-100">
          {Number.isFinite(job.wage)
            ? `Rs. ${job.wage.toLocaleString()}${job.wageUnit === "per_hour" ? "/hr" : "/day"}`
            : "—"}
        </span>
        <WageLevelBadge level={job.wageLevel} />
      </div>
      {job.matchScore != null && (
        <p className="text-xs text-blue-400">{job.matchScore}% match</p>
      )}
      {job.employerVerified && (
        <span className="inline-block rounded px-2 py-0.5 text-xs text-emerald-400">
          Verified
        </span>
      )}
      {(job.interestedViaApp > 0 || job.interestedViaAI > 0) && (
        <p className="text-xs text-zinc-500">
          {job.interestedViaApp} applied
          {job.interestedViaAI > 0 ? ` | ${job.interestedViaAI} via AI` : ""}
        </p>
      )}
      <div className="flex flex-wrap gap-2 pt-1">
        <Button
          size="sm"
          onClick={handleApply}
          disabled={applyStatus === "applying" || applyStatus === "done"}
          className="bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0"
        >
          {applyStatus === "applying"
            ? "Applying..."
            : applyStatus === "done"
              ? "Applied"
              : "Apply"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleVoiceApply}
          disabled={voiceStatus === "applying" || voiceStatus === "done"}
          className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
        >
          {voiceStatus === "applying"
            ? "Sending..."
            : voiceStatus === "done"
              ? "Applied via voice"
              : "Voice apply"}
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={handleVoiceEnquiry}
          disabled={enquiryStatus === "sending" || enquiryStatus === "done"}
          className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"
        >
          {enquiryStatus === "sending"
            ? "Sending..."
            : enquiryStatus === "done"
              ? "Sent"
              : "Ask"}
        </Button>
      </div>
    </div>
  );
}
