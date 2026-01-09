# Sourceplane OAuth & OIDC Authentication System

A production-ready OIDC OAuth authentication system built with Cloudflare Workers and React, featuring multi-tenancy support, session management, and support for Google and GitHub as identity providers.

## Architecture Overview

### Components

1. **Cloudflare Workers Auth Service** (`services/auth-worker/`)
   - OAuth 2.0 / OIDC implementation
   - Session management with KV storage
   - Tenant management and routing
   - JWT token generation and validation
   - Multi-provider support (Google, GitHub)

2. **Auth Frontend** (`apps/auth-frontend/`)
   - React-based SPA with Vite
   - Modern login UI with OAuth provider buttons
   - Dashboard with tenant switching
   - Session persistence with Zustand
   - Protected routes and session validation

3. **Auth Library** (`packages/auth-lib/`)
   - Shared TypeScript types
   - Auth manager for local storage
   - JWT utility functions
   - Can be used across multiple apps

## Quick Start

### Prerequisites

- Node.js 18+
- Wrangler CLI (`npm install -g @cloudflare/wrangler`)
- Cloudflare account with Workers enabled
- Google OAuth credentials
- GitHub OAuth credentials

### Setup Steps

#### 1. Clone and Install

```bash
cd services/auth-worker
npm install

cd ../../apps/auth-frontend
npm install
```

#### 2. Configure OAuth Providers

**Google OAuth Setup:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable Google+ API
4. Create OAuth 2.0 credentials (Web Application)
5. Add authorized JavaScript origins: `http://localhost:3000`, `https://sourceplane.ai`
6. Add authorized redirect URIs: `https://auth.sourceplane.ai/oauth/callback`

**GitHub OAuth Setup:**
1. Go to GitHub Settings → Developer Settings → OAuth Apps
2. Create New OAuth App
3. Set Application Name: "Sourceplane"
4. Set Homepage URL: `https://sourceplane.ai`
5. Set Authorization callback URL: `https://auth.sourceplane.ai/oauth/callback`

#### 3. Configure Environment

**For Workers:**
```bash
cd services/auth-worker
cp .env.example .env
# Fill in your OAuth credentials
```

**.env file:**
```env
GOOGLE_CLIENT_ID=your-id
GOOGLE_CLIENT_SECRET=your-secret
GITHUB_CLIENT_ID=your-id
GITHUB_CLIENT_SECRET=your-secret
JWT_SECRET=your-super-secret-key
```

**For Frontend:**
```bash
cd apps/auth-frontend
cp .env.example .env.local
# Point to your auth service
```

#### 4. Set Up Cloudflare Resources

```bash
cd services/auth-worker

# Create KV namespaces
wrangler kv:namespace create "SESSIONS"
wrangler kv:namespace create "TENANTS"
wrangler kv:namespace create "USERS"

# Create D1 database
wrangler d1 create sourceplane_auth

# Update wrangler.toml with the IDs from the output above
```

#### 5. Deploy

```bash
# Deploy Workers
cd services/auth-worker
wrangler deploy

# Deploy Frontend
cd apps/auth-frontend
npm run build
wrangler pages deploy dist/
```

### Local Development

**Terminal 1 - Start Auth Worker:**
```bash
cd services/auth-worker
wrangler dev
# Server runs at http://localhost:8787
```

**Terminal 2 - Start Frontend:**
```bash
cd apps/auth-frontend
npm run dev
# Frontend runs at http://localhost:3000
```

## API Endpoints

### Authentication

**POST `/oauth/authorize`**
Initiates OAuth flow.

```json
{
  "provider": "google" | "github",
  "tenant_id": "optional-tenant-id",
  "redirect_uri": "https://your-app.com/auth/callback"
}
```

**POST `/oauth/callback`**
Handles OAuth callback.

```json
{
  "code": "auth-code",
  "state": "state-value",
  "provider": "google" | "github"
}
```

Response:
```json
{
  "session_token": "jwt-token",
  "user": {
    "id": "google:user-id",
    "email": "user@example.com",
    "name": "User Name",
    "picture": "url",
    "provider": "google"
  },
  "tenant_id": "tenant-123"
}
```

### Session Management

**GET `/session/validate`**
Validates current session.

Headers: `Authorization: Bearer <token>`

**POST `/logout`**
Invalidates session.

Headers: `Authorization: Bearer <token>`

**GET `/user/me`**
Gets current user information.

Headers: `Authorization: Bearer <token>`

### Tenant Management

**GET `/tenant/:tenantId`**
Gets tenant information.

Headers: `Authorization: Bearer <token>`

**GET `/tenant/switch?tenant_id=<id>`**
Switches to a different tenant.

Headers: `Authorization: Bearer <token>`

Response:
```json
{
  "sessionId": "session-id",
  "token": "new-jwt-token",
  "tenantId": "new-tenant-id"
}
```

## Database Schema

### Users
- `id`: Unique identifier (provider:provider_id)
- `email`: User email
- `name`: User's name
- `picture`: Avatar URL
- `provider`: OAuth provider (google/github)
- `provider_id`: ID from OAuth provider
- `email_verified`: Boolean
- `created_at`: Timestamp
- `updated_at`: Timestamp

