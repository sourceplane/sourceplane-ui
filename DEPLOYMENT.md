# Cloudflare Pages Deployment Guide

This guide provides step-by-step instructions for deploying the Sourceplane website to Cloudflare Pages.

## Prerequisites

- Cloudflare account (free tier is sufficient)
- GitHub account
- Git installed locally
- Domain or subdomain configured on Cloudflare

## Option 1: Automatic Deployment via GitHub (Recommended)

### Step 1: Set Up GitHub Actions

1. **Generate Cloudflare API Token**:
   - Log in to [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - Go to **Account Settings** → **API Tokens** → **Create Token**
   - Create a custom token with:
     - **Permissions**: 
       - Account > Cloudflare Pages > Edit
       - Account > Workers Scripts > Edit
   - Copy the token

2. **Generate Cloudflare Account ID**:
   - In Cloudflare Dashboard, go to **Account Settings**
   - Copy your **Account ID**

3. **Add GitHub Secrets**:
   - Go to your GitHub repository
   - Navigate to **Settings** → **Secrets and variables** → **Actions**
   - Add two new secrets:
     - `CLOUDFLARE_API_TOKEN`: Paste your API token
     - `CLOUDFLARE_ACCOUNT_ID`: Paste your Account ID

### Step 2: Configure Cloudflare Pages Project

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to **Pages** → **Create a project**
3. Connect your GitHub account and select the repository
4. Choose branch: `main` (or your preferred branch)
5. Build settings:
   - **Build command**: Leave empty (or `echo 'Static site'`)
   - **Build output directory**: `.`
6. Click **Save and deploy**

### Step 3: Deploy

Simply push to the configured branch:

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

Your site will automatically deploy!

## Option 2: Manual Deployment via Wrangler CLI

### Step 1: Install Wrangler

```bash
npm install -g wrangler
```

### Step 2: Authenticate

```bash
wrangler login
# This will open your browser to authenticate
```

### Step 3: Deploy

```bash
# From the project root directory
wrangler pages deploy .
```

The CLI will provide you with a deployment URL.

## Option 3: Cloudflare Dashboard

### Step 1: Direct Upload

1. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
2. Navigate to **Pages** → **Create a project** → **Upload assets**
3. Select and upload the entire project directory
4. Wait for deployment to complete

## Connecting a Custom Domain

### Method 1: Using Cloudflare for DNS

1. **Set up your domain on Cloudflare**:
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - Click **Add a Site**
   - Enter your domain (e.g., `sourceplane.ai`)
   - Choose a plan (Free tier works)
   - Update your domain's nameservers to Cloudflare's

2. **Connect domain to Pages project**:
   - In your Pages project settings
   - Go to **Custom domains**
   - Click **Add a domain**
   - Enter your domain name
   - Cloudflare will automatically configure DNS

### Method 2: Using External DNS Provider

1. **In Cloudflare Dashboard** → Your Pages project → **Custom domains**
2. Click **Setup nameserver**
3. You'll see the CNAME or A records to add
4. Add these records to your DNS provider:
   - **Type**: CNAME
   - **Name**: Your subdomain (e.g., `www` or just `@`)
   - **Content**: `<project-name>.pages.dev`

## Verification & Testing

### Check Deployment Status

```bash
# Check recent deployments
wrangler pages list

# View deployment details
wrangler pages deployment list
```

### Test the Site

1. Visit your deployment URL (e.g., `https://project-name.pages.dev`)
2. Test key pages:
   - Homepage
   - Navigation links
   - External links (GitHub, contact)
   - Mobile responsiveness

### Lighthouse Score

```bash
# Using Chrome DevTools
# 1. Open the site in Chrome
# 2. Press F12 to open DevTools
# 3. Go to Lighthouse tab
# 4. Click "Analyze page load"
```

Expected scores:
- Performance: 95+
- Accessibility: 95+
- Best Practices: 95+
- SEO: 100

## Environment Variables

Create a `.env` file for development (optional):

```env
# Example environment file
SITE_URL=https://sourceplane.ai
```

**Note**: Since this is a static site, environment variables are not used. If you add dynamic features later, update this file accordingly.

## Caching & Performance

### Cache Control Headers

The `_headers` file controls caching:

```
# HTML - Don't cache
/index.html
  Cache-Control: public, max-age=0, must-revalidate

# CSS, JS, Images - Cache for 1 year
/*.css
  Cache-Control: public, max-age=31536000, immutable

/*.js
  Cache-Control: public, max-age=31536000, immutable

/images/*
  Cache-Control: public, max-age=31536000, immutable
```

### Analytics in Cloudflare

1. Go to your Cloudflare Pages project
2. Navigate to **Analytics**
3. View:
   - Request count
   - Response codes
   - Popular pages
   - Traffic by country

## SSL/TLS Certificates

Cloudflare Pages automatically:
- Issues SSL/TLS certificates
- Enables HTTPS
- Enforces HTTPS redirects

**Note**: Certificates are automatically managed and renewed.

## Troubleshooting

### Site Not Updating After Push

1. Clear browser cache (Ctrl+Shift+Delete or Cmd+Shift+Delete)
2. Check GitHub Actions tab for deployment status
3. Verify `_routes.json` has correct routing rules

### Custom Domain Not Working

1. Verify domain is properly configured in Cloudflare
2. Check DNS records are correctly set
3. Wait 24-48 hours for DNS propagation
4. Try clearing browser cache

### High Latency or Slow Loading

1. Check Cloudflare Analytics for errors
2. Verify no large unoptimized images
3. Check browser DevTools Network tab
4. Enable Cloudflare auto-minification

### Build Failures

1. Check GitHub Actions logs
2. Verify `wrangler.toml` is valid
3. Ensure all HTML files are in root or documented in `_routes.json`

## Rollback Deployment

```bash
# List recent deployments
wrangler pages deployment list

# Rollback to previous deployment
wrangler pages rollback
```

## Monitoring & Alerts

### Set Up Alerts in Cloudflare

1. Go to **Notifications** → **Create Alert**
2. Select **Pages (Build Failed)**
3. Choose notification method (email, SMS, Slack)
4. Repeat for other critical alerts

### GitHub Status Checks

The repository uses GitHub Actions for automated testing. Check:
- `.github/workflows/deploy.yml` - Deployment
- `.github/workflows/validate.yml` - HTML/Link validation

## Advanced Configuration

### Redirect Rules

Edit `_routes.json`:

```json
{
  "version": 1,
  "include": [
    "/*"
  ],
  "exclude": [
    "/api/*"
  ]
}
```

### Bot Management (if needed)

1. Go to Cloudflare dashboard
2. Navigate to **Security** → **Bots**
3. Configure bot rules as needed

## Support

- **Cloudflare Docs**: https://developers.cloudflare.com/pages/
- **Wrangler CLI**: https://developers.cloudflare.com/workers/wrangler/
- **Status Page**: https://www.cloudflarestatus.com/

## Quick Reference

| Task | Command |
|------|---------|
| Deploy locally | `python3 -m http.server 3000` |
| Deploy to Cloudflare | `wrangler pages deploy .` |
| Check status | `wrangler pages list` |
| Rollback | `wrangler pages rollback` |
| Login | `wrangler login` |

---

**Happy deploying!** Your Sourceplane website will be live in minutes.
