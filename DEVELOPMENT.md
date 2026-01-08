# Development Guide

Quick start and development instructions for the Sourceplane website.

## Project Structure

```
sourceplane-ui/
├── index.html              # Main website (single-page static)
├── package.json            # Project metadata
├── wrangler.toml           # Cloudflare Pages config
├── _routes.json            # Routing rules
├── _headers                # HTTP headers config
├── README.md               # Project overview
├── DEPLOYMENT.md           # Deployment instructions
├── DEVELOPMENT.md          # This file
├── .gitignore              # Git ignore rules
├── .github/
│   └── workflows/
│       ├── deploy.yml      # CD to Cloudflare Pages
│       └── validate.yml    # HTML/link validation
└── .git/                   # Git repository
```

## Local Development Setup

### Prerequisites

- Node.js 16+ (for local development tools)
- Git
- Terminal/Command line
- Web browser

### Install Dependencies (Optional)

For production, no dependencies are needed. For development tools:

```bash
# Install npm dependencies (optional)
npm install
```

### Start Local Server

#### Option 1: Python (Recommended)

```bash
# Python 3
python3 -m http.server 3000

# Python 2
python -m SimpleHTTPServer 3000
```

#### Option 2: Node.js with http-server

```bash
# Install globally (one-time)
npm install -g http-server

# Run server
http-server -p 3000
```

#### Option 3: Node.js with Express (Docker)

```bash
docker run -p 3000:3000 -v $(pwd):/app node:18 \
  bash -c "cd /app && npx http-server -p 3000"
```

### Access the Site

Open your browser and visit: **http://localhost:3000**

## Making Changes

### Edit Content

All content is in `index.html`. Edit sections directly:

```html
<!-- Hero section -->
<section class="relative pt-32 pb-20 ...">
    <!-- Modify hero content here -->
</section>

<!-- Concept section -->
<section id="concept" class="py-20 ...">
    <!-- Modify concept cards here -->
</section>
```

### Edit Styling

Styles use Tailwind CSS utility classes. Modify directly in HTML:

```html
<!-- Example: Change background color -->
<div class="bg-slate-950">  <!-- Edit this -->
    Content
</div>

<!-- Example: Change text color -->
<p class="text-slate-300">  <!-- Edit this -->
    Text
</p>
```

Common Tailwind classes used:

| Purpose | Classes |
|---------|---------|
| Background | `bg-slate-950`, `bg-slate-900`, `bg-slate-800` |
| Text | `text-slate-100`, `text-slate-300`, `text-slate-400` |
| Gradients | `from-emerald-400`, `to-blue-500`, `via-transparent` |
| Spacing | `p-6`, `mb-4`, `gap-4` |
| Display | `block`, `flex`, `grid`, `md:flex-row` |
| Hover | `hover:text-white`, `hover:border-slate-400` |

### Add New Sections

Template for a new section:

```html
<section id="new-section" class="py-20 px-4 sm:px-6 lg:px-8">
    <div class="max-w-6xl mx-auto">
        <div class="text-center mb-16">
            <h2 class="text-4xl md:text-5xl font-bold mb-4">Section Title</h2>
            <p class="text-lg text-slate-300 max-w-2xl mx-auto">
                Subtitle or description
            </p>
        </div>
        
        <!-- Your content here -->
    </div>
</section>
```

### Update Navigation Links

Edit the navigation menu in the fixed navbar:

```html
<div class="hidden md:flex items-center gap-8">
    <a href="#concept" class="text-slate-300 hover:text-white">Concept</a>
    <a href="#how-it-works" class="text-slate-300 hover:text-white">How It Works</a>
    <!-- Add more links -->
</div>
```

## Testing Locally

### Browser DevTools

```
F12 or Cmd+Option+I to open DevTools
```

Check:
- **Console**: For JavaScript errors
- **Network**: For resource loading times
- **Lighthouse**: For performance score
- **Responsive Design**: Test mobile/tablet/desktop

### Lighthouse Score

1. Open DevTools (F12)
2. Go to **Lighthouse** tab
3. Click **Analyze page load**
4. Check scores (aim for 95+ in all categories)

### Mobile Testing

1. Open DevTools (F12)
2. Click **Toggle device toolbar** (Ctrl+Shift+M)
3. Select mobile device
4. Test navigation and scrolling

### Cross-Browser Testing

Test in multiple browsers:
- Chrome/Chromium
- Firefox
- Safari
- Edge

## Customization Checklist

- [ ] Update hero title and subtitle
- [ ] Update company name and links
- [ ] Change color scheme (Tailwind colors)
- [ ] Update navigation links
- [ ] Update footer links and contact info
- [ ] Add custom favicon
- [ ] Update meta tags and OG images
- [ ] Change section content
- [ ] Review all external links
- [ ] Test on mobile devices

