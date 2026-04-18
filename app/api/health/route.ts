import { NextResponse } from 'next/server'
import { testSupabaseConnection } from '@/lib/supabase'

// GET /api/health — returns JSON status of all services
// Useful for monitoring and debugging on your VPS
export async function GET() {
  const checks: Record<string, { ok: boolean; error?: string; note?: string }> = {}

  // ── Environment variables ──────────────────────────────────
  const requiredEnv = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY',
    'SUPABASE_SERVICE_ROLE_KEY',
    'STRIPE_SECRET_KEY',
    'NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'RESEND_API_KEY',
    'RESEND_FROM_EMAIL',
    'NEXT_PUBLIC_APP_URL',
  ]

  const missingEnv = requiredEnv.filter(k => !process.env[k])
  checks.environment = {
    ok: missingEnv.length === 0,
    error: missingEnv.length > 0 ? `Missing: ${missingEnv.join(', ')}` : undefined,
  }

  // ── Supabase ───────────────────────────────────────────────
  try {
    const result = await testSupabaseConnection()
    checks.supabase = result
    if (!result.ok) {
      // Add helpful hints
      const e = result.error ?? ''
      if (e.includes('does not exist')) {
        checks.supabase.note = 'Run supabase/schema.sql in the Supabase SQL Editor'
      } else if (e.includes('Invalid API key') || e.includes('JWT')) {
        checks.supabase.note = 'Check SUPABASE_SERVICE_ROLE_KEY — it may be from a different project'
      } else if (e.includes('ENOTFOUND') || e.includes('fetch failed')) {
        checks.supabase.note = 'Cannot reach Supabase — check NEXT_PUBLIC_SUPABASE_URL and firewall rules'
      } else if (e.includes('AbortError') || e.includes('timeout')) {
        checks.supabase.note = 'Connection timed out — check if your Supabase project is paused (free tier)'
      }
    }
  } catch (e: any) {
    checks.supabase = { ok: false, error: e.message }
  }

  // ── Stripe (just check key format — don't make a real API call) ───────────
  const stripeKey = process.env.STRIPE_SECRET_KEY ?? ''
  const stripeOk = stripeKey.startsWith('sk_live_') || stripeKey.startsWith('sk_test_')
  checks.stripe = {
    ok: stripeOk,
    error: stripeOk ? undefined : 'STRIPE_SECRET_KEY is missing or not a valid Stripe key',
    note: stripeKey.startsWith('sk_test_') ? 'Using test mode keys' : undefined,
  }

  // ── Resend (just check key format) ────────────────────────
  const resendKey = process.env.RESEND_API_KEY ?? ''
  checks.resend = {
    ok: resendKey.startsWith('re_'),
    error: resendKey.startsWith('re_') ? undefined : 'RESEND_API_KEY is missing or invalid',
  }

  // ── Overall ────────────────────────────────────────────────
  const allOk = Object.values(checks).every(c => c.ok)

  return NextResponse.json(
    {
      status: allOk ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      checks,
      hint: allOk
        ? 'All systems operational'
        : 'One or more services have issues — check the "checks" object above for details',
    },
    { status: allOk ? 200 : 503 },
  )
}
