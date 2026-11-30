import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LabWorkspace } from "@/components/LabWorkspace";
import { getClientCurriculum } from "@/curriculum";
import { getProgressState } from "@/lib/db/sqlite";
import { getSupabaseEnv } from "@/lib/supabase/env";
import { getAuthenticatedUserProfile } from "@/lib/supabase/profile";

async function LabPageContent() {
  await connection();
  const { isConfigured } = getSupabaseEnv();
  if (!isConfigured) {
    redirect(
      "/login?error=Supabase+is+not+configured.+Set+SUPABASE_URL+and+SUPABASE_PUBLISHABLE_KEY+in+environment+variables."
    );
  }

  const auth = await getAuthenticatedUserProfile();
  if (!auth) {
    redirect("/login");
  }

  const projects = getClientCurriculum();
  const initialProgress = await getProgressState();
  return (
    <LabWorkspace
      projects={projects}
      initialProgress={initialProgress}
      currentUser={auth.summary}
    />
  );
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-[#090d14] text-sm text-slate-400">
          Loading FullStack Builder Lab...
        </div>
      }
    >
      <LabPageContent />
    </Suspense>
  );
}
