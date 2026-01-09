export function parseJwt(token: string): any {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid token format');
    
    const payload = JSON.parse(atob(parts[1]));
    return payload;
  } catch (error) {
    console.error('Failed to parse JWT:', error);
    return null;
  }
}

export function isTokenExpired(token: string): boolean {
  const payload = parseJwt(token);
  if (!payload || !payload.exp) return true;
  
  return payload.exp * 1000 < Date.now();
}

export function getTokenExpiration(token: string): number | null {
  const payload = parseJwt(token);
  if (!payload || !payload.exp) return null;
  
  return payload.exp * 1000;
}

export function getTokenPayload(token: string): any {
  return parseJwt(token);
}
