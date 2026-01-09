import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import './Callback.css';

export const CallbackPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Extract callback parameters from URL
        const sessionToken = searchParams.get('session_token');
        const provider = searchParams.get('provider');

        console.log('Callback received:', { sessionToken: !!sessionToken, provider });

        if (!sessionToken) {
          console.error('No session token in callback');
          setTimeout(() => navigate('/login'), 2000);
          return;
        }

        // Decode JWT to extract user info (client-side only, no verification needed)
        try {
          const parts = sessionToken.split('.');
          if (parts.length !== 3) {
            throw new Error('Invalid JWT format');
          }

          const decoded = JSON.parse(atob(parts[1]));
          console.log('Decoded session:', decoded);

          // Store session token in storage
          localStorage.setItem('session_token', sessionToken);
          sessionStorage.setItem('session_token', sessionToken);

          // Set session in auth store
          const { setSessionFromToken } = useAuthStore.getState();
          const result = await setSessionFromToken(sessionToken, decoded);

          if (result) {
            console.log('Login successful, redirecting to dashboard');
            navigate('/dashboard');
          } else {
            console.error('Failed to set session');
            navigate('/login');
          }
        } catch (decodeError) {
          console.error('Failed to decode session token:', decodeError);
          navigate('/login');
        }
      } catch (error) {
        console.error('Callback processing error:', error);
        navigate('/login');
      }
    };

    handleCallback();
  }, [searchParams, navigate]);

  return (
    <div className="callback-container">
      <div className="callback-content">
        <div className="spinner"></div>
        <p>Completing sign-in...</p>
      </div>
    </div>
  );
};

export default CallbackPage;
