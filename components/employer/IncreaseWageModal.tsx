"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface IncreaseWageModalProps {
  jobId: string;
  currentWage: number;
  wageUnit: string;
  onClose: () => void;
  onSuccess: () => void;
}

export function IncreaseWageModal({
  jobId,
  currentWage,
  wageUnit,
  onClose,
  onSuccess,
}: IncreaseWageModalProps) {
  const [wage, setWage] = useState(String(currentWage));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const num = Number(wage);
    if (!Number.isFinite(num) || num < 0) {
      setError("Enter a valid wage");
      return;
    }
    setError(null);
    setLoading(true);

    try {
      const res = await fetch(`/api/employer/jobs/${jobId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ wage: num }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Failed to update wage");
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-base">Increase Wage</CardTitle>
          <CardDescription>
            Current: ₹{currentWage} per {wageUnit === "per_day" ? "day" : "hour"}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
            <div className="space-y-2">
              <Label htmlFor="new-wage">New wage (₹)</Label>
              <Input
                id="new-wage"
                type="number"
                min="0"
                step="1"
                value={wage}
                onChange={(e) => setWage(e.target.value)}
                required
              />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={loading} className="flex-1">
                {loading ? "Updating..." : "Update"}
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
