"use client";

import { useState } from "react";
import { JobCard } from "./JobCard";
import type { JobForWorker } from "@/lib/get-jobs-for-worker";

interface JobsListProps {
  jobs: JobForWorker[];
}

export function JobsList({ jobs }: JobsListProps) {
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const filtered = emergencyOnly ? jobs.filter((j) => j.urgencyFlag) : jobs;

  return (
    <div className="space-y-4">
      {jobs.some((j) => j.urgencyFlag) && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setEmergencyOnly((v) => !v)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              emergencyOnly
                ? "bg-zinc-700 text-zinc-100"
                : "text-zinc-500 hover:text-zinc-300 border border-zinc-800"
            }`}
          >
            {emergencyOnly ? "All jobs" : "Urgent only"}
          </button>
        </div>
      )}
      <ul className="space-y-4">
        {filtered.map((job) => (
          <li key={job.id}>
            <JobCard job={job} />
          </li>
        ))}
      </ul>
      {filtered.length === 0 && (
        <p className="text-center text-sm text-muted-foreground">
          {emergencyOnly ? "No emergency jobs right now." : "No jobs listed yet."}
        </p>
      )}
    </div>
  );
}
