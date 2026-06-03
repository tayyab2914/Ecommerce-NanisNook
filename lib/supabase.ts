import 'server-only';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceRoleKey) {
  // Surfaced loudly at startup rather than failing cryptically on first upload.
  throw new Error(
    'Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.',
  );
}

export const STORAGE_BUCKET =
  process.env.SUPABASE_STORAGE_BUCKET ?? 'product-images';

/**
 * Server-only Supabase client using the service role key. This bypasses RLS,
 * so it must NEVER be imported into client components or exposed to the browser.
 */
export const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
