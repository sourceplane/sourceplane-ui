import { nanoid } from 'nanoid';
import { jwtSign, jwtVerify } from '../utils/jwt';

interface AuthRequest {
  provider: 'google' | 'github';
  tenant_id?: string;
  redirect_uri?: string;
  state?: string;
}

interface TokenResponse {
  access_token: string;
  id_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
}

export class AuthHandler {
  private env: any;

  constructor(env: any) {
    this.env = env;
  }

  async handleAuthorizeRequest(request: Request, env: any) {
    const body = await request.json() as AuthRequest;
    const { provider, tenant_id, redirect_uri } = body;

    if (!provider || !['google', 'github'].includes(provider)) {
      return new Response(JSON.stringify({ error: 'Invalid provider' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Generate state and PKCE code
    const state = nanoid(32);
    const codeVerifier = nanoid(64);
    const codeChallenge = await this.generateCodeChallenge(codeVerifier);

    console.log(`Authorize request: provider=${provider}, state=${state}`);

    // Store state and code verifier in KV
    await this.storeAuthState(state, {
      provider,
      codeVerifier,
      tenantId: tenant_id,
      redirectUri: redirect_uri,
      createdAt: Date.now(),
    });

    // Generate authorization URL - pass request to get origin
    const authUrl = this.buildAuthorizationUrl(provider, state, codeChallenge, request);

    return new Response(JSON.stringify({ auth_url: authUrl, state }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async handleCallback(request: Request, env: any) {
    let code: string | null = null;
    let state: string | null = null;
    let provider: string | null = null;

    // Handle both GET (OAuth redirect from Google/GitHub) and POST (frontend callback)
    if (request.method === 'GET') {
      const url = new URL(request.url);
      code = url.searchParams.get('code');
      state = url.searchParams.get('state');
      // Provider isn't in GET from OAuth - we'll determine it from stored state
    } else {
      const body = await request.json() as {
        code: string;
        state: string;
        provider: string;
      };
      code = body.code;
      state = body.state;
      provider = body.provider;
    }

    if (!code || !state) {
      return new Response(JSON.stringify({ error: 'Missing required parameters' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    try {
      // Retrieve stored auth state
      const authState = await this.getAuthState(state);
      if (!authState) {
        return new Response(JSON.stringify({ error: 'Invalid or expired state' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Use provider from auth state if not provided in request (GET request case)
      const resolvedProvider = provider || authState.provider;
      if (!resolvedProvider) {
        return new Response(JSON.stringify({ error: 'Provider not found' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Exchange code for tokens
      const tokens = await this.exchangeCodeForTokens(resolvedProvider, code, authState.codeVerifier);
      if (!tokens) {
        return new Response(JSON.stringify({ error: 'Failed to exchange code for tokens' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Decode ID token to get user info
      const userInfo = await this.decodeIdToken(tokens.id_token, resolvedProvider);
      if (!userInfo) {
        return new Response(JSON.stringify({ error: 'Failed to decode user information' }), {
          status: 400,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      // Create or update user
      const user = await this.createOrUpdateUser(userInfo, resolvedProvider, authState.tenantId);

      // Check JWT_SECRET is set
      if (!this.env.JWT_SECRET) {
        throw new Error('JWT_SECRET not configured');
      }

      // Create session
      const session = await this.createSession(user, authState.tenantId, resolvedProvider);

      // Clean up auth state
      await this.deleteAuthState(state);

      // For GET requests (OAuth provider redirect), redirect to console with token
      if (request.method === 'GET') {
        const appUrl = 'https://console.sourceplane.ai';
        const redirectUrl = new URL(`${appUrl}/auth/callback`);
        redirectUrl.searchParams.set('code', code);
        redirectUrl.searchParams.set('state', state);
        redirectUrl.searchParams.set('provider', resolvedProvider);
        redirectUrl.searchParams.set('session_token', session.token);
        
        return new Response(null, {
          status: 302,
          headers: { 'Location': redirectUrl.toString() },
        });
      }

      // For POST requests, return JSON response
      return new Response(JSON.stringify({
        session_token: session.token,
        user,
        tenant_id: session.tenantId,
      }), {
        headers: { 'Content-Type': 'application/json' },
      });
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      console.error('OAuth callback error:', {
        message: errorMsg,
        code: error instanceof Error && 'code' in error ? (error as any).code : undefined,
        stack: error instanceof Error ? error.stack : undefined,
      });
      return new Response(JSON.stringify({ 
        error: 'OAuth callback failed',
        details: errorMsg 
      }), {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  async handleLogin(request: Request, env: any) {
    const body = await request.json() as {
      email: string;
      password?: string;
    };

    // This is a placeholder for direct login (without OAuth)
    // In production, implement secure password verification with bcrypt
    return new Response(JSON.stringify({ error: 'Direct login not implemented' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  private buildAuthorizationUrl(provider: string, state: string, codeChallenge: string, request: Request): string {
    const baseUrls: Record<string, string> = {
      google: 'https://accounts.google.com/o/oauth2/v2/auth',
      github: 'https://github.com/login/oauth/authorize',
    };

    // Get the origin from the request URL
    const requestUrl = new URL(request.url);
    let apiUrl = `${requestUrl.protocol}//${requestUrl.host}`;
    
    // If running on workers_dev, use production domain
    if (apiUrl.includes('workers.dev')) {
      apiUrl = 'https://auth.sourceplane.ai';
    }
    
    const redirectUri = `${apiUrl}/oauth/callback`;

    const params = new URLSearchParams({
      client_id: provider === 'google' ? this.env.GOOGLE_CLIENT_ID : this.env.GITHUB_CLIENT_ID,
      redirect_uri: redirectUri,
      response_type: 'code',
      scope: provider === 'google'
        ? 'openid profile email'
        : 'user:email read:user',
      state,
      code_challenge: codeChallenge,
      code_challenge_method: 'S256',
    });

    if (provider === 'google') {
      params.set('access_type', 'offline');
      params.set('prompt', 'consent');
    }

    return `${baseUrls[provider]}?${params.toString()}`;
  }

  private async exchangeCodeForTokens(provider: string, code: string, codeVerifier: string): Promise<TokenResponse | null> {
    const tokenUrls: Record<string, string> = {
      google: 'https://oauth2.googleapis.com/token',
      github: 'https://github.com/login/oauth/access_token',
    };

    const clientId = provider === 'google' ? this.env.GOOGLE_CLIENT_ID : this.env.GITHUB_CLIENT_ID;
    const clientSecret = provider === 'google' ? this.env.GOOGLE_CLIENT_SECRET : this.env.GITHUB_CLIENT_SECRET;
    // Use production domain if available, otherwise fallback
    const apiUrl = this.env.API_URL || 'https://auth.sourceplane.ai';
    const redirectUri = `${apiUrl}/oauth/callback`;

    const body = {
      code,
      client_id: clientId,
      client_secret: clientSecret,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
      code_verifier: codeVerifier,
    };

    try {
      const response = await fetch(tokenUrls[provider], {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'Accept': 'application/json',
        },
        body: new URLSearchParams(body).toString(),
      });

      if (!response.ok) {
        console.error('Token exchange failed:', response.statusText);
        return null;
      }

      return await response.json() as TokenResponse;
    } catch (error) {
      console.error('Token exchange error:', error);
      return null;
    }
  }

  private async decodeIdToken(idToken: string, provider: string): Promise<any> {
    try {
      // For production, verify JWT signature with provider's public key
      const parts = idToken.split('.');
      if (parts.length !== 3) return null;

      const payload = JSON.parse(atob(parts[1]));
      return payload;
    } catch (error) {
      console.error('Failed to decode ID token:', error);
      return null;
    }
  }

  private async createOrUpdateUser(userInfo: any, provider: string, tenantId?: string): Promise<any> {
    const userId = `${provider}:${userInfo.sub}`;
    const user = {
      id: userId,
      provider,
      email: userInfo.email,
      name: userInfo.name,
      picture: userInfo.picture,
      providerId: userInfo.sub,
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    // Store in KV
    await this.env.USERS.put(`user:${userId}`, JSON.stringify(user));

    return user;
  }

  private async createSession(user: any, tenantId: string | undefined, provider: string): Promise<any> {
    const sessionId = nanoid(32);
    const token = await jwtSign({
      sessionId,
      userId: user.id,
      email: user.email,
      tenantId: tenantId || 'default',
      provider,
      iat: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    }, this.env.JWT_SECRET);

    const session = {
      sessionId,
      userId: user.id,
      tenantId: tenantId || 'default',
      token,
      provider,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000,
      createdAt: Date.now(),
    };

    await this.env.SESSIONS.put(`session:${sessionId}`, JSON.stringify(session), {
      expirationTtl: 7 * 24 * 60 * 60,
    });

    return session;
  }

  private async storeAuthState(state: string, data: any): Promise<void> {
    try {
      if (!this.env.SESSIONS) {
        throw new Error('SESSIONS KV namespace not bound');
      }
      await this.env.SESSIONS.put(`auth_state:${state}`, JSON.stringify(data), {
        expirationTtl: 10 * 60, // 10 minutes
      });
      console.log(`Stored auth state for state: ${state}`);
    } catch (error) {
      console.error('Failed to store auth state:', error);
      throw error;
    }
  }

  private async getAuthState(state: string): Promise<any> {
    try {
      if (!this.env.SESSIONS) {
        throw new Error('SESSIONS KV namespace not bound');
      }
      const data = await this.env.SESSIONS.get(`auth_state:${state}`);
      console.log(`Retrieved auth state for state: ${state}, found: ${data ? 'yes' : 'no'}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Failed to get auth state:', error);
      throw error;
    }
  }

  private async deleteAuthState(state: string): Promise<void> {
    await this.env.SESSIONS.delete(`auth_state:${state}`);
  }

  private async generateCodeChallenge(verifier: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(verifier);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashString = String.fromCharCode.apply(null, hashArray as any);
    return btoa(hashString).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
  }
}
