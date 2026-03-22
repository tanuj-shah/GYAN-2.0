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
  let message: string
  if (err instanceof Error) {
    message = err.message
  } else if (typeof err === 'object' && err !== null && 'message' in err) {
    // Handles Supabase PostgrestError / AuthApiError (plain objects with .message)
    message = String((err as { message: unknown }).message)
  } else {
    message = 'Unknown error'
  }
  console.error(`[${context}]`, message)
}
