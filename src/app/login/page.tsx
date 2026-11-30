import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { Terminal } from "lucide-react";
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

      <div className="mb-6 flex w-full max-w-md items-center justify-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#101829]/80 px-3.5 py-1.5 text-xs font-semibold text-slate-200 shadow-sm">
          <Terminal className="h-3.5 w-3.5 text-sky-400" />
          <span>FullStack Builder Lab</span>
        </div>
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
