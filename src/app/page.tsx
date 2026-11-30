import { Suspense } from "react";
import { connection } from "next/server";
import { LabWorkspace } from "@/components/LabWorkspace";
import { getClientCurriculum } from "@/curriculum";
import { getProgressState } from "@/lib/db/sqlite";

async function LabPageContent() {
  await connection();
  const projects = getClientCurriculum();
  const initialProgress = await getProgressState();
  return <LabWorkspace projects={projects} initialProgress={initialProgress} />;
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
