export interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  provider: 'google' | 'github';
  emailVerified?: boolean;
}

export interface Session {
  sessionId: string;
  userId: string;
  tenantId: string;
  token: string;
  provider: 'google' | 'github';
  expiresAt: number;
}

export interface Tenant {
  id: string;
  name: string;
  slug?: string;
  status: 'active' | 'inactive' | 'suspended';
  metadata?: Record<string, any>;
}

export interface UserTenant {
  userId: string;
  tenantId: string;
  role: 'owner' | 'admin' | 'member' | 'guest';
  status: 'active' | 'invited' | 'inactive';
}

export interface OAuthProvider {
  id: 'google' | 'github';
  name: string;
  icon: string;
  authUrl: string;
}

export interface AuthResponse {
  session_token: string;
  user: User;
  tenant_id: string;
  tenants?: Tenant[];
}

export interface OAuthCallbackParams {
  code: string;
  state: string;
  provider: 'google' | 'github';
}
