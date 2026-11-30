import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { LoginCard } from "@/components/auth/LoginCard";
import { getSupabaseEnv } from "@/lib/supabase/env";

export const metadata: Metadata = {
  title: "Sign In — Supabase Google Auth",
  description: "Sign in with Google via Supabase Auth.",
};

async function LoginCardLoader() {
  await connection();
  const { url, anonKey, isConfigured } = getSupabaseEnv();

  return (
    <LoginCard
      supabaseUrl={isConfigured ? url : ""}
      supabaseAnonKey={isConfigured ? anonKey : ""}
    />
  );
}

export default function LoginPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-[#0b111e] bg-grid-pattern px-4 py-12">
      <div className="pointer-events-none absolute top-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-500/10 blur-3xl" />

      <div className="mb-6 w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-400 transition-colors hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to FullStack Builder Lab
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#101829] p-8 text-center text-sm text-slate-400">
            Loading sign-in...
          </div>
        }
      >
        <LoginCardLoader />
      </Suspense>
    </div>
  );
}
