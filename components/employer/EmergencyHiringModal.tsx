"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface EmergencyHiringModalProps {
  open: boolean;
  onClose: () => void;
  language: "en" | "ta" | "hi";
}

export function EmergencyHiringModal({
  open,
  onClose,
}: EmergencyHiringModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    location: "",
    wage: "",
    workersRequired: "1",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const wage = formData.wage ? Number(formData.wage) : 0;
    const msg = `Posting this emergency job costs 1 coin. Wage: Rs ${wage.toLocaleString()} per day. This will be deducted from your account. Continue?`;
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle className="text-destructive">🚨 Emergency Hiring</CardTitle>
          <CardDescription>Quick post for urgent hiring needs. Costs 1 coin.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-2">
              <Label htmlFor="emergency-title">Job Title *</Label>
              <Input
                id="emergency-title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergency-location">Location *</Label>
              <Input
                id="emergency-location"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergency-wage">Wage (₹ per day) *</Label>
              <Input
                id="emergency-wage"
                type="number"
                value={formData.wage}
                onChange={(e) => setFormData({ ...formData, wage: e.target.value })}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="emergency-workers">Number of Workers Needed *</Label>
              <Input
                id="emergency-workers"
                type="number"
                min="1"
                value={formData.workersRequired}
                onChange={(e) =>
                  setFormData({ ...formData, workersRequired: e.target.value })
                }
                required
              />
            </div>

            <Alert>
              <AlertDescription>
                This job will be marked as URGENT and AI auto-calls will be enabled
                automatically. Workers will receive immediate notifications.
              </AlertDescription>
            </Alert>

            <div className="flex gap-2">
              <Button type="submit" disabled={loading} variant="destructive" className="flex-1">
                {loading ? "Posting..." : "Post Emergency Job"}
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
