import { NextResponse, NextRequest } from 'next/server';

const ALLOWED_ORIGINS = (process.env.CORS_ORIGIN || 'http://localhost:3000').split(',');

const STATE_CHANGING_METHODS = ['POST', 'PUT', 'PATCH', 'DELETE'];

// Simple in-memory rate limiter for auth endpoints
const authRateLimit = new Map<string, { count: number; resetTime: number }>();
const AUTH_RATE_LIMIT = 10; // 10 requests per minute
const AUTH_RATE_WINDOW = 60 * 1000; // 1 minute

function checkAuthRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = authRateLimit.get(ip);

  if (!entry || now > entry.resetTime) {
    authRateLimit.set(ip, { count: 1, resetTime: now + AUTH_RATE_WINDOW });
    return true;
  }

  if (entry.count >= AUTH_RATE_LIMIT) {
    return false;
  }

  entry.count++;
  return true;
}

function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  response.headers.set('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; connect-src 'self';");
  return response;
}

function validateOrigin(origin: string | null): boolean {
  if (!origin) return true;
  try {
    const originUrl = new URL(origin);
    return ALLOWED_ORIGINS.some(allowed => originUrl.hostname === allowed.trim().replace(/^https?:\/\//, ''));
  } catch {
    return false;
  }
}

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const method = request.method;

  // CORS origin validation for API routes
  if (pathname.startsWith('/api/')) {
    const origin = request.headers.get('origin');
    if (origin && !validateOrigin(origin)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Stricter rate limiting for auth endpoints
    if (pathname.startsWith('/api/auth')) {
      const clientIp = request.ip || request.headers.get('x-forwarded-for') || 'unknown';
      if (!checkAuthRateLimit(clientIp)) {
        return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
      }
    }

    // Handle preflight
    if (method === 'OPTIONS') {
      const preflightResponse = new NextResponse(null, { status: 204 });
      if (origin && validateOrigin(origin)) {
        preflightResponse.headers.set('Access-Control-Allow-Origin', origin);
      }
      preflightResponse.headers.set('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      preflightResponse.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Team-Id, X-CSRF-Token');
      preflightResponse.headers.set('Access-Control-Allow-Credentials', 'true');
      preflightResponse.headers.set('Access-Control-Max-Age', '86400');
      return preflightResponse;
    }

    // Set CORS headers on response
    const response = NextResponse.next();
    if (origin && validateOrigin(origin)) {
      response.headers.set('Access-Control-Allow-Origin', origin);
      response.headers.set('Access-Control-Allow-Credentials', 'true');
    }
    addSecurityHeaders(response);

    // CSRF protection for state-changing methods
    if (STATE_CHANGING_METHODS.includes(method)) {
      const csrfToken = request.headers.get('x-csrf-token');
      const csrfCookie = request.cookies.get('csrf-token')?.value;
      if (!csrfToken || !csrfCookie || csrfToken !== csrfCookie) {
        // Allow if same-origin (no origin header = same-origin request)
        if (origin) {
          return NextResponse.json({ error: 'CSRF validation failed' }, { status: 403 });
        }
      }
    }

    return response;
  }

  // Dashboard routes - add security headers
  const response = NextResponse.next();
  addSecurityHeaders(response);
  return response;
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/api/:path*',
    '/auth/signin',
    '/auth/signup',
  ],
};
