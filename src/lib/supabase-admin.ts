/**
 * Supabase Admin Client - Complete Backend Control
 * Use ONLY server-side with service role key
 * Provides 95%+ control of your Supabase project
 */

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _supabaseAdmin: SupabaseClient | null = null;

/**
 * Returns the Supabase admin client (service role — bypasses RLS).
 * Lazy-initialized singleton: the client is created on first call and reused
 * for subsequent calls within the same serverless invocation (warm start).
 *
 * Trade-off: In serverless environments (Vercel), the singleton persists across
 * warm starts. If the Supabase project URL or service key is rotated, stale
 * credentials are used until a cold start. This is the standard pattern for
 * serverless Supabase clients and is acceptable because key rotation is rare
 * and triggers a redeployment (which forces cold starts).
 */
export function getSupabaseAdmin(): SupabaseClient {
  if (_supabaseAdmin) return _supabaseAdmin;

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables"
    );
  }

  _supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
  return _supabaseAdmin;
}

// ============================================================================
// AUTHENTICATION - Full User Control
// ============================================================================

/**
 * Create user (signup without email confirmation)
 */
export async function createUser(email: string, password: string) {
  const { data, error } = await getSupabaseAdmin().auth.admin.createUser({
    email,
    password,
    email_confirm: true, // Auto-confirm
  });

  if (error) throw error;
  return data.user;
}

/**
 * Delete user completely
 */
export async function deleteUser(userId: string) {
  const { error } = await getSupabaseAdmin().auth.admin.deleteUser(userId);

  if (error) throw error;
  return true;
}

/**
 * Update user password
 */
export async function updateUserPassword(userId: string, password: string) {
  const { error } = await getSupabaseAdmin().auth.admin.updateUserById(userId, {
    password,
  });

  if (error) throw error;
  return true;
}

/**
 * Get all users
 */
export async function getAllUsers(limit = 1000) {
  const { data, error } = await getSupabaseAdmin().auth.admin.listUsers({
    perPage: limit,
  });

  if (error) throw error;
  return data.users;
}

/**
 * Ban/Unban user
 */
export async function banUser(userId: string, ban: boolean = true) {
  const { error } = await getSupabaseAdmin().auth.admin.updateUserById(userId, {
    user_metadata: { banned: ban },
  });

  if (error) throw error;
  return true;
}

/**
 * Update user metadata
 */
export async function updateUserMetadata(
  userId: string,
  metadata: Record<string, any>
) {
  const { error } = await getSupabaseAdmin().auth.admin.updateUserById(userId, {
    user_metadata: metadata,
  });

  if (error) throw error;
  return true;
}

// ============================================================================
// STORAGE - File Management
// ============================================================================

/**
 * Upload file to storage bucket
 */
export async function uploadFile(
  bucket: string,
  path: string,
  file: ArrayBuffer
) {
  const { data, error } = await getSupabaseAdmin().storage
    .from(bucket)
    .upload(path, file, { upsert: true });

  if (error) throw error;
  return data;
}

/**
 * Delete file from storage
 */
export async function deleteFile(bucket: string, path: string) {
  const { error } = await getSupabaseAdmin().storage.from(bucket).remove([path]);

  if (error) throw error;
  return true;
}

/**
 * List files in bucket
 */
export async function listFiles(bucket: string, folder: string = "") {
  const { data, error } = await getSupabaseAdmin().storage
    .from(bucket)
    .list(folder);

  if (error) throw error;
  return data;
}

/**
 * Get signed URL for file (works even without public bucket)
 */
export async function getSignedUrl(
  bucket: string,
  path: string,
  expiresIn: number = 3600
) {
  const { data, error } = await getSupabaseAdmin().storage
    .from(bucket)
    .createSignedUrl(path, expiresIn);

  if (error) throw error;
  return data.signedUrl;
}

// ============================================================================
// BUSINESS LOGIC - Your App Specific
// ============================================================================

/**
 * Get email addresses of all active admin users.
 * Used server-side only for sending admin notifications (contact form, newsletter).
 * Returns empty array if query fails — callers should fall back to ORG_EMAIL.
 */
export async function getAdminEmails(): Promise<string[]> {
  try {
    const { data } = await getSupabaseAdmin()
      .from("profiles")
      .select("email")
      .eq("role", "admin")
      .eq("status", "active");

    return data?.map((p) => p.email).filter(Boolean) || [];
  } catch {
    return [];
  }
}

/**
 * Update user status (approve/suspend/delete)
 */
export async function updateUserStatus(
  userId: string,
  status: "active" | "suspended" | "pending"
) {
  await getSupabaseAdmin().from("profiles").update({ status }).eq("user_id", userId);
  return true;
}

/**
 * Approve blog post
 */
export async function approveBlog(blogId: string) {
  await getSupabaseAdmin()
    .from("blogs")
    .update({ status: "approved" })
    .eq("id", blogId);
  return true;
}

/**
 * Get all pending items
 */
export async function getPendingItems() {
  const [blogs, visions] = await Promise.all([
    getSupabaseAdmin().from("blogs").select("*").eq("status", "pending"),
    getSupabaseAdmin().from("vision_proposals").select("*").eq("status", "pending"),
  ]);

  return {
    pendingBlogs: blogs.data || [],
    pendingVisions: visions.data || [],
  };
}
