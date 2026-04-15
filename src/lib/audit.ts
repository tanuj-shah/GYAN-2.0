/**
 * Structured audit logging for admin actions.
 *
 * Dual persistence:
 *   1. stdout (JSON) — immediate visibility in Vercel/log aggregators
 *   2. `audit_logs` database table — persistent, queryable storage
 *
 * The DB write is best-effort: if the insert fails, the stdout log is the fallback.
 * Schema: id, action, user_id (nullable), target, table_name, record_id,
 *         old_values, new_values, created_at
 */

import { getSupabaseAdmin } from '@/lib/supabase-admin'

interface AuditEntry {
  action: string
  user_id: string
  target?: Record<string, unknown>
  timestamp: string
}

/**
 * Log an authentication event (login attempt, callback success, etc.).
 * Unlike auditLog (admin actions), this handles cases where user ID may not
 * be known (e.g., login attempts before authentication).
 *
 * - Always logs to stdout (JSON)
 * - Persists to audit_logs DB table when userId is available
 */
export async function logAuthEvent(
  action: string,
  userId: string | null,
  meta?: Record<string, unknown>
) {
  const entry = {
    type: 'auth_event',
    action,
    user_id: userId,
    ...(meta && { meta }),
    timestamp: new Date().toISOString(),
  }

  // 1. Always log to stdout
  console.log(JSON.stringify(entry))

  // 2. Best-effort DB persist (only when we have a user ID — admin_id is NOT NULL)
  if (userId) {
    try {
      await getSupabaseAdmin().from('audit_logs').insert({
        action,
        user_id: userId,
        target: meta ?? null,
      })
    } catch {
      // DB write failed — stdout log is the fallback
    }
  }
}

export async function auditLog(
  action: string,
  adminId: string,
  target?: Record<string, unknown>
) {
  const entry: AuditEntry = {
    action,
    user_id: adminId,
    ...(target && { target }),
    timestamp: new Date().toISOString(),
  }

  // 1. Always log to stdout
  console.log(JSON.stringify(entry))

  // 2. Best-effort DB persist
  try {
    await getSupabaseAdmin().from('audit_logs').insert({
      action: entry.action,
      user_id: entry.user_id,
      target: entry.target ?? null,
    })
  } catch {
    // DB write failed (table may not exist yet) — stdout log is the fallback
  }
}
