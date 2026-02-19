"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

const COMMON_SKILLS = [
  "Farm Workers",
  "Masons",
  "Drivers",
  "Electricians",
  "Tailors",
  "Carpenters",
  "Plumbers",
  "Painters",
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

  const [wageSuggestion, setWageSuggestion] = useState<{
    averageWage: number;
    comparison: string;
    suggestion: string;
  } | null>(null);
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

      if (res.ok) {
        const data = await res.json();
        setWageSuggestion(data);
      }
    } catch (err) {
      console.error("Wage suggestion error:", err);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const wage = formData.wage ? Number(formData.wage) : 0;
    const unit = formData.wageUnit === "per_hour" ? "hour" : "day";
    const msg = `Posting this job costs 1 coin. Wage: Rs ${wage.toLocaleString()} per ${unit}. This will be deducted from your account. Continue?`;
    if (!window.confirm(msg)) return;

    setLoading(true);
    try {
      const res = await fetch("/api/employer/post-job", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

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
      requiredSkills: prev.requiredSkills.includes(skill)
        ? prev.requiredSkills.filter((s) => s !== skill)
        : [...prev.requiredSkills, skill],
    }));
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <CardHeader>
          <CardTitle>Post New Job</CardTitle>
          <CardDescription>Fill in the job details below. Posting costs 1 coin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="title">Job Title *</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <textarea
                id="description"
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="workType">Work Type *</Label>
                <select
                  id="workType"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.workType}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      workType: e.target.value as "daily" | "seasonal" | "full_time" | "micro_job",
                    })
                  }
                  required
                >
                  <option value="daily">Daily</option>
                  <option value="seasonal">Seasonal</option>
                  <option value="full_time">Full-Time</option>
                  <option value="micro_job">Micro-job</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="location">Location *</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="village">Village</Label>
                <Input
                  id="village"
                  value={formData.village}
                  onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="taluk">Taluk</Label>
                <Input
                  id="taluk"
                  value={formData.taluk}
                  onChange={(e) => setFormData({ ...formData, taluk: e.target.value })}
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="wage">Wage (₹) *</Label>
                <Input
                  id="wage"
                  type="number"
                  value={formData.wage}
                  onChange={(e) => setFormData({ ...formData, wage: e.target.value })}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="wageUnit">Unit</Label>
                <select
                  id="wageUnit"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={formData.wageUnit}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      wageUnit: e.target.value as "per_day" | "per_hour",
                    })
                  }
                >
                  <option value="per_day">Per Day</option>
                  <option value="per_hour">Per Hour</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="workersRequired">Workers Needed</Label>
                <Input
                  id="workersRequired"
                  type="number"
                  min="1"
                  value={formData.workersRequired}
                  onChange={(e) =>
                    setFormData({ ...formData, workersRequired: e.target.value })
                  }
                />
              </div>
            </div>

            {formData.wage && formData.requiredSkills.length > 0 && (
              <div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleCheckWage}
                >
                  Check Wage Suggestion
                </Button>
                {wageSuggestion && (
                  <Alert className="mt-2">
                    <AlertDescription>
                      <strong>Average Wage:</strong> ₹{wageSuggestion.averageWage}
                      <br />
                      <span
                        className={
                          wageSuggestion.comparison === "below_average"
                            ? "text-destructive"
                            : wageSuggestion.comparison === "competitive"
                              ? "text-green-600"
                              : ""
                        }
                      >
                        {wageSuggestion.suggestion}
                      </span>
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label>Required Skills</Label>
              <div className="flex flex-wrap gap-2">
                {COMMON_SKILLS.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleSkill(skill)}
                    className={`rounded-full px-3 py-1 text-sm ${
                      formData.requiredSkills.includes(skill)
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted"
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="duration">Duration</Label>
              <Input
                id="duration"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                placeholder="e.g., 3 days, 1 week"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactMethod">Contact Method</Label>
              <select
                id="contactMethod"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                value={formData.contactMethod}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    contactMethod: e.target.value as "call" | "whatsapp",
                  })
                }
              >
                <option value="call">Call</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="aiCallEnabled"
                checked={formData.aiCallEnabled}
                onChange={(e) =>
                  setFormData({ ...formData, aiCallEnabled: e.target.checked })
                }
                className="h-4 w-4"
              />
              <Label htmlFor="aiCallEnabled" className="cursor-pointer">
                Enable AI Auto-Call
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="urgencyFlag"
                checked={formData.urgencyFlag}
                onChange={(e) =>
                  setFormData({ ...formData, urgencyFlag: e.target.checked })
                }
                className="h-4 w-4"
              />
              <Label htmlFor="urgencyFlag" className="cursor-pointer">
                Mark as Urgent
              </Label>
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Posting..." : "Post Job"}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                Cancel
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
