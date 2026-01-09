import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { AuthService } from '../services/auth';

interface User {
  id: string;
  email: string;
  name: string;
  picture?: string;
  provider: 'google' | 'github';
}

interface Tenant {
  id: string;
  name: string;
  role: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  tenants: Tenant[];
  currentTenant: Tenant | null;
  isLoading: boolean;
  error: string | null;
  
  // Actions
  login: (provider: 'google' | 'github', params: any) => Promise<boolean>;
  setSessionFromToken: (sessionToken: string, userInfo: any) => Promise<boolean>;
  logout: () => Promise<void>;
  validateSession: () => Promise<boolean>;
  switchTenant: (tenantId: string) => Promise<void>;
  setError: (error: string | null) => void;
  clearError: () => void;
}

const authService = new AuthService(import.meta.env.VITE_AUTH_API);

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      tenants: [],
      currentTenant: null,
      isLoading: false,
      error: null,

      login: async (provider, params) => {
        try {
          set({ isLoading: true, error: null });
          
          const result = await authService.callback(provider, params);
          
          if (result.session_token && result.user) {
            set({
              token: result.session_token,
              user: result.user,
              currentTenant: result.tenant_id ? { id: result.tenant_id, name: '', role: '' } : null,
              isLoading: false,
            });
            
            // Fetch user's tenants
            const tenants = await authService.getUserTenants(result.session_token);
            set({ tenants });
            
            return true;
          }
          
          set({ isLoading: false, error: 'Authentication failed' });
          return false;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Authentication failed';
          set({ isLoading: false, error: errorMessage });
          return false;
        }
      },

      setSessionFromToken: async (sessionToken: string, userInfo: any) => {
        try {
          set({ isLoading: true, error: null });
          
          // Construct user object from decoded token info
          const user: User = {
            id: userInfo.userId,
            email: userInfo.email,
            name: userInfo.email.split('@')[0], // Use email username as name
            provider: userInfo.provider as 'google' | 'github',
          };

          set({
            token: sessionToken,
            user,
            currentTenant: userInfo.tenantId ? { id: userInfo.tenantId, name: '', role: '' } : null,
            isLoading: false,
          });

          // Try to fetch user's tenants
          try {
            const tenants = await authService.getUserTenants(sessionToken);
            set({ tenants });
          } catch (err) {
            console.warn('Failed to fetch tenants:', err);
            // Continue anyway, user is authenticated
          }

          return true;
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Session setup failed';
          set({ isLoading: false, error: errorMessage });
          return false;
        }
      },

      logout: async () => {
        try {
          const { token } = get();
          if (token) {
            await authService.logout(token);
          }
          set({
            user: null,
            token: null,
            tenants: [],
            currentTenant: null,
            error: null,
          });
        } catch (error) {
          console.error('Logout error:', error);
        }
      },

      validateSession: async () => {
        try {
          const { token } = get();
          if (!token) return false;
          
          const isValid = await authService.validateSession(token);
          if (!isValid) {
            set({
              user: null,
              token: null,
              tenants: [],
              currentTenant: null,
            });
            return false;
          }
          
          return true;
        } catch (error) {
          set({
            user: null,
            token: null,
            tenants: [],
            currentTenant: null,
          });
          return false;
        }
      },

      switchTenant: async (tenantId) => {
        try {
          set({ isLoading: true });
          const { token } = get();
          
          if (!token) {
            throw new Error('No active session');
          }

          const result = await authService.switchTenant(token, tenantId);
          
          if (result) {
            set({
              token: result.token,
              currentTenant: { id: result.tenantId, name: '', role: '' },
              isLoading: false,
            });
          }
        } catch (error) {
          const errorMessage = error instanceof Error ? error.message : 'Failed to switch tenant';
          set({ isLoading: false, error: errorMessage });
        }
      },

      setError: (error) => set({ error }),
      clearError: () => set({ error: null }),
    }),
    {
      name: 'auth-store',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        tenants: state.tenants,
        currentTenant: state.currentTenant,
      }),
    }
  )
);
