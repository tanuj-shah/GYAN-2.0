/**
 * Shared admin authentication helper.
 * Extracted from the identical getAdminUser() functions in all 8 admin API routes.
 *
 * Returns the Supabase server client, the authenticated user, and whether
 * they are an active admin. Use in every admin API route instead of
 * duplicating this logic.
 */

import { createClient } from '@/lib/supabase/server'

/**
 * Authenticate the current request as an admin.
 * @returns supabase - RLS-respecting server client
 * @returns user    - authenticated user, or null if not logged in
 * @returns isAdmin - true only when role='admin' AND status='active'
 */
export async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, isAdmin: false }
  const { data: profile } = await supabase
    .from('profiles').select('role, status').eq('user_id', user.id).single()
  return { supabase, user, isAdmin: profile?.role === 'admin' && profile?.status === 'active' }
}
