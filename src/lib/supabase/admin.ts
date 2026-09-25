import { createClient as createSupabaseClient } from '@supabase/supabase-js';

/**
 * Creates an elevated Supabase service-role client for background workers,
 * ingestion pipelines, and administrative functions.
 * WARNING: This client bypasses Row-Level Security. Always enforce tenant checks manually.
 */
export function createAdminClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || '';

  if (!supabaseUrl || !serviceRoleKey) {
    return null;
  }

  return createSupabaseClient(supabaseUrl, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
