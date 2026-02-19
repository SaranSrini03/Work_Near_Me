"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

const COMMON_SKILLS = [
  "Farm Workers", "Masons", "Drivers", "Electricians",
  "Tailors", "Carpenters", "Plumbers", "Painters",
];

interface PostJobModalProps {
  open: boolean;
  onClose: () => void;
  language: "en" | "ta" | "hi";
}

export function PostJobModal({ open, onClose }: PostJobModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    workType: "daily" as "daily" | "seasonal" | "full_time" | "micro_job",
    wage: "",
    wageUnit: "per_day" as "per_day" | "per_hour",
    location: "",
    village: "",
    taluk: "",
    duration: "",
    workersRequired: "1",
    requiredSkills: [] as string[],
    contactMethod: "call" as "call" | "whatsapp",
    aiCallEnabled: false,
    urgencyFlag: false,
  });
  const [wageSuggestion, setWageSuggestion] = useState<{ averageWage: number; comparison: string; suggestion: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleCheckWage() {
    if (!formData.wage || !formData.requiredSkills.length) return;
    try {
      const res = await fetch("/api/employer/wage-suggestion", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          wage: Number(formData.wage),
          skill: formData.requiredSkills[0],
          location: formData.village || formData.location,
          workType: formData.workType,
        }),
      });
      if (res.ok) setWageSuggestion(await res.json());
    } catch (err) {
      console.error("Wage suggestion error:", err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const wage = formData.wage ? Number(formData.wage) : 0;
    const unit = formData.wageUnit === "per_hour" ? "hour" : "day";
    const msg = `Posting costs 1 coin + Rs ${wage.toLocaleString()} (wage). Total deduction: 1 coin + Rs ${wage.toLocaleString()}. Continue?`;
    if (!window.confirm(msg)) return;

    setLoading(true);
    try {
      const res = await fetch("/api/employer/post-job", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData) });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to post job");
        return;
      }
      onClose();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function toggleSkill(skill: string) {
    setFormData((prev) => ({
      ...prev,
      requiredSkills: prev.requiredSkills.includes(skill) ? prev.requiredSkills.filter((s) => s !== skill) : [...prev.requiredSkills, skill],
    }));
  }

  const inputClass = "border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500";
  const labelClass = "text-zinc-400";
  const selectClass = "flex h-10 w-full rounded-md border border-zinc-800 bg-zinc-900/50 px-3 py-2 text-sm text-zinc-100";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-lg border border-zinc-800 bg-zinc-900/95 p-6 shadow-xl">
        <h2 className="text-lg font-medium text-zinc-100">Post New Job</h2>
        <p className="text-sm text-zinc-500 mt-1 mb-6">Fill in the job details below. Posting costs 1 coin + wage (Rs).</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (<Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>)}
          <div className="space-y-2">
            <Label htmlFor="title" className={labelClass}>Job Title *</Label>
            <Input id="title" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} required className={inputClass} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="description" className={labelClass}>Description</Label>
            <textarea id="description" className={`flex min-h-[80px] w-full rounded-md border px-3 py-2 text-sm ${inputClass}`} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="workType" className={labelClass}>Work Type *</Label>
              <select id="workType" className={selectClass} value={formData.workType} onChange={(e) => setFormData({ ...formData, workType: e.target.value as "daily" | "seasonal" | "full_time" | "micro_job" })} required>
                  <option value="daily">Daily</option>
                  <option value="seasonal">Seasonal</option>
                  <option value="full_time">Full-Time</option>
                  <option value="micro_job">Micro-job</option>
                </select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="location" className={labelClass}>Location *</Label>
                <Input id="location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required className={inputClass} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label htmlFor="village" className={labelClass}>Village</Label><Input id="village" value={formData.village} onChange={(e) => setFormData({ ...formData, village: e.target.value })} className={inputClass} /></div>
              <div className="space-y-2"><Label htmlFor="taluk" className={labelClass}>Taluk</Label><Input id="taluk" value={formData.taluk} onChange={(e) => setFormData({ ...formData, taluk: e.target.value })} className={inputClass} /></div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label htmlFor="wage" className={labelClass}>Wage (Rs) *</Label><Input id="wage" type="number" value={formData.wage} onChange={(e) => setFormData({ ...formData, wage: e.target.value })} required className={inputClass} /></div>
              <div className="space-y-2">
                <Label htmlFor="wageUnit" className={labelClass}>Unit</Label>
                <select id="wageUnit" className={selectClass} value={formData.wageUnit} onChange={(e) => setFormData({ ...formData, wageUnit: e.target.value as "per_day" | "per_hour" })}>
                  <option value="per_day">Per Day</option>
                  <option value="per_hour">Per Hour</option>
                </select>
              </div>
              <div className="space-y-2"><Label htmlFor="workersRequired" className={labelClass}>Workers Needed</Label><Input id="workersRequired" type="number" min="1" value={formData.workersRequired} onChange={(e) => setFormData({ ...formData, workersRequired: e.target.value })} className={inputClass} /></div>
            </div>
            {formData.wage && formData.requiredSkills.length > 0 && (
              <div>
                <Button type="button" variant="outline" size="sm" onClick={handleCheckWage} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Check Wage Suggestion</Button>
                {wageSuggestion && (
                  <Alert className="mt-2 border-zinc-800 bg-zinc-900/50">
                    <AlertDescription className="text-zinc-300"><strong className="text-zinc-100">Average Wage:</strong> Rs {wageSuggestion.averageWage}<br />
                      <span className={wageSuggestion.comparison === "below_average" ? "text-red-400" : wageSuggestion.comparison === "competitive" ? "text-emerald-400" : ""}>{wageSuggestion.suggestion}</span>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}
            <div className="space-y-2">
              <Label className={labelClass}>Required Skills</Label>
              <div className="flex flex-wrap gap-2">
                {COMMON_SKILLS.map((skill) => (
                  <button key={skill} type="button" onClick={() => toggleSkill(skill)} className={`rounded-full px-3 py-1 text-sm ${formData.requiredSkills.includes(skill) ? "bg-zinc-700 text-zinc-100" : "bg-zinc-800/50 text-zinc-500 hover:text-zinc-300"}`}>{skill}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2"><Label htmlFor="duration" className={labelClass}>Duration</Label><Input id="duration" value={formData.duration} onChange={(e) => setFormData({ ...formData, duration: e.target.value })} placeholder="e.g., 3 days" className={inputClass} /></div>
            <div className="space-y-2">
              <Label htmlFor="contactMethod" className={labelClass}>Contact Method</Label>
              <select id="contactMethod" className={selectClass} value={formData.contactMethod} onChange={(e) => setFormData({ ...formData, contactMethod: e.target.value as "call" | "whatsapp" })}>
                <option value="call">Call</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="aiCallEnabled" checked={formData.aiCallEnabled} onChange={(e) => setFormData({ ...formData, aiCallEnabled: e.target.checked })} className="h-4 w-4 rounded border-zinc-700 bg-zinc-900" />
              <Label htmlFor="aiCallEnabled" className={`cursor-pointer ${labelClass}`}>Enable AI Auto-Call</Label>
            </div>
            <div className="flex items-center gap-2">
              <input type="checkbox" id="urgencyFlag" checked={formData.urgencyFlag} onChange={(e) => setFormData({ ...formData, urgencyFlag: e.target.checked })} className="h-4 w-4 rounded border-zinc-700 bg-zinc-900" />
              <Label htmlFor="urgencyFlag" className={`cursor-pointer ${labelClass}`}>Mark as Urgent</Label>
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">{loading ? "Posting..." : "Post Job"}</Button>
              <Button type="button" variant="outline" onClick={onClose} className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">Cancel</Button>
            </div>
          </form>
      </div>
    </div>
  );
}
