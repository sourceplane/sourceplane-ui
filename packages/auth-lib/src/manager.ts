import { User, Session, Tenant } from './types';

export class AuthManager {
  private static readonly STORAGE_KEYS = {
    TOKEN: 'auth_token',
    USER: 'auth_user',
    TENANT: 'auth_tenant',
    TENANTS: 'auth_tenants',
  };

  static saveSession(session: Session): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(this.STORAGE_KEYS.TOKEN, session.token);
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(session));
  }

  static getSession(): Session | null {
    if (typeof window === 'undefined') return null;
    
    const token = localStorage.getItem(this.STORAGE_KEYS.TOKEN);
    if (!token) return null;

    const session = localStorage.getItem(this.STORAGE_KEYS.USER);
    return session ? JSON.parse(session) : null;
  }

  static saveUser(user: User): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(user));
  }

  static getUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    const user = localStorage.getItem(this.STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  }

  static getToken(): string | null {
    if (typeof window === 'undefined') return null;
    
    return localStorage.getItem(this.STORAGE_KEYS.TOKEN);
  }

  static saveTenant(tenant: Tenant): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(this.STORAGE_KEYS.TENANT, JSON.stringify(tenant));
  }

  static getCurrentTenant(): Tenant | null {
    if (typeof window === 'undefined') return null;
    
    const tenant = localStorage.getItem(this.STORAGE_KEYS.TENANT);
    return tenant ? JSON.parse(tenant) : null;
  }

  static saveTenants(tenants: Tenant[]): void {
    if (typeof window === 'undefined') return;
    
    localStorage.setItem(this.STORAGE_KEYS.TENANTS, JSON.stringify(tenants));
  }

  static getTenants(): Tenant[] {
    if (typeof window === 'undefined') return [];
    
    const tenants = localStorage.getItem(this.STORAGE_KEYS.TENANTS);
    return tenants ? JSON.parse(tenants) : [];
  }

  static clearSession(): void {
    if (typeof window === 'undefined') return;
    
    localStorage.removeItem(this.STORAGE_KEYS.TOKEN);
    localStorage.removeItem(this.STORAGE_KEYS.USER);
    localStorage.removeItem(this.STORAGE_KEYS.TENANT);
    localStorage.removeItem(this.STORAGE_KEYS.TENANTS);
  }

  static isSessionValid(session: Session | null): boolean {
    if (!session) return false;
    return session.expiresAt > Date.now();
  }
}
