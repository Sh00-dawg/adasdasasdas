#!/bin/bash
# ─────────────────────────────────────────────────────────────
#  NYX — VPS deploy script
#  Run after uploading the project to your server:
#    chmod +x deploy.sh && ./deploy.sh
# ─────────────────────────────────────────────────────────────
set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m'

log()  { echo -e "${GREEN}[nyx]${NC} $1"; }
warn() { echo -e "${YELLOW}[warn]${NC} $1"; }
fail() { echo -e "${RED}[error]${NC} $1"; exit 1; }

log "Starting Nyx deployment..."

# ── Check Node version ────────────────────────────────────────
NODE_VER=$(node -v 2>/dev/null | sed 's/v//' | cut -d. -f1)
if [ -z "$NODE_VER" ] || [ "$NODE_VER" -lt 18 ]; then
  fail "Node.js 18+ required. Current: $(node -v 2>/dev/null || echo 'not found')"
fi
log "Node.js $(node -v) ✓"

# ── Check .env.local ─────────────────────────────────────────
if [ ! -f ".env.local" ]; then
  if [ -f ".env.local.example" ]; then
    cp .env.local.example .env.local
    fail ".env.local not found — copied from example. Please fill in all values and re-run."
  else
    fail ".env.local not found. Create it with your Supabase, Stripe, and Resend credentials."
  fi
fi
log ".env.local found ✓"

# ── Run diagnostic ────────────────────────────────────────────
log "Running environment diagnostic..."
node scripts/check-env.mjs || warn "Diagnostic found issues — check output above before continuing"

# ── Install dependencies ──────────────────────────────────────
log "Installing dependencies..."
npm ci --production=false

# ── Build ─────────────────────────────────────────────────────
log "Building Next.js app..."
npm run build

# ── Create logs dir ───────────────────────────────────────────
mkdir -p logs

# ── PM2 ──────────────────────────────────────────────────────
if command -v pm2 &> /dev/null; then
  log "Restarting with PM2..."
  pm2 delete nyx 2>/dev/null || true
  pm2 start ecosystem.config.js
  pm2 save
  log "PM2 running ✓"
else
  warn "PM2 not found. Install it: npm install -g pm2"
  warn "Then run: pm2 start ecosystem.config.js && pm2 save && pm2 startup"
fi

# ── Health check ─────────────────────────────────────────────
log "Waiting for app to start..."
sleep 4

HEALTH=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/api/health 2>/dev/null || echo "000")
if [ "$HEALTH" = "200" ]; then
  log "Health check passed (HTTP 200) ✓"
elif [ "$HEALTH" = "503" ]; then
  warn "App is running but some services have issues (HTTP 503)"
  warn "Check: curl http://localhost:3000/api/health"
else
  warn "Health check got HTTP $HEALTH — app may still be starting"
  warn "Check: curl http://localhost:3000/api/health"
fi

echo ""
echo -e "${GREEN}═══════════════════════════════════════════════${NC}"
echo -e "${GREEN}  Deployment complete!${NC}"
echo -e "${GREEN}═══════════════════════════════════════════════${NC}"
echo ""
echo "  Health:    curl http://localhost:3000/api/health"
echo "  Logs:      pm2 logs nyx"
echo "  Diagnose:  node scripts/check-env.mjs"
echo ""
echo "  Next steps:"
echo "  1. Set up nginx with nginx.conf.example"
echo "  2. Run: certbot --nginx -d yourdomain.com"
echo "  3. Register Stripe webhook at:"
echo "     https://yourdomain.com/api/webhooks/stripe"
echo ""
