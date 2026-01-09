import { AuthHandler } from './auth/handler';
import { SessionManager } from './auth/session';
import { TenantManager } from './auth/tenant';
import { corsMiddleware, errorHandler, addCorsHeaders } from './middleware';

// Initialize services
const initServices = (env: any) => ({
  auth: new AuthHandler(env),
  session: new SessionManager(env),
  tenant: new TenantManager(env),
});

async function handleRequest(request: Request, env: any): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method;

  // Health check
  if (path === '/health' && method === 'GET') {
    return new Response(JSON.stringify({ status: 'ok' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // OAuth providers list
  if (path === '/oauth/providers' && method === 'GET') {
    const providers = [
      {
        id: 'google',
        name: 'Google',
        icon: 'google',
        authUrl: env.GOOGLE_AUTH_URL || 'https://accounts.google.com/o/oauth2/v2/auth',
      },
      {
        id: 'github',
        name: 'GitHub',
        icon: 'github',
        authUrl: env.GITHUB_AUTH_URL || 'https://github.com/login/oauth/authorize',
      },
    ];
    return new Response(JSON.stringify(providers), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // OAuth authorize
  if (path === '/oauth/authorize' && method === 'POST') {
    const { auth } = initServices(env);
    // Pass request so handler can get the origin domain
    return auth.handleAuthorizeRequest(request, env);
  }

  // OAuth callback - handle both GET (from OAuth providers) and POST (from frontend)
  if (path === '/oauth/callback' && (method === 'GET' || method === 'POST')) {
    const { auth } = initServices(env);
    return auth.handleCallback(request, env);
  }

  // Login endpoint
  if (path === '/login' && method === 'POST') {
    const { auth } = initServices(env);
    return auth.handleLogin(request, env);
  }

  // Logout endpoint
  if (path === '/logout' && method === 'POST') {
    const { session } = initServices(env);
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (token) {
      await session.invalidate(token);
    }
    return new Response(JSON.stringify({ message: 'Logged out successfully' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Session validation
  if (path === '/session/validate' && method === 'GET') {
    const { session } = initServices(env);
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return new Response(JSON.stringify({ error: 'No token provided' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const sessionData = await session.validate(token);
    if (!sessionData) {
      return new Response(JSON.stringify({ error: 'Invalid or expired session' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(sessionData), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Get current user
  if (path === '/user/me' && method === 'GET') {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { session } = initServices(env);
    const sessionData = await session.validate(token);
    if (!sessionData) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(sessionData), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Tenant switch
  if (path === '/tenant/switch' && method === 'GET') {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const tenantId = url.searchParams.get('tenant_id');
    if (!tenantId) {
      return new Response(JSON.stringify({ error: 'tenant_id required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const { tenant, session } = initServices(env);
    const sessionData = await session.validate(token);
    
    if (!sessionData) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const userTenant = await tenant.getUserTenant(sessionData.userId, tenantId);
    if (!userTenant) {
      return new Response(JSON.stringify({ error: 'Tenant access denied' }), {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const newSession = await session.switchTenant(sessionData.sessionId, tenantId);
    return new Response(JSON.stringify(newSession), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // Tenant info
  if (path.match(/^\/tenant\/[^/]+$/) && method === 'GET') {
    const token = request.headers.get('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const tenantId = path.split('/')[2];
    const { tenant, session } = initServices(env);
    const sessionData = await session.validate(token);
    
    if (!sessionData) {
      return new Response(JSON.stringify({ error: 'Invalid session' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const tenantData = await tenant.getTenant(tenantId);
    if (!tenantData) {
      return new Response(JSON.stringify({ error: 'Tenant not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify(tenantData), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  // 404 Not Found
  return new Response(JSON.stringify({ error: 'Not Found' }), {
    status: 404,
    headers: { 'Content-Type': 'application/json' },
  });
}

export default {
  fetch: async (request: Request, env: any, ctx: any) => {
    try {
      // Apply CORS middleware for preflight
      const corsResponse = corsMiddleware(request);
      if (corsResponse) {
        return corsResponse;
      }

      // Handle the request
      const response = await handleRequest(request, env);
      
      // Add CORS headers to response
      return addCorsHeaders(response, request);
    } catch (error) {
      const errorResponse = errorHandler(error);
      return addCorsHeaders(errorResponse, request);
    }
  },
};
