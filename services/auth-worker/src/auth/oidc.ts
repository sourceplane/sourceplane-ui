export class OIDCProvider {
  private env: any;

  constructor(env: any) {
    this.env = env;
  }

  async getGoogleConfig() {
    return {
      clientId: this.env.GOOGLE_CLIENT_ID,
      discoveryUrl: 'https://accounts.google.com/.well-known/openid-configuration',
      scopes: ['openid', 'profile', 'email'],
    };
  }

  async getGitHubConfig() {
    return {
      clientId: this.env.GITHUB_CLIENT_ID,
      tokenUrl: 'https://github.com/login/oauth/access_token',
      userUrl: 'https://api.github.com/user',
      scopes: ['user:email', 'read:user'],
    };
  }

  async getProviderPublicKey(provider: string): Promise<any> {
    try {
      if (provider === 'google') {
        const response = await fetch('https://www.googleapis.com/oauth2/v1/certs');
        return await response.json();
      }

      if (provider === 'github') {
        // GitHub uses RS256 keys
        const response = await fetch('https://github.com/login/oauth/authorize');
        return null; // GitHub doesn't expose JWKS for oauth tokens
      }

      return null;
    } catch (error) {
      console.error('Get provider public key error:', error);
      return null;
    }
  }
}
