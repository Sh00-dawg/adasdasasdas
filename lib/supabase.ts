import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

// ── Startup validation (shows clear errors in server logs) ──────────────────
const missing: string[] = []
if (!supabaseUrl) missing.push('NEXT_PUBLIC_SUPABASE_URL')
if (!supabaseAnonKey) missing.push('NEXT_PUBLIC_SUPABASE_ANON_KEY')
if (!supabaseServiceKey) missing.push('SUPABASE_SERVICE_ROLE_KEY')

if (missing.length > 0) {
  const msg = [
    '',
    '╔══════════════════════════════════════════════════════╗',
    '║           NYX — SUPABASE CONFIG ERROR                ║',
    '╚══════════════════════════════════════════════════════╝',
    '',
    'The following environment variables are missing or empty:',
    ...missing.map(v => `  ✗  ${v}`),
    '',
    'Fix: copy .env.local.example → .env.local and fill in all values.',
    'On a VPS, make sure your process manager (PM2 / systemd) loads the env file.',
    'Run the diagnostic:  node scripts/check-env.mjs',
    '',
  ].join('\n')
  console.error(msg)
  // Don't throw at module load — let the health endpoint report it instead
}

// ── Clients ─────────────────────────────────────────────────────────────────

// Browser/client-side (anon key, subject to RLS)
export const supabase = createClient(
  supabaseUrl ?? 'http://localhost',
  supabaseAnonKey ?? 'missing',
)

// Server-side only (service role, bypasses RLS — never expose to browser)
export const supabaseAdmin = createClient(
  supabaseUrl ?? 'http://localhost',
  supabaseServiceKey ?? 'missing',
  {
    auth: { autoRefreshToken: false, persistSession: false },
    global: {
      fetch: (url, options = {}) =>
        fetch(url, {
          ...options,
          // Increase timeout for slow VPS network
          signal: AbortSignal.timeout(15_000),
        }),
    },
  },
)

// ── Connection test helper ───────────────────────────────────────────────────
export async function testSupabaseConnection(): Promise<{ ok: boolean; error?: string }> {
  try {
    const { error } = await supabaseAdmin.from('products').select('id').limit(1)
    if (error) return { ok: false, error: error.message }
    return { ok: true }
  } catch (err: any) {
    return { ok: false, error: err?.message ?? String(err) }
  }
}
