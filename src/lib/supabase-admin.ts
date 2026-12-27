// Admin client (bypasses RLS). Do not use it for user-facing reads. Reserved for server-side jobs.
import { createClient } from "@supabase/supabase-js";
// Server-only client. Never import this in a client component.
export const db = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, {
    auth: { persistSession: false },
  });
