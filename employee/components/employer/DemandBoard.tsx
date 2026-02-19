"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { DemandBidModal } from "./DemandBidModal";

interface Demand {
  skill: string;
  village: string;
  workerCount: number;
  bidCount: number;
}

interface DemandBoardProps {
  onBidPlaced?: () => void;
}

export function DemandBoard({ onBidPlaced }: DemandBoardProps) {
  const [demands, setDemands] = useState<Demand[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalDemand, setModalDemand] = useState<Demand | null>(null);

  async function load() {
    try {
      const res = await fetch("/api/employer/demands");
      if (res.ok) {
        const data = await res.json();
        setDemands(data);
      } else {
        setDemands([]);
      }
    } catch {
      setDemands([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (loading) {
    return (
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
        <p className="text-sm font-medium text-zinc-100">Demand Board</p>
        <p className="text-xs text-zinc-500 mt-1">
          Workers seeking work by skill and village. Place bids to hire.
        </p>
        <p className="text-sm text-zinc-500 mt-4">Loading...</p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-4">
        <p className="text-sm font-medium text-zinc-100">Demand Board</p>
        <p className="text-xs text-zinc-500 mt-1">
          Workers seeking work by skill and village. Place bids to hire.
        </p>
        <div className="mt-4">
          {demands.length === 0 ? (
            <p className="text-sm text-zinc-500">
              No demand data yet. Workers will appear here when they are available.
            </p>
          ) : (
            <div className="space-y-2">
              {demands.map((d) => (
                <div
                  key={`${d.skill}|${d.village}`}
                  className="flex items-center justify-between rounded-lg border border-zinc-800 p-3"
                >
                  <div>
                    <p className="text-sm font-medium text-zinc-100">{d.skill}</p>
                    <p className="text-xs text-zinc-500">
                      {d.village} - {d.workerCount} available
                      {d.bidCount > 0 && ` | ${d.bidCount} bid${d.bidCount > 1 ? "s" : ""}`}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => setModalDemand(d)} className="bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">
                    Place bid
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modalDemand && (
        <DemandBidModal
          skill={modalDemand.skill}
          village={modalDemand.village}
          workerCount={modalDemand.workerCount}
          bidCount={modalDemand.bidCount}
          onClose={() => setModalDemand(null)}
          onSuccess={() => {
            load();
            onBidPlaced?.();
          }}
        />
      )}
    </>
  );
}
