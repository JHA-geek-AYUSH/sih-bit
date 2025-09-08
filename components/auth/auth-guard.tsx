"use client"

import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { useEffect, ReactNode } from 'react'
import { useNavigationControl } from '@/hooks/use-navigation-control'

interface AuthGuardProps {
  children: ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
  const { data: session, status } = useSession()
  const router = useRouter()
  
  // Enable navigation control to prevent back navigation
  useNavigationControl()

  useEffect(() => {
    // Aggressive back navigation prevention
    const preventBack = (event: PopStateEvent) => {
      event.preventDefault()
      window.history.pushState(null, '', window.location.href)
      if (status === 'unauthenticated') {
        window.location.replace('/')
      }
    }
    
    // Push state immediately to prevent back navigation
    window.history.pushState(null, '', window.location.href)
    window.addEventListener('popstate', preventBack)
    
    // Aggressive authentication check
    if (status === 'loading') {
      console.log('AuthGuard: Checking authentication...')
      return
    }

    if (status === 'unauthenticated') {
      console.log('AuthGuard: User not authenticated, forcing redirect...')
      // Multiple redirect attempts to ensure it works
      window.location.replace('/')
      setTimeout(() => {
        if (window.location.pathname !== '/') {
          window.location.href = '/'
          window.location.reload()
        }
      }, 100)
      return
    }

    if (status === 'authenticated' && session) {
      console.log('AuthGuard: User authenticated:', session.user?.email)
    }

    return () => {
      window.removeEventListener('popstate', preventBack)
    }
  }, [status, session, router])

  // Show loading while checking authentication
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-slate-600">Verifying authentication...</p>
        </div>
      </div>
    )
  }

  // If not authenticated, show loading (will redirect)
  if (status === 'unauthenticated') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-slate-600">Redirecting to login...</p>
        </div>
      </div>
    )
  }

  // Only render children if authenticated
  return <>{children}</>
}
