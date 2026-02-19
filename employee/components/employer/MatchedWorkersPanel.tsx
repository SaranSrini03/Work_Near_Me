"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";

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
        const appByWorker = new Map(appsData.map((a) => [a.workerId, { interestStatus: a.interestStatus, source: a.source }]));
        const merged = workersData.map((w: WorkerWithStatus) => ({ ...w, interestStatus: appByWorker.get(w.id)?.interestStatus, source: appByWorker.get(w.id)?.source }));
        setWorkers(merged);
      } catch (err) {
        console.error("Load workers error:", err);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [jobId]);

  if (loading) return <p className="text-sm text-zinc-500">Loading workers...</p>;
  if (workers.length === 0) return <p className="text-sm text-zinc-500">No matched workers found</p>;

  return (
    <div className="mt-4 space-y-2">
      <h3 className="text-sm font-medium text-zinc-100">Matched Workers</h3>
      {workers.map((worker) => (
        <div key={worker.id} className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-zinc-100">{worker.name}</p>
              <p className="text-xs text-zinc-500">{worker.skills.join(", ")} - {worker.distance} km away</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {worker.verifiedStatus && <span className="rounded-full bg-emerald-950/50 px-2 py-0.5 text-xs text-emerald-400">Verified</span>}
              {worker.interestStatus && (
                <span className={`rounded-full px-2 py-0.5 text-xs ${
                  worker.interestStatus === "interested" ? "bg-emerald-950/50 text-emerald-400" :
                  worker.interestStatus === "not_interested" ? "bg-zinc-800 text-zinc-500" : "bg-amber-950/50 text-amber-400"
                }`}>
                  {worker.interestStatus === "interested" ? "Interested" : worker.interestStatus === "not_interested" ? "Not interested" : worker.source === "ai_call" ? "No response" : "Pending"}
                </span>
              )}
              <Button size="sm" variant="outline" asChild className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100"><a href={`tel:${worker.phone}`}>Call</a></Button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
