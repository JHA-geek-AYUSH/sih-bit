import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized: ({ token, req }) => {
      const { pathname } = req.nextUrl

      // console.log("Auth check:", pathname, "Token:", !!token)

      // Public pages - always allow
      if (
        pathname === "/" || 
        pathname.startsWith("/api/auth") ||
        pathname.startsWith("/register") ||
        pathname.startsWith("/forgot-password") ||
        pathname.startsWith("/reset-password")
      ) {
        // console.log("Public route:", pathname)
        return true
      }

      // Protected routes - require authentication
      if (
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/issues") ||
        pathname.startsWith("/analytics") ||
        pathname.startsWith("/community") ||
        pathname.startsWith("/reports")
      ) {
        const hasAuth = !!token
        // console.log("Protected route:", pathname, "Auth:", hasAuth)
        return hasAuth
      }

      // API routes that require auth
      if (
        pathname.startsWith("/api/") && 
        !pathname.startsWith("/api/auth") &&
        !pathname.startsWith("/api/test")
      ) {
        const hasAuth = !!token
        // console.log("API route:", pathname, "Auth:", hasAuth)
        return hasAuth
      }

      // Default allow for other routes
      // console.log("Default allow:", pathname)
      return true
    },
  },
})

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads).*)",
  ],
}
