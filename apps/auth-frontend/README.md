# Sourceplane Auth Frontend

Modern React-based authentication frontend with OAuth 2.0 / OIDC support, featuring multi-tenancy and session management.

## Features

✨ **OAuth 2.0 / OIDC Support**
- Google authentication
- GitHub authentication
- PKCE flow support

🏢 **Multi-Tenancy**
- Switch between tenants
- Tenant-specific sessions
- Role-based access control

🔐 **Security**
- Session persistence
- Token validation
- Protected routes
- Automatic logout on expiration

🎨 **UI/UX**
- Modern, responsive design
- Dark mode by default
- Loading states
- Error handling
- Toast notifications

## Development

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
npm install
```

### Environment Setup

```bash
cp .env.example .env.local
```

Update `.env.local` with your values:
```env
VITE_AUTH_API=http://localhost:8787
VITE_APP_URL=http://localhost:3000
```

### Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Building for Production

```bash
npm run build
```

Output will be in `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Project Structure

```
src/
├── pages/           # Route pages
│   ├── Login.tsx    # Login page with OAuth buttons
│   ├── Callback.tsx # OAuth callback handler
│   └── Dashboard.tsx # Main dashboard
├── components/      # React components
│   ├── ProtectedRoute.tsx
│   └── icons.tsx
├── store/           # Zustand state management
│   └── auth.ts      # Auth store
├── services/        # API services
│   └── auth.ts      # Auth API client
├── utils/           # Utility functions
│   └── http.ts      # HTTP client
├── App.tsx          # Main app component
└── main.tsx         # Entry point
```

## Key Components

### AuthStore (Zustand)

Global state management for authentication:

```typescript
const { user, token, tenants, currentTenant, login, logout, switchTenant } = useAuthStore();
```

### ProtectedRoute

Protects routes from unauthenticated access:

```typescript
<ProtectedRoute>
  <Dashboard />
</ProtectedRoute>
```

### Login Flow

1. User clicks "Sign in with Google/GitHub"
2. Frontend initiates authorization
3. User is redirected to provider
4. Provider redirects back to `/auth/callback`
5. Frontend exchanges code for token
6. Session is stored and user is redirected to dashboard

## API Integration

All API calls go through the `AuthService` class which:
- Manages auth endpoints
- Handles token inclusion
- Processes responses
- Manages errors

### Available Endpoints

- `POST /oauth/authorize` - Start OAuth flow
- `POST /oauth/callback` - Handle callback
- `GET /session/validate` - Validate session
- `POST /logout` - Logout user
- `GET /user/me` - Get current user
- `GET /tenants` - Get user's tenants
- `GET /tenant/switch` - Switch tenant

## Styling

- **Framework**: Tailwind CSS
- **Approach**: Utility-first CSS
- **Dark Mode**: Enabled by default

CSS files in `src/pages/*.css` for page-specific styles.

## State Management

Using Zustand for:
- User state
- Session token
- Current tenant
- Loading states
- Error messages

State persists to localStorage with the `persist` middleware.

## TypeScript

All code is type-safe with TypeScript. Key types are:

- `User`: Authenticated user info
- `Session`: Session data with token
- `Tenant`: Tenant information
- `UserTenant`: User-tenant relationship

## Error Handling

- Comprehensive error messages
- User-friendly error display
- Automatic logout on token expiration
- Network error handling

## Performance

- Code splitting with React Router
- Lazy loading of components
- Optimized bundle size
- Efficient state updates with Zustand

## Testing

```bash
# Run tests
npm run test

# Test coverage
npm run test:coverage
```

## Deployment

### Cloudflare Pages

```bash
npm run build
wrangler pages deploy dist/
```

### Vercel

```bash
vercel deploy
```

### Docker

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "run", "preview"]
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Cannot find Auth API
- Ensure `VITE_AUTH_API` is set correctly
- Check Workers service is running
- Verify CORS is properly configured

### Session not persisting
- Check localStorage is enabled
- Verify auth store is initialized
- Check token is valid

### OAuth redirect not working
- Verify redirect URI matches OAuth provider settings
- Check browser console for errors
- Ensure popup blocker is disabled

## Performance Tips

1. **Code Splitting**: Lazy load route components
2. **Image Optimization**: Use next-gen formats
3. **Bundling**: Tree-shake unused code
4. **Caching**: Leverage browser and CDN caching

## Resources

- [Vite Documentation](https://vitejs.dev/)
- [React Documentation](https://react.dev/)
- [React Router](https://reactrouter.com/)
- [Zustand](https://github.com/pmndrs/zustand)
- [Tailwind CSS](https://tailwindcss.com/)

## License

MIT
