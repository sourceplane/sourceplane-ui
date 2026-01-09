import { nanoid } from 'nanoid';

export class TenantManager {
  private env: any;

  constructor(env: any) {
    this.env = env;
  }

  async createTenant(name: string, metadata?: Record<string, any>): Promise<any> {
    try {
      const tenantId = nanoid(16);
      const tenant = {
        id: tenantId,
        name,
        metadata: metadata || {},
        createdAt: Date.now(),
        updatedAt: Date.now(),
        status: 'active',
      };

      await this.env.TENANTS.put(`tenant:${tenantId}`, JSON.stringify(tenant));
      return tenant;
    } catch (error) {
      console.error('Tenant creation error:', error);
      return null;
    }
  }

  async getTenant(tenantId: string): Promise<any> {
    try {
      const data = await this.env.TENANTS.get(`tenant:${tenantId}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Get tenant error:', error);
      return null;
    }
  }

  async updateTenant(tenantId: string, updates: Record<string, any>): Promise<any> {
    try {
      const tenant = await this.getTenant(tenantId);
      if (!tenant) return null;

      const updated = {
        ...tenant,
        ...updates,
        updatedAt: Date.now(),
      };

      await this.env.TENANTS.put(`tenant:${tenantId}`, JSON.stringify(updated));
      return updated;
    } catch (error) {
      console.error('Tenant update error:', error);
      return null;
    }
  }

  async addUserToTenant(userId: string, tenantId: string, role: string = 'member'): Promise<any> {
    try {
      const userTenant = {
        userId,
        tenantId,
        role,
        createdAt: Date.now(),
      };

      await this.env.TENANTS.put(
        `user_tenant:${userId}:${tenantId}`,
        JSON.stringify(userTenant)
      );

      return userTenant;
    } catch (error) {
      console.error('Add user to tenant error:', error);
      return null;
    }
  }

  async getUserTenant(userId: string, tenantId: string): Promise<any> {
    try {
      const data = await this.env.TENANTS.get(`user_tenant:${userId}:${tenantId}`);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error('Get user tenant error:', error);
      return null;
    }
  }

  async getUserTenants(userId: string): Promise<any[]> {
    try {
      // List all user_tenant keys for this user
      const { keys } = await this.env.TENANTS.list({
        prefix: `user_tenant:${userId}:`,
      });

      const tenants = await Promise.all(
        keys.map(async (key) => {
          const data = await this.env.TENANTS.get(key.name);
          return data ? JSON.parse(data) : null;
        })
      );

      return tenants.filter(t => t !== null);
    } catch (error) {
      console.error('Get user tenants error:', error);
      return [];
    }
  }

  async removeUserFromTenant(userId: string, tenantId: string): Promise<void> {
    try {
      await this.env.TENANTS.delete(`user_tenant:${userId}:${tenantId}`);
    } catch (error) {
      console.error('Remove user from tenant error:', error);
    }
  }

  async updateUserTenantRole(userId: string, tenantId: string, role: string): Promise<any> {
    try {
      const userTenant = await this.getUserTenant(userId, tenantId);
      if (!userTenant) return null;

      const updated = {
        ...userTenant,
        role,
        updatedAt: Date.now(),
      };

      await this.env.TENANTS.put(
        `user_tenant:${userId}:${tenantId}`,
        JSON.stringify(updated)
      );

      return updated;
    } catch (error) {
      console.error('Update user tenant role error:', error);
      return null;
    }
  }
}
