#!/usr/bin/env node
// ─────────────────────────────────────────────────────────────
//  NYX — Environment & Connection Diagnostic
//  Run on your VPS:  node scripts/check-env.mjs
// ─────────────────────────────────────────────────────────────
import { readFileSync, existsSync } from 'fs'
import { createClient } from '@supabase/supabase-js'

const RESET  = '\x1b[0m'
const RED    = '\x1b[31m'
const GREEN  = '\x1b[32m'
const YELLOW = '\x1b[33m'
const BOLD   = '\x1b[1m'
const DIM    = '\x1b[2m'

const ok  = (msg) => console.log(`  ${GREEN}✓${RESET}  ${msg}`)
const err = (msg) => console.log(`  ${RED}✗${RESET}  ${RED}${msg}${RESET}`)
const warn = (msg) => console.log(`  ${YELLOW}⚠${RESET}  ${YELLOW}${msg}${RESET}`)
const info = (msg) => console.log(`  ${DIM}→  ${msg}${RESET}`)

console.log(`\n${BOLD}═══════════════════════════════════════════════${RESET}`)
console.log(`${BOLD}  NYX Diagnostic                               ${RESET}`)
console.log(`${BOLD}═══════════════════════════════════════════════${RESET}\n`)

// ── 1. .env.local file ──────────────────────────────────────
console.log(`${BOLD}[1] Environment file${RESET}`)
let envLoaded = false
for (const file of ['.env.local', '.env']) {
  if (existsSync(file)) {
    ok(`.env file found: ${file}`)
    // Manually load it
    const lines = readFileSync(file, 'utf8').split('\n')
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const [key, ...rest] = trimmed.split('=')
      const val = rest.join('=').replace(/^["']|["']$/g, '')
      if (key && val && !process.env[key]) process.env[key] = val
    }
    envLoaded = true
    break
  }
}
if (!envLoaded) {
  err('.env.local not found in current directory')
  info('Make sure you run this script from the project root: node scripts/check-env.mjs')
  info('Or copy the example:  cp .env.local.example .env.local')
}

// ── 2. Required env vars ─────────────────────────────────────
console.log(`\n${BOLD}[2] Environment variables${RESET}`)
const required = [
  ['NEXT_PUBLIC_SUPABASE_URL',    'Supabase project URL'],
  ['NEXT_PUBLIC_SUPABASE_ANON_KEY', 'Supabase anon/public key'],
  ['SUPABASE_SERVICE_ROLE_KEY',   'Supabase service role key (secret!)'],
  ['STRIPE_SECRET_KEY',           'Stripe secret key'],
  ['NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY', 'Stripe publishable key'],
  ['STRIPE_WEBHOOK_SECRET',       'Stripe webhook signing secret'],
  ['RESEND_API_KEY',              'Resend API key'],
  ['RESEND_FROM_EMAIL',           'Sender email address'],
  ['NEXT_PUBLIC_APP_URL',         'Your public app URL'],
]

let allEnvOk = true
for (const [key, label] of required) {
  const val = process.env[key]
  if (!val || val.includes('REPLACE') || val.startsWith('your-') || val.startsWith('pk_live_...')) {
    err(`${key} — ${label}`)
    info(`Missing or placeholder value: "${val ?? '(empty)'}"`)
    allEnvOk = false
  } else {
    const display = val.length > 40 ? val.slice(0, 20) + '…' + val.slice(-6) : val
    ok(`${key} = ${DIM}${display}${RESET}`)
  }
}

// ── 3. Supabase URL format ───────────────────────────────────
console.log(`\n${BOLD}[3] Supabase URL format${RESET}`)
const sbUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
if (sbUrl.startsWith('https://') && sbUrl.includes('.supabase.co')) {
  ok(`URL looks correct: ${sbUrl}`)
} else if (sbUrl) {
  warn(`URL doesn't look like a Supabase cloud URL: ${sbUrl}`)
  info('Expected format: https://xxxxxxxxxxxx.supabase.co')
  info('If you\'re self-hosting Supabase, this may be fine.')
} else {
  err('URL is empty')
}

// ── 4. Network connectivity ──────────────────────────────────
console.log(`\n${BOLD}[4] Network — can we reach Supabase?${RESET}`)
if (sbUrl && sbUrl.startsWith('http')) {
  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 8000)
    const res = await fetch(`${sbUrl}/rest/v1/`, { signal: controller.signal })
      .catch(e => ({ status: null, error: e }))
    clearTimeout(timeout)

    if ('error' in res) {
      const e = res.error
      if (e.name === 'AbortError') {
        err('Connection timed out after 8s')
        info('Possible causes:')
        info('  • Firewall blocking outbound HTTPS (port 443)')
        info('  • Wrong Supabase URL')
        info('  • Supabase project is paused (free tier auto-pauses after inactivity)')
        info('Fix: go to app.supabase.com → your project → click "Resume"')
      } else if (e.cause?.code === 'ENOTFOUND') {
        err(`DNS lookup failed: ${sbUrl}`)
        info('The hostname could not be resolved. Check your NEXT_PUBLIC_SUPABASE_URL.')
      } else if (e.cause?.code === 'ECONNREFUSED') {
        err('Connection refused')
        info('If self-hosting Supabase, make sure it\'s running and the port is correct.')
      } else {
        err(`Network error: ${e.message}`)
      }
    } else {
      ok(`Reached Supabase endpoint (HTTP ${res.status})`)
    }
  } catch (e) {
    err(`Unexpected error: ${e.message}`)
  }
} else {
  warn('Skipping network test — URL not set')
}

