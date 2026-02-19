"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function SignupPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const ref = searchParams.get("ref");
    if (typeof ref === "string" && ref.trim()) {
      setReferralCode(ref.trim().toUpperCase());
    }
  }, [searchParams]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const trimmedPhone = phone.trim().replace(/\s/g, "");
    const trimmedPassword = password.trim();
    if (!trimmedPhone || !trimmedPassword) {
      setError("Phone and password are required.");
      return;
    }
    if (trimmedPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: trimmedPhone,
          password: trimmedPassword,
          ...(referralCode.trim() && { referralCode: referralCode.trim() }),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(typeof data.error === "string" ? data.error : "Signup failed.");
        return;
      }
      router.push("/employer");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-black px-4">
      <div className="text-center">
        <h1 className="text-xl font-medium tracking-tight text-zinc-100">Employer Portal</h1>
        <p className="text-sm text-zinc-500 mt-1">Build2Gether</p>
      </div>
      <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
        <h2 className="text-lg font-medium text-zinc-100">Sign up</h2>
        <p className="text-sm text-zinc-500 mt-1 mb-6">Phone and password (min 6 chars).</p>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <div className="space-y-2">
            <Label htmlFor="signup-phone" className="text-zinc-400">Phone</Label>
            <Input
              id="signup-phone"
              type="tel"
              placeholder="+1234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              autoComplete="tel"
              disabled={loading}
              autoFocus
              className="border-zinc-700 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-600"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="signup-referral" className="text-zinc-400">Referral code (optional)</Label>
            <Input
              id="signup-referral"
              type="text"
              placeholder="e.g. ABC12XYZ"
              value={referralCode}
              onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
              disabled={loading}
              className="border-zinc-700 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-600"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="signup-password" className="text-zinc-400">Password</Label>
            <Input
              id="signup-password"
              type="password"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              disabled={loading}
              className="border-zinc-700 bg-zinc-900/50 text-zinc-100 placeholder:text-zinc-600"
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0"
            disabled={loading}
          >
            {loading ? "Creating..." : "Sign up"}
          </Button>
          <p className="text-center text-sm text-zinc-500">
            Have an account?{" "}
            <Link href="/login" className="text-zinc-300 underline underline-offset-4 hover:text-zinc-100">
              Log in
            </Link>
          </p>
          <p className="text-center text-xs text-zinc-500">
            <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer" className="underline hover:text-zinc-300">
              Worker site (port 3000)
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
