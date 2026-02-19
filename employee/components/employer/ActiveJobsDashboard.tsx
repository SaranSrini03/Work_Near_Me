"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { MatchedWorkersPanel } from "./MatchedWorkersPanel";
import { IncreaseWageModal } from "./IncreaseWageModal";

function UrgentCountdown({ expiresAt }: { expiresAt: string }) {
  const [left, setLeft] = useState<string>("");
  useEffect(() => {
    const end = new Date(expiresAt).getTime();
    const update = () => {
      const diff = end - Date.now();
      if (diff <= 0) { setLeft("Expired"); return; }
      const h = Math.floor(diff / (60 * 60 * 1000));
      const m = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
      setLeft(`${h}h ${m}m left`);
    };
    update();
    const id = setInterval(update, 60 * 1000);
    return () => clearInterval(id);
  }, [expiresAt]);
  if (!left) return null;
  return <span className="text-xs text-zinc-500">{left}</span>;
}

interface JobItem {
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
}

interface ActiveJobsDashboardProps {
  jobs: JobItem[];
  onRefresh: () => void;
  language: "en" | "ta" | "hi";
}

export function ActiveJobsDashboard({ jobs, onRefresh, language }: ActiveJobsDashboardProps) {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [wageModalJob, setWageModalJob] = useState<JobItem | null>(null);

  if (jobs.length === 0) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 py-12 text-center">
        <p className="text-zinc-500">No active jobs yet. Post your first job!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-medium text-zinc-100">Active Jobs</h2>
      {jobs.map((job) => (
        <div
          key={job.id}
          className={`rounded-lg border p-4 ${job.urgencyFlag ? "border-red-900/50 bg-red-950/30" : "border-zinc-800 bg-zinc-900/30"}`}
        >
          <div className="pb-2">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-base font-medium text-zinc-100">{job.title}</p>
                <p className="text-sm text-zinc-500">{job.location} - {job.workType}</p>
              </div>
              <div className="flex items-center gap-2">
                {job.urgencyFlag && <span className="rounded-full bg-red-900/50 px-2 py-1 text-xs font-medium text-red-400">URGENT</span>}
                {job.urgencyFlag && job.expiresAt && <UrgentCountdown expiresAt={job.expiresAt} />}
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center gap-4 text-sm text-zinc-300">
              <span><strong className="text-zinc-100">Wage:</strong> Rs {job.wage}/{job.wageUnit === "per_day" ? "day" : "hour"}</span>
              <span><strong className="text-zinc-100">Workers:</strong> {job.workersRequired}</span>
              <span><strong className="text-zinc-100">Status:</strong> {job.status}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-zinc-400">
              <span>Applicants: {job.applicantsCount}</span>
              <span>Interested: {job.interestedCount}</span>
              {job.aiCallEnabled && <span>AI Calls: {job.aiCallCount}</span>}
            </div>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => setSelectedJobId(selectedJobId === job.id ? null : job.id)} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
                {selectedJobId === job.id ? "Hide" : "View"} Applicants
              </Button>
              {job.aiCallEnabled && (
                <Button size="sm" variant="outline" onClick={async () => { await fetch("/api/employer/ai-call", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ jobId: job.id }) }); onRefresh(); }} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
                  Re-trigger AI Call
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => setWageModalJob(job)} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Increase Wage</Button>
              <Button size="sm" variant="outline" onClick={async () => { await fetch(`/api/employer/jobs/${job.id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "closed" }) }); onRefresh(); }} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Close Job</Button>
            </div>
            {wageModalJob?.id === job.id && (
              <IncreaseWageModal jobId={job.id} currentWage={job.wage} wageUnit={job.wageUnit} onClose={() => setWageModalJob(null)} onSuccess={onRefresh} />
            )}
            {selectedJobId === job.id && <MatchedWorkersPanel jobId={job.id} language={language} />}
          </div>
        </div>
      ))}
    </div>
  );
}