### Tenants
- `id`: Unique tenant identifier
- `name`: Tenant name
- `slug`: URL-friendly slug
- `metadata`: JSON metadata
- `status`: active/inactive/suspended
- `created_at`: Timestamp
- `updated_at`: Timestamp

### User Tenants (Multi-tenancy)
- `id`: Unique identifier
- `user_id`: Foreign key to users
- `tenant_id`: Foreign key to tenants
- `role`: owner/admin/member/guest
- `status`: active/invited/inactive
- `created_at`: Timestamp
- `updated_at`: Timestamp

### Sessions
- `id`: Session ID
- `user_id`: Foreign key to users
- `tenant_id`: Foreign key to tenants
- `provider`: OAuth provider used
- `expires_at`: Expiration timestamp
- `last_activity`: Last activity timestamp
- `created_at`: Timestamp

## Security Features

### Implemented

✅ PKCE (Proof Key for Code Exchange) for OAuth flow
✅ State parameter validation
✅ JWT tokens with expiration
✅ CORS protection
✅ HTTPS-only cookies (in production)
✅ Secure session storage in KV with TTL
✅ XSS protection with Content Security Policy
✅ CSRF tokens for state validation

### Recommendations

🔒 Use strong `JWT_SECRET` in production (32+ characters)
🔒 Enable HTTPS for all endpoints
🔒 Implement rate limiting on auth endpoints
🔒 Use environment-specific secrets
🔒 Regularly rotate secrets
🔒 Monitor failed authentication attempts
🔒 Implement account lockout mechanisms

## Multi-Tenancy

The system supports multi-tenancy with role-based access control (RBAC).

### User Roles
- `owner`: Full access, can manage tenant
- `admin`: Administrative access
- `member`: Regular member access
- `guest`: Limited read-only access

### Tenant Isolation

Users can belong to multiple tenants. Each session includes:
- User ID
- Current Tenant ID
- User's role in that tenant

To switch tenants:
```javascript
const result = await fetch('/tenant/switch?tenant_id=tenant-123', {
  headers: { 'Authorization': 'Bearer ' + token }
});
```

## Frontend Integration

### Using AuthStore

```typescript
import { useAuthStore } from './store/auth';

function MyComponent() {
  const { user, token, tenants, currentTenant, login, logout, switchTenant } = useAuthStore();

  // Login with OAuth
  const handleLogin = async (provider) => {
    await login(provider, { code, state });
  };

  // Switch tenant
  const handleTenantSwitch = async (tenantId) => {
    await switchTenant(tenantId);
  };

  return (
    // Use user, token, tenants, currentTenant in your UI
  );
}
```

### Protected Routes

Wrap routes with `ProtectedRoute`:

```typescript
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  }
/>
```

## Deployment

### Cloudflare Pages + Workers

1. **Push to GitHub**
   ```bash
   git push origin main
   ```

2. **Set up Cloudflare Pages**
   - Connect GitHub repository
   - Build command: `npm run build`
   - Build output directory: `dist/`

3. **Set environment variables**
   - Go to Pages → Settings → Environment
   - Add all variables from `.env`

4. **Deploy Workers**
   ```bash
   cd services/auth-worker
   wrangler deploy --env production
   ```

## Environment Variables

### Workers

```
GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET
GOOGLE_REDIRECT_URI
GITHUB_CLIENT_ID
GITHUB_CLIENT_SECRET
GITHUB_REDIRECT_URI
JWT_SECRET
DATABASE_URL
SESSION_TIMEOUT
REFRESH_TOKEN_EXPIRATION
```

### Frontend

```
VITE_AUTH_API
VITE_APP_URL
VITE_ENABLE_GOOGLE_AUTH
VITE_ENABLE_GITHUB_AUTH
VITE_ENABLE_EMAIL_AUTH
```

## Troubleshooting

### OAuth Redirect Issues
- Verify redirect URIs match exactly in OAuth provider settings
- Check CORS is properly configured
- Ensure `redirect_uri` parameter is correct

### Session Not Persisting
- Check localStorage is enabled
- Verify session token is being stored
- Check token expiration

### CORS Errors
- Add your domain to `ALLOWED_ORIGINS` in env
- Verify preflight requests are handled
- Check response headers

### KV Namespace Issues
- Verify KV namespaces are created
- Update `wrangler.toml` with correct IDs
- Check bindings are named correctly

## Performance Optimization

- JWT tokens are validated without DB calls
- KV storage for fast session lookups
- Minimal database queries
- Edge computing with Cloudflare Workers
- Client-side session caching

## Monitoring

Log important events:
- Failed login attempts
- Successful authentications
- Session invalidations
- Tenant switches
- Permission denials

## Contributing

1. Create a feature branch
2. Make changes
3. Test thoroughly
4. Submit PR for review

## License

MIT

## Support

For issues and questions:
- Check troubleshooting section
- Review API documentation
- Open an issue on GitHub
