import { NextResponse, type NextRequest } from 'next/server';
import { withAuth } from 'next-auth/middleware';
import { locales, defaultLocale } from './lib/i18n';

// Public paths that don't require authentication
const publicPaths = [
  '/', 
  '/register', 
  '/forgot-password', 
  '/reset-password',
  '/examples', // Public examples page
  '/theme-test' // Public theme testing page
];

function getLocaleFromPathname(pathname: string): string | null {
  const segments = pathname.split('/');
  const possibleLocale = segments[1];
  
  if (locales.includes(possibleLocale)) {
    return possibleLocale;
  }
  
  return null;
}

function createPublicMatcher() {
  const publicPatterns = publicPaths.flatMap(path => [
    path,
    ...locales.map(locale => `/${locale}${path === '/' ? '' : path}`),
  ]);
  
  return (pathname: string) => {
    // Check for exact matches
    if (publicPatterns.includes(pathname)) {
      return true;
    }
    
    // Check for root paths for each locale
    for (const locale of locales) {
      if (pathname === `/${locale}` || pathname === `/${locale}/`) {
        return true;
      }
    }
    
    return false;
  };
}

const isPublicPath = createPublicMatcher();

function handleI18nRedirect(request: NextRequest): NextResponse | null {
  const pathname = request.nextUrl.pathname;
  
  // Check if pathname has a locale
  const locale = getLocaleFromPathname(pathname);
  
  // If no locale in pathname and not an API route, redirect to default locale
  if (!locale && !pathname.startsWith('/api') && !pathname.startsWith('/_next')) {
    return NextResponse.redirect(
      new URL(`/${defaultLocale}${pathname}`, request.url)
    );
  }
  
  return null;
}

export default withAuth(
  async function middleware(request: NextRequest) {
    // Handle internationalization redirect
    const i18nResponse = handleI18nRedirect(request);
    if (i18nResponse) {
      return i18nResponse;
    }
    
    // Continue with normal request
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token, req }) => {
        const { pathname } = req.nextUrl;
        
        // Allow access to API auth routes
        if (pathname.startsWith('/api/auth')) {
          return true;
        }
        
        // Allow access to static files and Next.js internals
        if (pathname.startsWith('/_next') || 
            pathname.startsWith('/api') ||
            pathname.includes('.') // Static files like favicon.ico
        ) {
          return true;
        }
        
        // Allow access to public paths
        if (isPublicPath(pathname)) {
          return true;
        }
        
        // Skip auth check for locale-prefixed public paths
        const pathnameWithoutLocale = pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/';
        if (publicPaths.includes(pathnameWithoutLocale)) {
          return true;
        }
        
        // Check if user is authenticated
        const isAuthenticated = !!token;
        
        // Get locale from pathname
        const locale = getLocaleFromPathname(pathname);
        
        // If user is authenticated, allow access to non-localized routes
        // but they will be redirected to localized versions by i18n middleware
        if (isAuthenticated) {
          return true;
        }
        
        // For non-authenticated users, block access to non-localized protected routes
        if (!locale && !publicPaths.includes(pathname) && pathname !== '/') {
          console.warn(`🚨 SECURITY: Blocking unauthenticated access to non-localized route: ${pathname}`);
          return false;
        }
        
        // For protected routes, require authentication
        return isAuthenticated;
      },
    },
  }
);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads).*)",
  ],
};
