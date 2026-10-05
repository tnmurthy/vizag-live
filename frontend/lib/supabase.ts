import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Browser client for the vizag schema of the shared Supabase project, using
// the publishable key. Only vizag.ad_enquiries (insert-only) is open to it.
// Built lazily and returns null when the env vars are missing, so a build
// or page without them does not crash.
let client: SupabaseClient<any, 'vizag'> | null = null;

export function getSupabase(): SupabaseClient<any, 'vizag'> | null {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return null;
  client = createClient(url, key, { db: { schema: 'vizag' }, auth: { persistSession: false } });
  return client;
}
