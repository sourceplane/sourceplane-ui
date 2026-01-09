import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/auth';
import { useNavigate } from 'react-router-dom';
import './Dashboard.css';

export const DashboardPage: React.FC = () => {
  const { user, tenants, currentTenant, isLoading, switchTenant } = useAuthStore();
  const navigate = useNavigate();
  const [showTenantSelector, setShowTenantSelector] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
    }
  }, [user, navigate]);

  if (isLoading) {
    return (
      <div className="dashboard-loading">
        <div className="spinner"></div>
        <p>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="dashboard-container">
      <header className="dashboard-header">
        <div className="header-content">
          <h1>Dashboard</h1>
          <div className="header-actions">
            <div className="tenant-selector">
              <button
                onClick={() => setShowTenantSelector(!showTenantSelector)}
                className="tenant-button"
              >
                {currentTenant ? (
                  <>
                    <span className="tenant-icon">🏢</span>
                    <span className="tenant-name">{currentTenant.name}</span>
                  </>
                ) : (
                  'Select Tenant'
                )}
              </button>

              {showTenantSelector && tenants.length > 0 && (
                <div className="tenant-dropdown">
                  {tenants.map((tenant) => (
                    <button
                      key={tenant.id}
                      onClick={() => {
                        switchTenant(tenant.id);
                        setShowTenantSelector(false);
                      }}
                      className={`tenant-option ${currentTenant?.id === tenant.id ? 'active' : ''}`}
                    >
                      {tenant.name}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="user-menu">
              <img src={user.picture} alt={user.name} className="user-avatar" />
              <div className="user-info">
                <p className="user-name">{user.name}</p>
                <p className="user-email">{user.email}</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="dashboard-main">
        <div className="welcome-section">
          <h2>Welcome, {user.name}!</h2>
          <p>You're signed in with {user.provider === 'google' ? 'Google' : 'GitHub'}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <h3>Current Tenant</h3>
            <p className="stat-value">{currentTenant?.name || 'None'}</p>
          </div>

          <div className="stat-card">
            <h3>Total Tenants</h3>
            <p className="stat-value">{tenants.length}</p>
          </div>

          <div className="stat-card">
            <h3>Provider</h3>
            <p className="stat-value capitalize">{user.provider}</p>
          </div>
        </div>

        <section className="info-section">
          <h3>Account Information</h3>
          <div className="info-grid">
            <div className="info-item">
              <label>Email</label>
              <p>{user.email}</p>
            </div>
            <div className="info-item">
              <label>Name</label>
              <p>{user.name}</p>
            </div>
            <div className="info-item">
              <label>Authentication Provider</label>
              <p className="capitalize">{user.provider}</p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default DashboardPage;
