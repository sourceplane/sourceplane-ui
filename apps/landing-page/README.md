# Sourceplane Landing Page

Modern, responsive landing page for Sourceplane - the Git-native platform control plane for cloud-native platforms.

## Features

- **Modern SaaS UI Design** - Built with Tailwind CSS and responsive utilities
- **Accessible** - WCAG compliant with semantic HTML
- **Performance Optimized** - Lightweight static HTML with CDN-hosted Tailwind
- **SEO Ready** - Proper meta tags and open graph configuration

## Development

```bash
# Start local dev server on port 3001
npm run dev

# Build for production (copies to dist)
npm run build

# Preview production build
npm run preview
```

## Deployment

The landing page is deployed to Cloudflare Pages and served at the root domain (`sourceplane.ai`).

## Structure

- `index.html` - Main landing page with all content and styling
- `dist/` - Production build output

## Sections

- **Navigation** - Fixed header with smooth scroll navigation
- **Hero** - Main call-to-action with GitHub and console login links
- **Concept** - Core platform concept explanation
- **How It Works** - Three-step workflow visualization
- **Why Sourceplane** - Key differentiators and use cases
- **Features** - Planned feature roadmap
- **CTA** - Secondary call-to-action section
- **Footer** - Links and additional resources
