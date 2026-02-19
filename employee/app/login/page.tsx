import { Suspense } from "react";
import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { Button } from "@/components/ui/button";

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-black px-4">
      <div className="text-center">
        <h1 className="text-xl font-medium tracking-tight text-zinc-100">Employer Portal</h1>
        <p className="text-sm text-zinc-500 mt-1">Build2Gether</p>
      </div>
      <Suspense fallback={<div className="h-64 w-full max-w-md animate-pulse rounded-lg bg-zinc-900/50" />}>
        <LoginForm />
      </Suspense>
      <Button asChild variant="ghost" size="sm" className="text-zinc-500 hover:text-zinc-300">
        <Link href="http://localhost:3000">Go to Worker site</Link>
      </Button>
    </div>
  );
}
