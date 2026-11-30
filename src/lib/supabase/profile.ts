import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export interface ProfileRow {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserProfileSummary {
  id: string;
  email: string;
  fullName: string;
  avatarUrl: string | null;
  joinedAt: string;
}

export async function getAuthenticatedUserProfile(): Promise<{
  user: User;
  profile: ProfileRow | null;
  summary: UserProfileSummary;
} | null> {
  const supabase = await createClient();
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return null;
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

  return {
    user,
    profile: profile ?? null,
    summary: {
      id: user.id,
      email,
      fullName,
      avatarUrl,
      joinedAt: profile?.created_at || user.created_at,
    },
  };
}
