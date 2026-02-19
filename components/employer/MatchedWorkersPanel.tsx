"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface MatchedWorkersPanelProps {
  jobId: string;
  language: "en" | "ta" | "hi";
}

interface WorkerWithStatus {
  id: string;
  name: string;
  skills: string[];
  village: string;
  distance: number;
  verifiedStatus: boolean;
  phone: string;
  available: boolean;
  interestStatus?: string;
  source?: string;
}

export function MatchedWorkersPanel({ jobId }: MatchedWorkersPanelProps) {
  const [workers, setWorkers] = useState<WorkerWithStatus[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [workersRes, appsRes] = await Promise.all([
          fetch(`/api/employer/match-workers?jobId=${jobId}`),
          fetch(`/api/employer/jobs/${jobId}/applications`),
        ]);

        const workersData = workersRes.ok ? await workersRes.json() : [];
        const appsData: Array<{ workerId: string; interestStatus: string; source: string }> = appsRes.ok ? await appsRes.json() : [];
        const appByWorker = new Map(
          appsData.map((a) => [a.workerId, { interestStatus: a.interestStatus, source: a.source }])
        );

        const merged = workersData.map((w: WorkerWithStatus) => ({
          ...w,
          interestStatus: appByWorker.get(w.id)?.interestStatus,
          source: appByWorker.get(w.id)?.source,
        }));

        setWorkers(merged);
      } catch (err) {
        console.error("Load workers error:", err);
      } finally {
        setLoading(false);
      }
    }

    load();
  }, [jobId]);

  if (loading) {
    return <p className="text-sm text-muted-foreground">Loading workers...</p>;
  }

  if (workers.length === 0) {
    return <p className="text-sm text-muted-foreground">No matched workers found</p>;
  }

  return (
    <div className="mt-4 space-y-2">
      <h3 className="text-sm font-semibold">Matched Workers</h3>
      {workers.map((worker) => (
        <Card key={worker.id}>
          <CardContent className="flex items-center justify-between p-3">
            <div>
              <p className="text-sm font-medium">{worker.name}</p>
              <p className="text-xs text-muted-foreground">
                {worker.skills.join(", ")} &middot; {worker.distance} km away
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {worker.verifiedStatus && (
                <span className="rounded-full bg-green-100 px-2 py-1 text-xs text-green-800">
                  Verified
                </span>
              )}
              {worker.interestStatus && (
                <span
                  className={`rounded-full px-2 py-1 text-xs ${
                    worker.interestStatus === "interested"
                      ? "bg-green-100 text-green-800"
                      : worker.interestStatus === "not_interested"
                        ? "bg-muted text-muted-foreground"
                        : "bg-amber-100 text-amber-800"
                  }`}
                >
                  {worker.interestStatus === "interested"
                    ? "Interested"
                    : worker.interestStatus === "not_interested"
                      ? "Not interested"
                      : worker.source === "ai_call"
                        ? "No response"
                        : "Pending"}
                </span>
              )}
              <Button size="sm" variant="outline" asChild>
                <a href={`tel:${worker.phone}`}>Call</a>
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
