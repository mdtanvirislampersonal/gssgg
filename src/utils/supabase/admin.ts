import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

/**
 * Supabase admin client with service_role key.
 * Used in API routes for server-side operations that bypass RLS.
 * NEVER expose this client to the browser.
 */
export const supabaseAdmin = createClient(supabaseUrl!, serviceRoleKey!, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
})
