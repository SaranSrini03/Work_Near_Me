import Link from "next/link";
import { connectDB } from "@/lib/mongodb";
import { Worker } from "@/models/Worker";
import { getAuthFromCookie } from "@/lib/auth-server";
import { getJobsForWorker } from "@/lib/get-jobs-for-worker";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/LogoutButton";
import { JobsList } from "@/components/jobs/JobsList";
import mongoose from "mongoose";

export default async function JobsPage() {
  const auth = await getAuthFromCookie();
  let worker: { skills: string[]; village: string } | null = null;
  if (auth) {
    try {
      await connectDB();
      const w = await Worker.findOne({
        userId: new mongoose.Types.ObjectId(auth.sub),
      })
        .select("skills village")
        .lean();
      if (w) worker = { skills: w.skills ?? [], village: w.village ?? "" };
    } catch (err) {
      console.error("Worker fetch in jobs page:", err);
    }
  }

  const jobs = await getJobsForWorker(worker);

  return (
    <div className="min-h-screen bg-black text-zinc-100">
      <header className="sticky top-0 z-10 border-b border-zinc-800 bg-black/90 backdrop-blur-sm">
        <div className="mx-auto flex h-12 max-w-4xl items-center justify-between px-4">
          <h1 className="text-sm font-medium">Jobs{jobs.length > 0 ? ` (${jobs.length})` : ""}</h1>
          <div className="flex items-center gap-2">
            <Link href="/seeker" className="text-xs text-zinc-500 hover:text-zinc-300">Dashboard</Link>
            <a href="http://localhost:3001" target="_blank" rel="noopener noreferrer" className="text-xs text-zinc-500 hover:text-zinc-300">Employer</a>
            <LogoutButton />
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-8">
        {jobs.length === 0 ? (
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 py-16 text-center">
            <p className="text-zinc-500 text-sm mb-4">No jobs yet.</p>
            <div className="flex flex-wrap justify-center gap-2">
              <Button asChild variant="outline" size="sm" className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
                <Link href="/seeker">Dashboard</Link>
              </Button>
              <Button asChild size="sm" className="bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">
                <a href="http://localhost:3001" target="_blank" rel="noopener noreferrer">Employer site</a>
              </Button>
            </div>
          </div>
        ) : (
          <JobsList jobs={jobs} />
        )}
      </main>
    </div>
  );
}
