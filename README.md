# Sourceplane UI

Modern static landing page for Sourceplane Platform - A Git-native platform control plane for cloud-native teams.

## 🚀 Features

- **Dark-mode first design** - Clean, modern, developer-focused aesthetic
- **Fully responsive** - Optimized for mobile, tablet, and desktop
- **Static site** - Pure HTML + Tailwind CSS with minimal JavaScript
- **No backend required** - Deploy anywhere (GitHub Pages, Netlify, Vercel, etc.)
- **Enterprise-grade UI** - Professional design suitable for B2B SaaS
- **Fast loading** - Minimal dependencies, optimized performance

## 📋 Structure

```
sourceplane-ui/
├── index.html          # Main landing page
└── README.md          # This file
```

## 🎨 Design

The landing page includes:

- **Hero section** with compelling value proposition
- **Features section** showcasing platform capabilities (6 key features)
- **How It Works** section with 3-step workflow explanation
- **Benefits section** with testimonials and statistics
- **Call-to-action** section for user engagement
- **Footer** with navigation and social links

### Color Scheme

- Primary: Blue tones (#0ea5e9 to #0c4a6e)
- Background: Dark slate (#020617, #0f172a, #1e293b)
- Accents: Cyan/blue gradient for visual interest

## 🛠️ Development

### Important Note

This landing page uses Tailwind CSS via CDN (`https://cdn.tailwindcss.com`). The page is fully functional and will display correctly when:
- Deployed to any web hosting service (GitHub Pages, Netlify, Vercel, etc.)
- Opened in a browser with internet access
- Served through a local web server with internet connectivity

If you're testing in an environment with restricted internet access, the styles may not load, but the HTML structure and content are complete and semantic.

### Local Development

Simply open `index.html` in your web browser:

```bash
# macOS
open index.html

# Linux
xdg-open index.html

# Windows
start index.html
```

Or use a local development server:

```bash
# Using Python 3
python -m http.server 8000

# Using Node.js http-server
npx http-server

# Then visit http://localhost:8000
```

### Customization

The landing page uses Tailwind CSS via CDN. You can customize:

1. **Colors**: Edit the `tailwind.config` section in `<head>`
2. **Content**: Update text directly in the HTML
3. **Sections**: Add/remove sections as needed
4. **Links**: Update all placeholder links (currently point to sourceplane.ai)

## 🚢 Deployment

### GitHub Pages

1. Go to repository Settings → Pages
2. Select branch (e.g., `main`) and root directory
3. Save and wait for deployment
4. Your site will be live at `https://sourceplane.github.io/sourceplane-ui/`

### Netlify

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Deploy
netlify deploy --prod
```

### Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### Traditional Hosting

Upload `index.html` to any web server. That's it!

## 📱 Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers (iOS Safari, Chrome Mobile)

## 🔧 Technologies

- **HTML5** - Semantic markup
- **Tailwind CSS** - Utility-first CSS framework (via CDN)
- **Vanilla JavaScript** - Minimal interactivity (mobile menu, smooth scroll)
- **No build process** - Static files only

## 📄 License

MIT License - Feel free to use this template for your projects.

## 🤝 Contributing

Contributions are welcome! Feel free to:

- Report bugs
- Suggest features
- Submit pull requests
- Improve documentation

## 📧 Contact

Visit [sourceplane.ai](https://sourceplane.ai) for more information about Sourceplane Platform.

---

Built with ❤️ for platform engineering teams.
