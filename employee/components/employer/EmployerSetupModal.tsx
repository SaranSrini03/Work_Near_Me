"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface EmployerSetupModalProps {
  onSuccess: () => void;
}

export function EmployerSetupModal({ onSuccess }: EmployerSetupModalProps) {
  const [name, setName] = useState("");
  const [village, setVillage] = useState("");
  const [taluk, setTaluk] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/employer/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, village, taluk: taluk || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to create profile");
        return;
      }
      onSuccess();
    } catch {
      setError("Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900/90 p-6 shadow-xl">
        <h2 className="text-lg font-medium text-zinc-100">Employer Profile Setup</h2>
        <p className="text-sm text-zinc-500 mt-1 mb-6">Create your employer profile to post jobs and hire workers.</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (<Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>)}
          <div className="space-y-2">
            <Label htmlFor="employer-name" className="text-zinc-400">Your Name *</Label>
            <Input id="employer-name" value={name} onChange={(e) => setName(e.target.value)} required className="border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="employer-village" className="text-zinc-400">Village *</Label>
            <Input id="employer-village" value={village} onChange={(e) => setVillage(e.target.value)} required className="border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="employer-taluk" className="text-zinc-400">Taluk (optional)</Label>
            <Input id="employer-taluk" value={taluk} onChange={(e) => setTaluk(e.target.value)} className="border-zinc-800 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-500" />
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">{loading ? "Creating..." : "Create Employer Profile"}</Button>
        </form>
      </div>
    </div>
  );
}