## Performance Optimization

### Current Optimizations

- ✅ Tailwind CSS via CDN (no build step)
- ✅ Minimal JavaScript (~2KB)
- ✅ Semantic HTML
- ✅ CSS classes optimization
- ✅ Responsive images loading

### Further Optimizations (if needed)

1. **Image Optimization**
   - Use WebP format
   - Lazy load images
   - Compress images (ImageOptim, TinyPNG)

2. **CSS Optimization**
   - If not using Tailwind CDN, use PurgeCSS
   - Minify CSS in production

3. **JavaScript**
   - Consider minification
   - Use service workers for caching

## Debugging

### Common Issues

**Issue**: Styling not updating
- **Solution**: Hard refresh browser (Ctrl+Shift+R or Cmd+Shift+R)
- **Solution**: Clear browser cache

**Issue**: Links not working
- **Solution**: Check `<a href>` attributes
- **Solution**: Verify section IDs match

**Issue**: Responsive design broken
- **Solution**: Check media queries (md:, lg:, sm:)
- **Solution**: Use DevTools device emulation

### Console Errors

1. Open DevTools Console (F12)
2. Look for red error messages
3. Check line numbers in messages
4. Fix the issue in `index.html`

## Git Workflow

### Basic Commands

```bash
# Clone repository
git clone <url>

# Create feature branch
git checkout -b feature/my-change

# Stage changes
git add index.html

# Commit changes
git commit -m "Update hero section"

# Push to remote
git push origin feature/my-change

# Create Pull Request on GitHub
```

### Branching Strategy

- `main`: Production-ready code
- `develop`: Development branch
- `feature/*`: Feature branches
- `fix/*`: Bug fix branches

Example:
```bash
git checkout -b feature/new-section
# ... make changes ...
git push origin feature/new-section
# Create PR on GitHub
```

## Deployment from Local

### Manual Deployment

```bash
# Install Wrangler (one-time)
npm install -g wrangler

# Login to Cloudflare
wrangler login

# Deploy
wrangler pages deploy .
```

### Automated Deployment

Push to `main` branch - GitHub Actions will automatically deploy:

```bash
git push origin main
```

## Development Tools

### Recommended VS Code Extensions

- **Tailwind CSS IntelliSense** (bradlc.vscode-tailwindcss)
- **HTML CSS Support** (ecmel.vscode-html-css)
- **Live Server** (ritwickdey.liveserver)
- **Git Graph** (mhutchie.git-graph)

### IDE Tips

```
# VS Code: Format document
Shift+Alt+F (Windows) or Shift+Option+F (Mac)

# VS Code: Search and replace
Ctrl+H (Windows) or Cmd+Option+F (Mac)

# VS Code: Open integrated terminal
Ctrl+` (Windows) or Cmd+` (Mac)
```

## Performance Monitoring

### Local Performance

```bash
# Using Lighthouse CLI
npm install -g @lhci/cli@latest
lhci autorun
```

### Production Monitoring

Use Cloudflare Analytics:
1. Cloudflare Dashboard → Pages → Your Project
2. Click **Analytics**
3. View metrics:
   - Requests
   - Response codes
   - Response time
   - Traffic by country

## Updates & Maintenance

### Keeping Dependencies Fresh

```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Update Tailwind CSS (if using build process)
npm install -D tailwindcss@latest
```

### Regular Maintenance

- [ ] Check broken links monthly
- [ ] Update content regularly
- [ ] Review Lighthouse scores
- [ ] Monitor Cloudflare analytics
- [ ] Update GitHub Actions workflows annually

## Troubleshooting

### Can't connect to local server

```bash
# Check if port 3000 is in use
lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill process on port 3000
kill -9 <PID>  # macOS/Linux
taskkill /PID <PID> /F  # Windows

# Use different port
python3 -m http.server 3001
```

### Git push rejected

```bash
# Pull latest changes first
git pull origin main

# Force push (use with caution)
git push -f origin feature/my-change
```

### Wrangler deployment fails

```bash
# Re-authenticate
wrangler login

# Check authentication
wrangler whoami

# Verify wrangler.toml
cat wrangler.toml
```

## Resources

- **Tailwind CSS**: https://tailwindcss.com/docs
- **HTML5**: https://html.spec.whatwg.org/
- **Cloudflare Pages**: https://developers.cloudflare.com/pages/
- **Git Guide**: https://git-scm.com/doc
- **Lighthouse**: https://developers.google.com/web/tools/lighthouse

## Support

For issues or questions:
- 📧 Email: `hello@sourceplane.ai`
- 🐙 GitHub Issues: `github.com/sourceplane/sourceplane-ui/issues`
- 💬 Discord: `discord.gg/sourceplane`

---

Happy developing! 🚀
