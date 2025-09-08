"use client"

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'

/**
 * Immediate authentication check that runs on every page load
 */
export function AuthCheck() {
  const { status } = useSession()
  const pathname = usePathname()

  useEffect(() => {
    // List of protected routes
    const protectedRoutes = ['/dashboard', '/issues', '/analytics', '/community']
    
    // Check if current path is protected
    const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route))
    
    if (isProtectedRoute && status === 'unauthenticated') {
      console.log('AuthCheck: Unauthorized access detected, redirecting...')
      
      // Immediate redirect - no delays
      window.location.replace('/')
    }
  }, [status, pathname])

  // Additional check on component mount
  useEffect(() => {
    const protectedRoutes = ['/dashboard', '/issues', '/analytics', '/community']
    const isProtectedRoute = protectedRoutes.some(route => window.location.pathname.startsWith(route))
    
    if (isProtectedRoute) {
      // Check session immediately
      fetch('/api/auth/session')
        .then(res => res.json())
        .then(session => {
          if (!session?.user) {
            console.log('AuthCheck: No valid session, redirecting...')
            window.location.replace('/')
          }
        })
        .catch(() => {
          console.log('AuthCheck: Session check failed, redirecting...')
          window.location.replace('/')
        })
    }
  }, [])

  return null // This component doesn't render anything
}
