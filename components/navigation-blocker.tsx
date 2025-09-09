"use client"

import { useEffect, useState } from 'react'

/**
 * Nuclear option: Completely disable browser navigation
 */
export function NavigationBlocker() {
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!mounted) return
    // Method 1: History manipulation
    const blockNavigation = () => {
      // Clear all history
      window.history.replaceState(null, '', window.location.href)
      // Push 50 identical states to make navigation impossible
      for (let i = 0; i < 50; i++) {
        window.history.pushState({}, '', window.location.href)
      }
    }

    blockNavigation()

    // Method 2: Intercept all popstate events
    const interceptNavigation = (e: PopStateEvent) => {
      e.preventDefault()
      e.stopImmediatePropagation()
      
      // Immediately restore current state
      window.history.pushState({}, '', window.location.href)
      
      // Block the event completely
      return false
    }

    // Method 3: Override browser history methods
    const originalPushState = window.history.pushState
    const originalReplaceState = window.history.replaceState
    const originalBack = window.history.back
    const originalForward = window.history.forward
    const originalGo = window.history.go

    // Override back/forward/go to do nothing
    window.history.back = () => {
      console.log('Navigation blocked: back()')
    }
    window.history.forward = () => {
      console.log('Navigation blocked: forward()')
    }
    window.history.go = () => {
      console.log('Navigation blocked: go()')
    }

    // Add event listeners with capture
    window.addEventListener('popstate', interceptNavigation, true)
    document.addEventListener('popstate', interceptNavigation, true)
    
    // Also block hashchange
    window.addEventListener('hashchange', (e) => {
      e.preventDefault()
      return false
    }, true)

    // Method 4: Block mouse navigation buttons
    document.addEventListener('mouseup', (e) => {
      // Mouse button 3 = back, 4 = forward
      if (e.button === 3 || e.button === 4) {
        e.preventDefault()
        e.stopPropagation()
        return false
      }
    }, true)

    // Method 5: Page visibility - refresh if user tries to navigate
    let isNavigating = false
    
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && !isNavigating) {
        // User might be navigating away, set flag
        isNavigating = true
      } else if (document.visibilityState === 'visible' && isNavigating) {
        // User came back - might have used navigation
        setTimeout(() => {
          if (window.location.pathname.startsWith('/dashboard') || 
              window.location.pathname.startsWith('/issues')) {
            blockNavigation() // Reapply blocks
          }
        }, 100)
        isNavigating = false
      }
    }

    document.addEventListener('visibilitychange', handleVisibilityChange)

    // Cleanup function
    return () => {
      window.removeEventListener('popstate', interceptNavigation, true)
      document.removeEventListener('popstate', interceptNavigation, true)
      window.removeEventListener('hashchange', () => {}, true)
      document.removeEventListener('mouseup', () => {}, true)
      document.removeEventListener('visibilitychange', handleVisibilityChange)
      
      // Restore original methods
      window.history.pushState = originalPushState
      window.history.replaceState = originalReplaceState
      window.history.back = originalBack
      window.history.forward = originalForward
      window.history.go = originalGo
    }
  }, [mounted])

  return null // This component doesn't render anything
}
