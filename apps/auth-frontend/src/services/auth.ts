export class AuthService {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async authorize(provider: 'google' | 'github', tenantId?: string) {
    const response = await fetch(`${this.baseUrl}/oauth/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        tenant_id: tenantId,
        redirect_uri: `${window.location.origin}/auth/callback`,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to authorize');
    }

    return response.json();
  }

  async callback(provider: 'google' | 'github', params: any) {
    const response = await fetch(`${this.baseUrl}/oauth/callback`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        provider,
        code: params.code,
        state: params.state,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Authentication failed');
    }

    return response.json();
  }

  async validateSession(token: string): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/session/validate`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      return response.ok;
    } catch (error) {
      return false;
    }
  }

  async logout(token: string): Promise<void> {
    await fetch(`${this.baseUrl}/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });
  }

  async getCurrentUser(token: string) {
    const response = await fetch(`${this.baseUrl}/user/me`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user');
    }

    return response.json();
  }

  async getUserTenants(token: string) {
    const response = await fetch(`${this.baseUrl}/tenants`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error('Failed to fetch tenants');
    }

    return response.json();
  }

  async switchTenant(token: string, tenantId: string) {
    const response = await fetch(`${this.baseUrl}/tenant/switch?tenant_id=${tenantId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error('Failed to switch tenant');
    }

    return response.json();
  }

  async refreshToken(token: string): Promise<string> {
    const response = await fetch(`${this.baseUrl}/token/refresh`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
    });

    if (!response.ok) {
      throw new Error('Failed to refresh token');
    }

    const data = await response.json();
    return data.token;
  }
}
