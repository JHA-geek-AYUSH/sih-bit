'use client'

import { usePathname } from 'next/navigation'
import { FloatingThemeToggle } from './theme-toggle'

// Routes that have the dashboard layout (and thus already have theme toggle in nav)
const dashboardRoutes = [
  '/dashboard',
  '/issues',
  '/analytics', 
  '/community',
  '/examples'
]

export function SmartThemeToggle() {
  const pathname = usePathname()
  
  // Don't show floating toggle if we're on a dashboard route
  // Handle both direct routes (/dashboard) and locale routes (/en/dashboard, /hi/dashboard)
  const isDashboardRoute = dashboardRoutes.some(route => {
    return pathname.startsWith(route) || 
           pathname.startsWith(`/en${route}`) || 
           pathname.startsWith(`/hi${route}`)
  })
  
  // Only show floating toggle on non-dashboard routes (like login page)
  if (isDashboardRoute) {
    return null
  }
  
  return <FloatingThemeToggle />
}
