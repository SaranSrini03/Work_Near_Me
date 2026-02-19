"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface EmergencyHiringModalProps {
  open: boolean;
  onClose: () => void;
  language: "en" | "ta" | "hi";
}

export function EmergencyHiringModal({ open, onClose }: EmergencyHiringModalProps) {
  const [formData, setFormData] = useState({ title: "", location: "", wage: "", workersRequired: "1" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const wage = formData.wage ? Number(formData.wage) : 0;
    const msg = `Posting costs 1 coin + Rs ${wage.toLocaleString()} (wage). Total deduction: 1 coin + Rs ${wage.toLocaleString()}. Continue?`;
    if (!window.confirm(msg)) return;

    setLoading(true);
    try {
      const res = await fetch("/api/employer/post-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          urgencyFlag: true,
          workType: "daily",
          wageUnit: "per_day",
          aiCallEnabled: true,
          description: "Emergency hiring - immediate start required",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to post emergency job");
        return;
      }
      onClose();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-lg border border-red-900/50 bg-zinc-900/95 p-6 shadow-xl">
        <h2 className="text-lg font-medium text-red-400">Emergency Hiring</h2>
        <p className="text-sm text-zinc-500 mt-1 mb-6">Quick post for urgent hiring needs. Costs 1 coin + wage (Rs).</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (<Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>)}
          <div className="space-y-2">
            <Label htmlFor="emergency-title" className="text-zinc-400">Job Title *</Label>
            <Input id="emergency-title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required className="border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emergency-location" className="text-zinc-400">Location *</Label>
            <Input id="emergency-location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required className="border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emergency-wage" className="text-zinc-400">Wage (Rs per day) *</Label>
            <Input id="emergency-wage" type="number" value={formData.wage} onChange={(e) => setFormData({ ...formData, wage: e.target.value })} required className="border-zinc-800 bg-zinc-900/50 text-zinc-100" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="emergency-workers" className="text-zinc-400">Number of Workers Needed *</Label>
            <Input id="emergency-workers" type="number" min="1" value={formData.workersRequired} onChange={(e) => setFormData({ ...formData, workersRequired: e.target.value })} required className="border-zinc-800 bg-zinc-900/50 text-zinc-100" />
          </div>
          <Alert className="border-zinc-800 bg-zinc-900/50"><AlertDescription className="text-zinc-300">This job will be marked as URGENT and AI auto-calls will be enabled. Workers will receive immediate notifications.</AlertDescription></Alert>
          <div className="flex gap-2">
            <Button type="submit" disabled={loading} variant="destructive" className="flex-1">{loading ? "Posting..." : "Post Emergency Job"}</Button>
            <Button type="button" variant="outline" onClick={onClose} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Cancel</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
