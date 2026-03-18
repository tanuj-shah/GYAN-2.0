/**
 * Structured error logging for API routes.
 * Extracts only safe fields (message) from errors to prevent
 * leaking database internals, stack traces, or Supabase error details
 * into server logs.
 */

/**
 * Safely log a route error without exposing internal details.
 * Use in outer catch blocks of API route handlers.
 */
export function logRouteError(context: string, err: unknown): void {
  const message = err instanceof Error ? err.message : 'Unknown error'
  console.error(`[${context}]`, message)
}
