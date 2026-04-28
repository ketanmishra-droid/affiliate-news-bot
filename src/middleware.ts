import { NextRequest, NextResponse } from 'next/server';

// Single-password BasicAuth gate over the dashboard + the regenerate API.
// Cron is exempt — Vercel Cron sends its own Bearer header that the
// /api/cron route validates against CRON_SECRET, and we don't want
// BasicAuth to interfere with that.
//
// To set the password: in Vercel project env, set DASHBOARD_PASSWORD.
// To disable (local dev): leave DASHBOARD_PASSWORD unset.

const PUBLIC_PATHS = ['/api/cron']; // cron has its own auth

export function middleware(req: NextRequest) {
  const password = process.env.DASHBOARD_PASSWORD;
  if (!password) return NextResponse.next(); // gate disabled

  const { pathname } = req.nextUrl;
  if (PUBLIC_PATHS.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  const auth = req.headers.get('authorization');
  if (auth) {
    const [scheme, encoded] = auth.split(' ');
    if (scheme === 'Basic' && encoded) {
      const decoded = atob(encoded);
      const [, supplied] = decoded.split(':');
      if (supplied === password) return NextResponse.next();
    }
  }

  return new NextResponse('Authentication required', {
    status: 401,
    headers: { 'WWW-Authenticate': 'Basic realm="AffiliateNewsBot"' },
  });
}

export const config = {
  // Run on everything except Next.js internals + static assets
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
