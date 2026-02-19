import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthFromCookie } from "@/lib/auth-server";
import { Button } from "@/components/ui/button";
import { LogoutButton } from "@/components/LogoutButton";

export default async function DashboardPage() {
  const auth = await getAuthFromCookie();
  if (!auth) {
    redirect("/login");
  }

  return (
    <div className="min-h-screen bg-black px-4 py-12 text-zinc-100">
      <div className="mx-auto max-w-2xl space-y-6">
        <h1 className="text-lg font-medium">Dashboard</h1>
        <p className="text-sm text-zinc-500">Choose how to use the app.</p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-5">
            <h2 className="text-sm font-medium text-zinc-100">View jobs</h2>
            <p className="text-xs text-zinc-500 mt-1 mb-4">Browse and apply as a worker.</p>
            <Button asChild className="w-full bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">
              <Link href="/jobs">Jobs</Link>
            </Button>
          </div>

          <div className="rounded-lg border border-zinc-800 bg-zinc-900/30 p-5">
            <h2 className="text-sm font-medium text-zinc-100">Employer portal</h2>
            <p className="text-xs text-zinc-500 mt-1 mb-4">Post jobs, emergency hiring, AI calls.</p>
            <Button asChild className="w-full bg-zinc-700 hover:bg-zinc-600 text-zinc-100 border-0">
              <a href="http://localhost:3001" target="_blank" rel="noopener noreferrer">Employer site (3001)</a>
            </Button>
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