// ── 5. Supabase auth (service role query) ───────────────────
console.log(`\n${BOLD}[5] Supabase — database query test${RESET}`)
const url = process.env.NEXT_PUBLIC_SUPABASE_URL
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (url && key && !key.includes('REPLACE')) {
  try {
    const client = createClient(url, key, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
    const { data, error } = await client.from('products').select('id, name').limit(3)
    if (error) {
      err(`Query failed: ${error.message}`)
      if (error.message.includes('relation "products" does not exist')) {
        info('The products table doesn\'t exist yet.')
        info('Run the schema:  paste supabase/schema.sql into the Supabase SQL Editor')
      } else if (error.message.includes('Invalid API key')) {
        info('The SUPABASE_SERVICE_ROLE_KEY is wrong.')
        info('Find it at: app.supabase.com → Settings → API → service_role key')
      } else if (error.code === 'PGRST301') {
        info('JWT error — the key may be from a different project.')
      }
    } else {
      ok(`Query succeeded — found ${data?.length ?? 0} product(s)`)
      data?.forEach(p => info(`  Product: ${p.name}`))
      if (!data?.length) {
        warn('Products table is empty — run the seed data in schema.sql')
      }
    }
  } catch (e) {
    err(`Exception: ${e.message}`)
  }
} else {
  warn('Skipping DB test — Supabase URL or service role key not set')
}

// ── 6. Common VPS gotchas ────────────────────────────────────
console.log(`\n${BOLD}[6] Common VPS hosting gotchas${RESET}`)

// PM2
console.log(`  ${DIM}PM2 users:${RESET}`)
info('Make sure your ecosystem.config.js or pm2 start command loads the env file:')
info('  pm2 start npm --name nyx -- start -- --env-file .env.local')
info('  OR use: env_file in ecosystem.config.js')

// systemd
console.log(`\n  ${DIM}systemd users:${RESET}`)
info('Add to your service file under [Service]:')
info('  EnvironmentFile=/path/to/nyx/.env.local')

// nginx
console.log(`\n  ${DIM}nginx reverse proxy:${RESET}`)
info('Make sure nginx forwards to the right port (default: 3000):')
info('  proxy_pass http://127.0.0.1:3000;')
info('  proxy_set_header Host $host;')
info('  proxy_set_header X-Real-IP $remote_addr;')
info('  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;')
info('  proxy_set_header X-Forwarded-Proto $scheme;')

// Stripe webhooks
console.log(`\n  ${DIM}Stripe webhooks:${RESET}`)
info('Your webhook URL must be publicly reachable: https://yourdomain.com/api/webhooks/stripe')
info('Register it at: dashboard.stripe.com → Developers → Webhooks → Add endpoint')

// ── Summary ──────────────────────────────────────────────────
console.log(`\n${BOLD}═══════════════════════════════════════════════${RESET}`)
if (allEnvOk) {
  console.log(`${GREEN}${BOLD}  All environment variables look good!${RESET}`)
} else {
  console.log(`${RED}${BOLD}  Some variables need attention — see above.${RESET}`)
}
console.log(`${BOLD}═══════════════════════════════════════════════${RESET}\n`)
