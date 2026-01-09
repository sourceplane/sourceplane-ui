import { Request } from '@cloudflare/workers-types';

export const getAllowedOrigins = () => [
  'http://localhost:3000',
  'http://localhost:5173',
  'https://sourceplane.ai',
  'https://www.sourceplane.ai',
  'https://console.sourceplane.ai',
  'https://staging-console.sourceplane.ai',
];

export const corsMiddleware = (request: Request) => {
  const allowedOrigins = getAllowedOrigins();
  const origin = request.headers.get('Origin');
  const isAllowed = allowedOrigins.includes(origin || '');

  if (request.method === 'OPTIONS') {
    return new Response(null, {
      headers: {
        'Access-Control-Allow-Origin': isAllowed ? origin : 'https://sourceplane.ai',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization',
        'Access-Control-Max-Age': '86400',
      },
    });
  }
};

export const addCorsHeaders = (response: Response, request: Request): Response => {
  const allowedOrigins = getAllowedOrigins();
  const origin = request.headers.get('Origin');
  const isAllowed = allowedOrigins.includes(origin || '');

  const newResponse = new Response(response.body, response);
  newResponse.headers.set(
    'Access-Control-Allow-Origin',
    isAllowed ? origin! : 'https://sourceplane.ai'
  );
  newResponse.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  newResponse.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  newResponse.headers.set('Access-Control-Max-Age', '86400');
  return newResponse;
};

export const errorHandler = (error: any) => {
  console.error('Error:', error);
  return new Response(
    JSON.stringify({
      error: 'Internal Server Error',
      message: error.message || 'An unexpected error occurred',
    }),
    {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    }
  );
};
