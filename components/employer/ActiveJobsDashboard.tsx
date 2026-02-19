"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MatchedWorkersPanel } from "./MatchedWorkersPanel";
import { IncreaseWageModal } from "./IncreaseWageModal";

function UrgentCountdown({ expiresAt }: { expiresAt: string }) {
  const [left, setLeft] = useState<string>("");

  useEffect(() => {
    const end = new Date(expiresAt).getTime();

    const update = () => {
      const now = Date.now();
      const diff = end - now;
      if (diff <= 0) {
        setLeft("Expired");
        return;
      }
      const h = Math.floor(diff / (60 * 60 * 1000));
      const m = Math.floor((diff % (60 * 60 * 1000)) / (60 * 1000));
      setLeft(`${h}h ${m}m left`);
    };

    update();
    const id = setInterval(update, 60 * 1000);
    return () => clearInterval(id);
  }, [expiresAt]);

  if (!left) return null;

  return (
    <span className="text-xs text-muted-foreground">
      {left}
    </span>
  );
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

export function ActiveJobsDashboard({
  jobs,
  onRefresh,
  language,
}: ActiveJobsDashboardProps) {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [wageModalJob, setWageModalJob] = useState<JobItem | null>(null);

  if (jobs.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-muted-foreground">No active jobs yet. Post your first job!</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Active Jobs</h2>
      {jobs.map((job) => (
        <Card
          key={job.id}
          className={job.urgencyFlag ? "border-destructive" : ""}
        >
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div>
                <CardTitle className="text-base">{job.title}</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {job.location} &middot; {job.workType}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {job.urgencyFlag && (
                  <span className="rounded-full bg-destructive/10 px-2 py-1 text-xs font-medium text-destructive">
                    URGENT
                  </span>
                )}
                {job.urgencyFlag && job.expiresAt && (
                  <UrgentCountdown expiresAt={job.expiresAt} />
                )}
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-4 text-sm">
              <span>
                <strong>Wage:</strong> ₹{job.wage}/{job.wageUnit === "per_day" ? "day" : "hour"}
              </span>
              <span>
                <strong>Workers:</strong> {job.workersRequired}
              </span>
              <span>
                <strong>Status:</strong> {job.status}
              </span>
            </div>

            <div className="flex items-center gap-2 text-sm">
              <span>Applicants: {job.applicantsCount}</span>
              <span>Interested: {job.interestedCount}</span>
              {job.aiCallEnabled && <span>AI Calls: {job.aiCallCount}</span>}
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setSelectedJobId(selectedJobId === job.id ? null : job.id)
                }
              >
                {selectedJobId === job.id ? "Hide" : "View"} Applicants
              </Button>
              {job.aiCallEnabled && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={async () => {
                    await fetch("/api/employer/ai-call", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ jobId: job.id }),
                    });
                    onRefresh();
                  }}
                >
                  Re-trigger AI Call
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                onClick={() => setWageModalJob(job)}
              >
                Increase Wage
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={async () => {
                  await fetch(`/api/employer/jobs/${job.id}`, {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status: "closed" }),
                  });
                  onRefresh();
                }}
              >
                Close Job
              </Button>
            </div>

            {wageModalJob?.id === job.id && (
              <IncreaseWageModal
                jobId={job.id}
                currentWage={job.wage}
                wageUnit={job.wageUnit}
                onClose={() => setWageModalJob(null)}
                onSuccess={onRefresh}
              />
            )}

            {selectedJobId === job.id && (
              <MatchedWorkersPanel jobId={job.id} language={language} />
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
