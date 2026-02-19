"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface DemandBidModalProps {
  skill: string;
  village: string;
  workerCount: number;
  bidCount: number;
  onClose: () => void;
  onSuccess: () => void;
}

export function DemandBidModal({
  skill,
  village,
  workerCount,
  bidCount,
  onClose,
  onSuccess,
}: DemandBidModalProps) {
  const [bidAmount, setBidAmount] = useState("");
  const [workersNeeded, setWorkersNeeded] = useState("1");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(bidAmount);
    const workers = Number(workersNeeded);
    if (!Number.isFinite(num) || num < 0) {
      setError("Enter a valid bid amount");
      return;
    }
    if (!Number.isInteger(workers) || workers < 1) {
      setError("Enter at least 1 worker");
      return;
    }
    if (workers > workerCount) {
      setError(`Only ${workerCount} workers available`);
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/employer/demand-bids", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          skill,
          village,
          bidAmount: num,
          wageUnit: "per_day",
          workersNeeded: workers,
          message: message.trim() || undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        setError(data.error ?? "Failed to place bid");
        return;
      }
      onSuccess();
      onClose();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900/95 p-6 shadow-xl">
        <h2 className="text-base font-medium text-zinc-100">Place bid on demand</h2>
        <p className="text-sm text-zinc-500 mt-1 mb-4">
          {skill} in {village} - {workerCount} workers available
          {bidCount > 0 && ` (${bidCount} employer bid${bidCount > 1 ? "s" : ""})`}
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="space-y-2">
            <Label htmlFor="bid-amount" className="text-zinc-400">Wage (Rs / day)</Label>
            <Input
              id="bid-amount"
              type="number"
              min="0"
              step="1"
              value={bidAmount}
              onChange={(e) => setBidAmount(e.target.value)}
              required
              className="border-zinc-800 bg-zinc-900/50 text-zinc-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="workers-needed" className="text-zinc-400">Workers needed (max {workerCount})</Label>
            <Input
              id="workers-needed"
              type="number"
              min="1"
              max={workerCount}
              step="1"
              value={workersNeeded}
              onChange={(e) => setWorkersNeeded(e.target.value)}
              required
              className="border-zinc-800 bg-zinc-900/50 text-zinc-100"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bid-message" className="text-zinc-400">Message (optional)</Label>
            <Input
              id="bid-message"
              type="text"
              placeholder="e.g. Long-term role, transport provided"
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500"
            />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">
              {loading ? "Submitting..." : "Submit bid"}
            </Button>
            <Button type="button" variant="outline" onClick={onClose} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
