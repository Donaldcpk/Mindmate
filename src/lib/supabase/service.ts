import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/**
 * 僅限伺服端（Route Handler / Server Actions）。未設定環境變數時回傳 null。
 */
export function createServiceRoleClient(): SupabaseClient | null {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
