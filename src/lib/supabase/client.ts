import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseEnv } from "@/lib/supabase/env";

export function createClient(overrideUrl?: string, overrideAnonKey?: string) {
  const env = getSupabaseEnv();
  const url = overrideUrl?.trim() || env.url;
  const anonKey = overrideAnonKey?.trim() || env.anonKey;

  if (!url.startsWith("https://") || anonKey.length <= 20) {
    throw new Error(
      "Supabase environment variables are missing. Add SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY (or SUPABASE_ANON_KEY) to .env.local."
    );
  }

  return createBrowserClient(url, anonKey);
}
