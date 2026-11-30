import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Calendar, CheckCircle2, Mail, Shield, User as UserIcon } from "lucide-react";
import { signOutAction } from "@/app/dashboard/actions";
import { SignOutButton } from "@/components/auth/SignOutButton";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Dashboard — Protected Account",
  description: "Authenticated user profile dashboard powered by Supabase.",
};

interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

async function DashboardContent() {
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect(
      "/login?error=Supabase+is+not+configured.+Set+NEXT_PUBLIC_SUPABASE_URL+and+NEXT_PUBLIC_SUPABASE_ANON_KEY+in+.env.local."
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("id, email, full_name, avatar_url, created_at, updated_at")
    .eq("id", user.id)
    .maybeSingle<ProfileRow>();

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const fullName =
    profile?.full_name ||
    (typeof meta.full_name === "string" && meta.full_name) ||
    (typeof meta.name === "string" && meta.name) ||
    "Authenticated User";
  const email = profile?.email || user.email || "";
  const avatarUrl =
    profile?.avatar_url ||
    (typeof meta.avatar_url === "string" && meta.avatar_url) ||
    (typeof meta.picture === "string" && meta.picture) ||
    null;

  const initials = fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const joinedDate = new Date(
    profile?.created_at || user.created_at
  ).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      {/* Top Bar */}
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/10 bg-[#101829] px-6 py-4 shadow-lg shadow-black/30">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-400/30 bg-emerald-500/15 text-emerald-300">
            <Shield className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white">
              Protected Dashboard
            </h1>
            <p className="text-xs text-slate-400">
              Verified SSR session via Supabase Auth
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            Builder Lab
          </Link>
          <form action={signOutAction}>
            <SignOutButton />
          </form>
        </div>
      </header>

      {/* Profile Card */}
      <section className="rounded-2xl border border-white/10 bg-[#101829] p-6 sm:p-8 shadow-xl shadow-black/40">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={avatarUrl}
              alt={`${fullName} avatar`}
              referrerPolicy="no-referrer"
              className="h-20 w-20 rounded-2xl border border-white/15 object-cover shadow-md"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-sky-400/30 bg-sky-500/15 text-xl font-bold text-sky-200">
              {initials || <UserIcon className="h-8 w-8" />}
            </div>
          )}

          <div className="min-w-0 flex-1 space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Google OAuth Verified
            </div>
            <h2 className="truncate text-2xl font-bold text-white">
              {fullName}
            </h2>
            <p className="flex items-center gap-2 truncate text-sm text-slate-300">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <span>{email}</span>
            </p>
          </div>
        </div>

        {/* Account Details Grid */}
        <div className="mt-8 grid gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
          <div className="rounded-xl border border-white/[0.08] bg-[#0b111e] p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              User UUID
            </div>
            <div className="mt-1.5 truncate font-mono text-xs text-sky-300">
              {user.id}
            </div>
          </div>

          <div className="rounded-xl border border-white/[0.08] bg-[#0b111e] p-4">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              Member Since
            </div>
            <div className="mt-1.5 text-sm font-semibold text-slate-100">
              {joinedDate}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#0b111e] bg-grid-pattern px-4 py-10 sm:px-6">
      <Suspense
        fallback={
          <div className="mx-auto max-w-3xl rounded-2xl border border-white/10 bg-[#101829] p-8 text-center text-sm text-slate-400">
            Verifying session...
          </div>
        }
      >
        <DashboardContent />
      </Suspense>
    </main>
  );
}
