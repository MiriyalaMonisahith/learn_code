"use client";

import React from "react";
import { useFormStatus } from "react-dom";
import { Loader2, LogOut } from "lucide-react";

export function SignOutButton({ compact = false }: { compact?: boolean }) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      title="Sign Out"
      className={
        compact
          ? "inline-flex items-center justify-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs font-medium text-rose-200 transition-colors hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
          : "inline-flex items-center justify-center gap-2 rounded-xl border border-rose-500/35 bg-rose-500/10 px-4 py-2 text-sm font-semibold text-rose-200 transition-colors hover:bg-rose-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#101829] disabled:cursor-not-allowed disabled:opacity-60"
      }
    >
      {pending ? (
        <>
          <Loader2 className={compact ? "h-3.5 w-3.5 animate-spin" : "h-4 w-4 animate-spin"} />
          <span className={compact ? "hidden md:inline" : ""}>Signing out...</span>
        </>
      ) : (
        <>
          <LogOut className={compact ? "h-3.5 w-3.5" : "h-4 w-4"} />
          <span className={compact ? "hidden md:inline" : ""}>Sign Out</span>
        </>
      )}
    </button>
  );
}
