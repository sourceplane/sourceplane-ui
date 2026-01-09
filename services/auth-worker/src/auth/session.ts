import { nanoid } from 'nanoid';
import { jwtSign } from '../utils/jwt';

export class SessionManager {
  private env: any;

  constructor(env: any) {
    this.env = env;
  }

  async validate(token: string): Promise<any> {
    try {
      // Extract session ID from token
      const parts = token.split('.');
      if (parts.length !== 3) return null;

      const payload = JSON.parse(atob(parts[1]));
      
      // Check token expiration
      if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
        return null;
      }

      // Verify session exists in KV
      const sessionData = await this.env.SESSIONS.get(`session:${payload.sessionId}`);
      if (!sessionData) {
        return null;
      }

      return payload;
    } catch (error) {
      console.error('Session validation error:', error);
      return null;
    }
  }

  async invalidate(token: string): Promise<void> {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return;

      const payload = JSON.parse(atob(parts[1]));
      await this.env.SESSIONS.delete(`session:${payload.sessionId}`);
    } catch (error) {
      console.error('Session invalidation error:', error);
    }
  }

  async switchTenant(sessionId: string, tenantId: string): Promise<any> {
    try {
      // Get current session
      const sessionData = await this.env.SESSIONS.get(`session:${sessionId}`);
      if (!sessionData) {
        return null;
      }

      const session = JSON.parse(sessionData);
      
      // Verify user has access to tenant
      const userTenant = await this.env.TENANTS.get(`user_tenant:${session.userId}:${tenantId}`);
      if (!userTenant) {
        return null;
      }

      // Update session with new tenant
      session.tenantId = tenantId;
      session.updatedAt = Date.now();

      // Generate new token
      const newToken = await jwtSign({
        sessionId,
        userId: session.userId,
        email: session.email,
        tenantId,
        provider: session.provider,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
      }, this.env.JWT_SECRET);

      // Update session
      await this.env.SESSIONS.put(`session:${sessionId}`, JSON.stringify({
        ...session,
        token: newToken,
      }), {
        expirationTtl: 7 * 24 * 60 * 60,
      });

      return {
        sessionId,
        token: newToken,
        tenantId,
      };
    } catch (error) {
      console.error('Tenant switch error:', error);
      return null;
    }
  }

  async refreshToken(token: string): Promise<string | null> {
    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;

      const payload = JSON.parse(atob(parts[1]));

      // Generate new token
      const newToken = await jwtSign({
        sessionId: payload.sessionId,
        userId: payload.userId,
        email: payload.email,
        tenantId: payload.tenantId,
        provider: payload.provider,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60,
      }, this.env.JWT_SECRET);

      // Update session
      const sessionData = await this.env.SESSIONS.get(`session:${payload.sessionId}`);
      if (sessionData) {
        const session = JSON.parse(sessionData);
        await this.env.SESSIONS.put(`session:${payload.sessionId}`, JSON.stringify({
          ...session,
          token: newToken,
          updatedAt: Date.now(),
        }), {
          expirationTtl: 7 * 24 * 60 * 60,
        });
      }

      return newToken;
    } catch (error) {
      console.error('Token refresh error:', error);
      return null;
    }
  }
}
