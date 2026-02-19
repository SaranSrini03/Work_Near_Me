"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface IncreaseWageModalProps {
  jobId: string;
  currentWage: number;
  wageUnit: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function IncreaseWageModal({ jobId, currentWage, wageUnit, onClose, onSuccess }: IncreaseWageModalProps) {
  const [wage, setWage] = useState(String(currentWage));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(wage);
    if (!Number.isFinite(num) || num < 0) { setError("Enter a valid wage"); return; }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/employer/jobs/${jobId}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wage: num }) });
      if (!res.ok) { const data = await res.json().catch(() => ({})); setError(data.error ?? "Failed to update wage"); return; }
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
      <div className="w-full max-w-sm rounded-lg border border-zinc-800 bg-zinc-900/95 p-6 shadow-xl">
        <h2 className="text-base font-medium text-zinc-100">Increase Wage</h2>
        <p className="text-sm text-zinc-500 mt-1 mb-4">Current: Rs {currentWage} per {wageUnit === "per_day" ? "day" : "hour"}</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-sm text-red-400">{error}</p>}
          <div className="space-y-2">
            <Label htmlFor="new-wage" className="text-zinc-400">New wage (Rs)</Label>
            <Input id="new-wage" type="number" min="0" step="1" value={wage} onChange={(e) => setWage(e.target.value)} required className="border-zinc-800 bg-zinc-900/50 text-zinc-100" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" disabled={loading} className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">{loading ? "Updating..." : "Update"}</Button>
            <Button type="button" variant="outline" onClick={onClose} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
