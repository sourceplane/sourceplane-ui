# Sourceplane UI Platform

<!-- orunbase:about:start -->
> **From [Sourceplane](https://sourceplane.ai)**, the team behind [Orunbase](https://orunbase.com), the foundation for your software factory, and [orun](https://orun.dev/), platform discipline as code: standards, guardrails and pipelines written down as intent so coding agents work within them.
>
> [Orunbase baselines](https://orunbase.com/baselines/) · [orun on GitHub](https://github.com/sourceplane/orun)
<!-- orunbase:about:end -->

Modern SaaS monorepo for Sourceplane - Git-native control plane for cloud-native platforms.

## 📦 Project Structure

```
sourceplane-ui/
├── apps/
│   ├── landing-page/          # Marketing landing page (Static HTML)
│   └── auth-frontend/         # Authentication console (React + Vite)
├── services/
│   └── auth-worker/           # OAuth worker (Cloudflare Workers)
├── packages/
│   └── auth-lib/              # Shared authentication library
├── package.json               # Root monorepo config
├── wrangler.toml              # Multi-app deployment
├── deploy.sh                  # Deployment automation
├── build.sh                   # Build automation
├── dev.sh                     # Development startup
└── README.md                  # This file
```

## 🚀 Quick Start

### Development

```bash
# Install dependencies
npm install

# Start all services
./dev.sh

# Services available at:
# - Landing Page: http://localhost:3001
# - Auth Frontend: http://localhost:3000
# - Auth Worker: http://localhost:8787
```

### Build

```bash
# Build all apps
./build.sh

# Or build individual apps
npm run build:landing
npm run build:auth-frontend
npm run build:auth-worker
```

### Deploy

```bash
# Deploy to staging (default)
./deploy.sh

# Deploy to production
ENVIRONMENT=production ./deploy.sh

# Deploy specific apps
npm run deploy:landing
npm run deploy:auth
```

## 🌐 Applications

### Landing Page (`apps/landing-page/`)

**Tech Stack:** Static HTML, Tailwind CSS, Vanilla JavaScript

**Features:**
- Modern SaaS UI with dark theme
- Navigation with login link
- Hero section with CTAs
- Feature showcase
- Responsive design

**Deployment:** Cloudflare Pages
- Production: https://sourceplane.ai
- Staging: https://staging.sourceplane.ai

**Links to Console:**
- Navigation: "Login to Console" button
- Hero: "Access Console" CTA
- CTA Section: "Start Building Now" button

### Auth Frontend (`apps/auth-frontend/`)

**Tech Stack:** React 18, Vite, TypeScript, Tailwind CSS

**Features:**
- OAuth2 OIDC authentication
- Protected routes
- Session management
- Multi-provider support (Google, GitHub)

**Deployment:** Cloudflare Pages
- Production: https://console.sourceplane.ai
- Staging: https://staging-console.sourceplane.ai

### Auth Worker (`services/auth-worker/`)

**Tech Stack:** TypeScript, Cloudflare Workers, D1 Database, KV Storage

**Features:**
- OAuth2 authorization endpoint
- Session management
- Tenant isolation
- JWT token generation

**Deployment:** Cloudflare Workers
- Production: https://auth.sourceplane.ai
- Staging: https://staging-auth.sourceplane.ai

## 📊 Architecture

```
Landing Page (sourceplane.ai)
├── Login Links → Auth Frontend (console.sourceplane.ai)
└── CTA Buttons → GitHub

Auth Frontend (console.sourceplane.ai)
├── OAuth Flow → Auth Worker (auth.sourceplane.ai)
├── Session Management → KV Storage
└── Dashboard → Protected Routes
```

## 🛠️ Available Scripts

### Development
```bash
./dev.sh                        # Start all services
npm run dev                     # Alternative

npm run dev -w @sourceplane/landing-page    # Landing page only
npm run dev -w @sourceplane/auth-frontend   # Auth frontend only
```

### Build
```bash
./build.sh                      # Build all apps
npm run build                   # Alternative

npm run build:landing           # Landing page only
npm run build:auth-frontend     # Auth frontend only
npm run build:auth-worker       # Auth worker only
```

### Deploy
```bash
./deploy.sh                     # Deploy to staging
ENVIRONMENT=production ./deploy.sh   # Deploy to production

npm run deploy:landing          # Landing page only
npm run deploy:auth             # Auth services only
```

## 📝 Environment Variables

### Landing Page
No environment variables required (static HTML).

### Auth Frontend (`.env.local`)
```
VITE_API_URL=https://auth.sourceplane.ai
VITE_FRONTEND_URL=https://console.sourceplane.ai
```

### Auth Worker (`wrangler.toml`)
```toml
[env.production]
vars = { 
  ENVIRONMENT = "production",
  GOOGLE_CLIENT_ID = "your-client-id",
  GOOGLE_CLIENT_SECRET = "your-secret",
  GITHUB_CLIENT_ID = "your-client-id",
  GITHUB_CLIENT_SECRET = "your-secret",
  FRONTEND_URL = "https://console.sourceplane.ai",
  API_URL = "https://auth.sourceplane.ai"
}
```

## 🔐 Prerequisites for Deployment

1. **Cloudflare Account** with:
   - Cloudflare Pages projects
   - Cloudflare Workers access
   - D1 Database
   - KV Namespace access

2. **Wrangler CLI**
   ```bash
   npm install -g wrangler@latest
   wrangler login
   ```

3. **OAuth Credentials**
   - Google OAuth Client ID/Secret
   - GitHub OAuth Client ID/Secret (optional)

## 📋 Deployment Checklist

Before deploying:

- [ ] All code committed to main branch
- [ ] `npm install` runs without errors
- [ ] `npm run build` completes successfully
- [ ] Environment variables configured
- [ ] Wrangler authenticated (`wrangler whoami`)
- [ ] D1 database created and migrations complete
- [ ] KV namespaces created with correct IDs
- [ ] OAuth credentials configured

Verify after deployment:

- [ ] Landing page accessible at domain
- [ ] Auth console reachable
- [ ] Login flow works end-to-end
- [ ] Error logs show no critical issues
- [ ] All CTAs link correctly

## 🐛 Troubleshooting

### "npm: command not found"
Install Node.js from https://nodejs.org

### "concurrently: command not found"
Run `npm install` to install dev dependencies.

### Wrangler authentication fails
```bash
wrangler logout
wrangler login
```

### Pages deployment fails
- Check project name in `wrangler.toml` matches Cloudflare Pages
- Ensure Pages project is created in Cloudflare Dashboard
- Verify build command output has dist files

### Worker deployment fails
- Verify KV namespace IDs in `services/auth-worker/wrangler.toml`
- Check D1 database ID is correct
- Ensure environment variables are set

### OAuth flow fails
- Verify redirect URIs in OAuth provider settings match deployment URL
- Check environment variables for client ID/secret
- Review Worker logs in Cloudflare Dashboard

## 📊 Performance

- Landing Page: < 50KB total
- Auth Frontend: Code-split with lazy loading
- Auth Worker: Edge computing with KV caching

## 🔒 Security

- All secrets stored in environment variables
- Never commit `.env` files
- OAuth secrets rotated regularly
- CORS headers properly configured
- Rate limiting enabled on Workers
- Database access restricted

## 📚 Development Workflow

1. **Create feature branch**
   ```bash
   git checkout -b feat/your-feature
   ```

2. **Make changes** in relevant app directory

3. **Test locally**
   ```bash
   npm run dev
   ```

4. **Build and verify**
   ```bash
   npm run build
   ```

5. **Commit and push**
   ```bash
   git add .
   git commit -m "feat: description"
   git push origin feat/your-feature
   ```

6. **Create pull request** and get review

7. **Merge and deploy**
   ```bash
   ENVIRONMENT=production ./deploy.sh
   ```

## 📞 Support

For issues:
1. Check error logs in application
2. Review Cloudflare Dashboard logs
3. Verify environment configuration
4. Check this README's troubleshooting section

## 📄 License

MIT - Sourceplane Team

## 🔗 Links

- **GitHub:** https://github.com/sourceplane
- **Documentation:** https://github.com/sourceplane/docs
- **Community:** https://discord.gg/sourceplane
- **Email:** hello@sourceplane.ai
