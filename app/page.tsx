import Link from "next/link";
import { redirect } from "next/navigation";
import { getAuthFromCookie } from "@/lib/auth-server";
import { Button } from "@/components/ui/button";

export default async function HomePage() {
  const auth = await getAuthFromCookie();
  if (auth) {
    redirect("/seeker");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-black px-4">
      <h1 className="text-xl font-medium tracking-tight text-zinc-100">WorkNearMe</h1>
      <p className="text-center text-sm text-zinc-500">
        Sign in to view jobs.
      </p>
      <div className="flex gap-3">
        <Button asChild className="bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border-0">
          <Link href="/login">Log in</Link>
        </Button>
        <Button asChild variant="outline" className="border-zinc-700 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100">
          <Link href="/signup">Sign up</Link>
        </Button>
      </div>
    </div>
  );
}
