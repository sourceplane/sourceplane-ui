# Wrangler Configuration Review & Security Updates

## 🔍 Issues Found & Fixed

### 1. **Security: Hardcoded OAuth Credentials** ⚠️ CRITICAL
**Status:** ✅ FIXED

**Problem:**
- OAuth Client IDs and Secrets were hardcoded in `services/auth-worker/wrangler.toml`
- These credentials were exposed in git history

**Solution:**
- Removed all hardcoded secrets from wrangler.toml
- Created `.dev.vars.example` template
- Added `.dev.vars` to .gitignore for local development

**How to set up locally:**
```bash
cd services/auth-worker
cp .dev.vars.example .dev.vars
# Edit .dev.vars and add your OAuth credentials
```

**How to set up in production:**
```bash
# Use Wrangler secrets command (won't be stored in wrangler.toml)
cd services/auth-worker

# For production environment
wrangler secret put GOOGLE_CLIENT_ID --env production
wrangler secret put GOOGLE_CLIENT_SECRET --env production
wrangler secret put GITHUB_CLIENT_ID --env production  # optional
wrangler secret put GITHUB_CLIENT_SECRET --env production  # optional

# Verify secrets are set
wrangler secret list --env production
```

---

### 2. **Root wrangler.toml** ✅ FIXED

**Changes:**
- Added `type = "javascript"` for Pages deployments
- Added `dir` field to specify output directory
- Simplified build configuration
- Added proper staging environment

**Before:**
```toml
name = "sourceplane"
compatibility_date = "2024-12-10"
[env.production]
# incomplete config
```

**After:**
```toml
name = "sourceplane-landing"
type = "javascript"
compatibility_date = "2024-12-10"
dir = "apps/landing-page/dist"

[build]
command = "npm run build:landing"
cwd = "."

[env.production]
name = "sourceplane"
routes = [...]

[env.staging]
name = "sourceplane-staging"
routes = [...]
```

---

### 3. **Auth Frontend wrangler.toml** ✅ CREATED

**New File:** `apps/auth-frontend/wrangler.toml`

Configuration for Cloudflare Pages deployment of React SPA.

```toml
name = "sourceplane-console"
type = "javascript"
dir = "dist"

[build]
command = "npm run build"

[env.production]
name = "sourceplane-console"
routes = [...]

[env.staging]
name = "sourceplane-console-staging"
routes = [...]
```

---

### 4. **Auth Worker wrangler.toml** ✅ UPDATED

**Changes:**
- Removed hardcoded OAuth secrets from vars
- Added comments about .dev.vars usage
- Clarified how to set production secrets
- Kept only non-secret environment variables



**After:**
```toml
[env.development]
vars = { 
  ENVIRONMENT = "development", 
  FRONTEND_URL = "http://localhost:3000", 
  API_URL = "http://localhost:8787" 
}

# Note: Secrets in .dev.vars file (local)
# Note: Secrets via wrangler secret put (production)
```

---

## 🔐 Security Checklist

### Local Development
- [ ] Copy `.dev.vars.example` to `.dev.vars`
- [ ] Add OAuth credentials to `.dev.vars`
- [ ] Verify `.dev.vars` is in `.gitignore`
- [ ] Never commit `.dev.vars`

### Production Deployment
- [ ] Authenticate: `wrangler login`
- [ ] Set all secrets: `wrangler secret put <name> --env production`
- [ ] Verify secrets: `wrangler secret list --env production`
- [ ] Test deployment with correct OAuth credentials

### Best Practices
✅ Never commit credentials to git
✅ Use `.dev.vars` for local development only
✅ Use `wrangler secret put` for production
✅ Rotate secrets regularly
✅ Use separate credentials for staging/production

---

## 📋 Deployment Commands

### Deploy Landing Page
```bash
# Staging
wrangler pages deploy apps/landing-page/dist --env staging

# Production
wrangler pages deploy apps/landing-page/dist --env production
```

### Deploy Auth Frontend
```bash
# Staging
wrangler pages deploy apps/auth-frontend/dist --env staging

# Production
wrangler pages deploy apps/auth-frontend/dist --env production
```

### Deploy Auth Worker
```bash
# Development (local)
cd services/auth-worker
wrangler dev

# Staging
wrangler deploy --env staging

# Production
wrangler deploy --env production
```

---

## 🧪 Testing Configurations

### Verify all configs are valid:
```bash
# Root wrangler config
wrangler publish --dry-run

# Auth Frontend config
cd apps/auth-frontend && wrangler publish --dry-run

# Auth Worker config
cd services/auth-worker && wrangler publish --dry-run
```

---

## 📚 Environment Variables Reference

### Shared (vars in wrangler.toml)
- `ENVIRONMENT` - "development", "staging", or "production"
- `FRONTEND_URL` - URL of the auth frontend
- `API_URL` - URL of the auth worker API

### Secrets (.dev.vars or wrangler secret)
- `GOOGLE_CLIENT_ID` - From Google OAuth Console
- `GOOGLE_CLIENT_SECRET` - From Google OAuth Console
- `GITHUB_CLIENT_ID` - From GitHub OAuth App (optional)
- `GITHUB_CLIENT_SECRET` - From GitHub OAuth App (optional)

---

## ⚠️ Important Notes

1. **Never commit `.dev.vars`** - It contains sensitive credentials
2. **Database IDs and KV namespace IDs are environment-specific** - Don't share across environments
3. **Account ID is public** - The Cloudflare account ID in wrangler.toml is not sensitive
4. **Routes must match your domain** - Ensure routes in wrangler.toml match actual domains

---

Status: ✅ Configuration reviewed and secured
Date: January 9, 2026
