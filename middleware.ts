import { NextResponse } from 'next/server';
import { withAuth } from 'next-auth/middleware';
import createIntlMiddleware from 'next-intl/middleware';
import { locales } from './i18n';

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale: 'en',
  localePrefix: 'as-needed'
});

const authMiddleware = withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const { pathname } = req.nextUrl;

      // Skip auth check for locale-prefixed paths
      const pathnameWithoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/';

      // Public pages - always allow
      if (
        pathnameWithoutLocale === "/" || 
        pathnameWithoutLocale.startsWith("/api/auth") ||
        pathnameWithoutLocale.startsWith("/register") ||
        pathnameWithoutLocale.startsWith("/forgot-password") ||
        pathnameWithoutLocale.startsWith("/reset-password")
      ) {
        return true;
      }

      // Protected routes - require authentication
      if (
        pathnameWithoutLocale.startsWith("/dashboard") ||
        pathnameWithoutLocale.startsWith("/issues") ||
        pathnameWithoutLocale.startsWith("/analytics") ||
        pathnameWithoutLocale.startsWith("/community") ||
        pathnameWithoutLocale.startsWith("/reports")
      ) {
        return !!token;
      }

      // API routes that require auth
      if (
        pathnameWithoutLocale.startsWith("/api/") && 
        !pathnameWithoutLocale.startsWith("/api/auth") &&
        !pathnameWithoutLocale.startsWith("/api/test")
      ) {
        return !!token;
      }

      return true;
    },
  },
});

export default function middleware(req: any) {
  const { pathname } = req.nextUrl;
  
  // Handle internationalization first
  const intlResponse = intlMiddleware(req);
  
  // If intl middleware returns a response (redirect), return it
  if (intlResponse) {
    return intlResponse;
  }
  
  // Then handle authentication
  return authMiddleware(req);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads).*)",
  ],
}
