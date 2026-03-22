/**
 * POST /api/auth/check-email
 * Checks if an email address is registered in the profiles table.
 * Used by forgot-password page to validate before sending OTP.
 */

import { NextResponse } from 'next/server'
import { getSupabaseAdmin } from '@/lib/supabase-admin'

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email || typeof email !== 'string') {
      return NextResponse.json({ registered: false }, { status: 400 })
    }

    const supabase = getSupabaseAdmin()
    const { data } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('email', email.toLowerCase().trim())
      .limit(1)
      .single()

    return NextResponse.json({ registered: !!data })
  } catch {
    return NextResponse.json({ registered: false })
  }
}
