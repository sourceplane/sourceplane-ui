import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { GoogleIcon, GitHubIcon } from '../components/icons';
import './Login.css';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login, isLoading, error, setError } = useAuthStore();
  const [providers, setProviders] = useState<any[]>([]);

  useEffect(() => {
    // Fetch available OAuth providers
    const fetchProviders = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_AUTH_API}/oauth/providers`);
        const data = await response.json();
        setProviders(data);
      } catch (err) {
        console.error('Failed to fetch providers:', err);
      }
    };

    fetchProviders();

    // Check for callback from OAuth provider
    const code = searchParams.get('code');
    const state = searchParams.get('state');
    const provider = searchParams.get('provider');

    if (code && state && provider) {
      handleOAuthCallback(code, state, provider);
    }
  }, [searchParams]);

  const handleOAuthCallback = async (code: string, state: string, provider: string) => {
    try {
      const tenantId = searchParams.get('tenant_id');
      const result = await login(provider as 'google' | 'github', {
        code,
        state,
        tenant_id: tenantId,
      });

      if (result) {
        const redirectUrl = new URL(window.location.href);
        redirectUrl.searchParams.delete('code');
        redirectUrl.searchParams.delete('state');
        redirectUrl.searchParams.delete('provider');

        const returnUrl = searchParams.get('return_url') || '/dashboard';
        navigate(returnUrl);
      }
    } catch (err) {
      setError('Authentication failed. Please try again.');
      console.error('OAuth callback error:', err);
    }
  };

  const initiateOAuth = async (provider: 'google' | 'github') => {
    try {
      setError(null);
      const tenantId = searchParams.get('tenant_id');
      const response = await fetch(`${import.meta.env.VITE_AUTH_API}/oauth/authorize`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider,
          tenant_id: tenantId,
          redirect_uri: `${window.location.origin}/auth/callback`,
        }),
      });

      const data = await response.json();
      if (data.auth_url) {
        window.location.href = data.auth_url;
      }
    } catch (err) {
      setError('Failed to initiate authentication');
      console.error('OAuth error:', err);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="logo">
            <div className="logo-icon">S</div>
            <h1>Sourceplane</h1>
          </div>
          <p className="subtitle">Sign in to your account</p>
        </div>

        {error && (
          <div className="error-message" role="alert">
            {error}
          </div>
        )}

        <div className="oauth-buttons">
          <button
            onClick={() => initiateOAuth('google')}
            disabled={isLoading}
            className="oauth-button google-button"
            aria-label="Sign in with Google"
          >
            <GoogleIcon />
            <span>{isLoading ? 'Signing in...' : 'Continue with Google'}</span>
          </button>

          <button
            onClick={() => initiateOAuth('github')}
            disabled={isLoading}
            className="oauth-button github-button"
            aria-label="Sign in with GitHub"
          >
            <GitHubIcon />
            <span>{isLoading ? 'Signing in...' : 'Continue with GitHub'}</span>
          </button>
        </div>

        <div className="login-footer">
          <p className="terms-text">
            By signing in, you agree to our{' '}
            <a href="/terms" target="_blank" rel="noopener noreferrer">
              Terms of Service
            </a>
            {' '}and{' '}
            <a href="/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>
          </p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
