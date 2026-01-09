import { SessionManager } from '../auth/session';

export const validateTokenMiddleware = async (request: any, env: any): Promise<any> => {
  const authHeader = request.headers.get('Authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return new Response(JSON.stringify({ error: 'Missing or invalid authorization header' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const token = authHeader.replace('Bearer ', '');
  const session = new SessionManager(env);
  const sessionData = await session.validate(token);

  if (!sessionData) {
    return new Response(JSON.stringify({ error: 'Invalid or expired token' }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  request.user = sessionData;
  return undefined; // Continue to next handler
};

export const validateToken = validateTokenMiddleware;
