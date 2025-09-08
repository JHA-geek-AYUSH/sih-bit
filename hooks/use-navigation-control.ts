"use client"

import { useEffect } from 'react'
import { useSession } from 'next-auth/react'

/**
 * Hook to control navigation behavior and prevent back navigation after logout
 */
export function useNavigationControl() {
  const { status } = useSession()

  useEffect(() => {
    // Prevent ALL back/forward navigation when authenticated on protected routes
    const handlePopState = (event: PopStateEvent) => {
      const protectedRoutes = ['/dashboard', '/issues', '/analytics', '/community']
      const isProtectedRoute = protectedRoutes.some(route => window.location.pathname.startsWith(route))
      
      if (status === 'authenticated' && isProtectedRoute) {
        // Block all back/forward navigation on protected routes
        window.history.pushState(null, '', window.location.href)
        console.log('Navigation blocked: Use app navigation or logout')
      } else if (status === 'unauthenticated') {
        // Prevent going back to protected routes when unauthenticated
        window.history.pushState(null, '', window.location.href)
      }
    }

    // Add event listener
    window.addEventListener('popstate', handlePopState)

    // Push initial state to prevent going back
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', window.location.href)
    }

    // Set cache control headers for the page
    const preventCache = () => {
      if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
        // Clear any cached pages
        navigator.serviceWorker.getRegistrations().then(registrations => {
          registrations.forEach(registration => registration.unregister())
        })
      }
    }

    preventCache()

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [status])

  // Add page visibility handler to check auth when page becomes visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && status === 'unauthenticated') {
        // User came back to an unauthenticated page, redirect to login
        window.location.replace('/')
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange)
    }
  }, [status])
}
