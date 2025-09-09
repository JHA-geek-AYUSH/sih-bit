"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { signOut } from "next-auth/react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useAuth } from "@/hooks/use-auth"
import { usePermissions } from "@/hooks/use-permissions"
import { LanguageSwitcher } from "@/components/ui/language-switcher"
import { useTranslation, createLocalizedPath } from "@/lib/i18n-utils"
import { BarChart3, FileText, Users, MapPin, Bell, Settings, LogOut, Menu, X, Sun, Moon } from "lucide-react"

/**
 * BACKEND INTEGRATION NOTES:
 * - Replace mock navigation items with role-based menu from API
 * - Add real-time notification count from WebSocket/SSE
 * - Implement proper logout with session cleanup
 * - Add user preferences for navigation state persistence
 * - Integrate with Jharkhand government SSO systems
 * - Add Jharkhand-specific modules and plugins
 * - Connect to state portal APIs and Digital India services
 */

const getNavigationItems = (t: any, locale: string) => [
  {
    title: t('navigation.dashboard'),
    href: `/${locale}/dashboard`,
    icon: BarChart3,
    permission: "dashboard.view",
  },
  {
    title: t('navigation.issues'),
    href: `/${locale}/issues`,
    icon: FileText,
    permission: "issues.view",
  },
  {
    title: t('navigation.analytics'),
    href: `/${locale}/analytics`,
    icon: BarChart3,
    permission: "analytics.view",
  },
  {
    title: t('navigation.community'),
    href: `/${locale}/community`,
    icon: Users,
    permission: "community.view",
  },
]

export function TopNavigation() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const { user } = useAuth()
  const { can } = usePermissions()
  const { t, locale } = useTranslation()

  const handleLogout = async () => {
    try {
      console.log('Logging out user...')
      
      // Sign out using NextAuth with redirect to homepage (better UI)
      await signOut({
        callbackUrl: '/', // This will redirect to homepage after logout (better UI)
        redirect: true, // Let NextAuth handle the redirect
      })
      
    } catch (error) {
      console.error('Logout error:', error)
      // Fallback: redirect to homepage manually (better UI)
      if (typeof window !== 'undefined') {
        window.location.href = '/'
      }
    }
  }

  // Filter navigation based on user permissions
  const navigationItems = getNavigationItems(t, locale)
  const allowedItems = navigationItems.filter((item) => can(item.permission as any))

  return (
    <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-900 text-white shadow-lg">
      {/* Jharkhand Government Header */}
      <div className="bg-orange-600 px-4 py-2">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <MapPin className="h-5 w-5 text-white" />
              <span className="text-sm font-semibold">Government of Jharkhand</span>
            </div>
            <div className="hidden md:block text-sm opacity-90">राज्य सरकार | State Government</div>
          </div>
          <div className="text-sm opacity-90">Digital India Initiative</div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="px-4 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-4">
            <Link href={`/${locale}/dashboard`} className="flex items-center space-x-3">
              <div className="bg-white p-2 rounded-lg">
                <MapPin className="h-6 w-6 text-blue-900" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Jharkhand Civic Response Platform</h1>
                <p className="text-sm opacity-90">Municipal Corporation Management System</p>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            <nav className="flex items-center space-x-1">
              {allowedItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href

                return (
                  <Link key={item.href} href={item.href}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className={cn(
                        "text-white hover:bg-white/10 hover:text-white",
                        isActive && "bg-white/20 text-white font-semibold",
                      )}
                    >
                      <Icon className="h-4 w-4 mr-2" />
                      {item.title}
                    </Button>
                  </Link>
                )
              })}
            </nav>

            {/* User Section */}
            <div className="flex items-center space-x-3 border-l border-white/20 pl-6">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium">{user?.name?.charAt(0) || "U"}</span>
                </div>
                <div className="hidden lg:block">
                  <p className="text-sm font-medium">{user?.name || "User"}</p>
                  <Badge variant="outline" className="text-xs border-white/30 text-white">
                    {user?.role || "staff"}
                  </Badge>
                </div>
              </div>

              <div className="flex items-center space-x-1">
                <LanguageSwitcher />
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                  <Bell className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="sm" className="text-white hover:bg-white/10">
                  <Settings className="h-4 w-4" />
                </Button>
                <div className="mx-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        const html = document.documentElement;
                        if (html.classList.contains('dark')) {
                          html.classList.remove('dark');
                          localStorage.setItem('theme', 'light');
                        } else {
                          html.classList.add('dark');
                          localStorage.setItem('theme', 'dark');
                        }
                      }
                    }}
                    className="text-white hover:bg-white/10 border border-white/20"
                    title="Toggle theme"
                  >
                    <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                    <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                    <span className="sr-only">Toggle theme</span>
                  </Button>
                </div>
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={handleLogout} 
                  className="text-white hover:bg-white/10 hover:bg-red-500/20"
                  title="Logout"
                >
                  <LogOut className="h-4 w-4 mr-1" />
                  <span className="hidden xl:inline">{t('navigation.logout')}</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="text-white hover:bg-white/10"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMobileMenuOpen && (
          <div className="md:hidden mt-4 pb-4 border-t border-white/20 pt-4">
            <nav className="space-y-2">
              {allowedItems.map((item) => {
                const Icon = item.icon
                const isActive = pathname === item.href

                return (
                  <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                    <Button
                      variant={isActive ? "secondary" : "ghost"}
                      className={cn(
                        "w-full justify-start text-white hover:bg-white/10",
                        isActive && "bg-white/20 font-semibold",
                      )}
                    >
                      <Icon className="h-4 w-4 mr-3" />
                      {item.title}
                    </Button>
                  </Link>
                )
              })}
            </nav>

            {/* Mobile User Section */}
            <div className="mt-4 pt-4 border-t border-white/20">
              <div className="flex items-center space-x-3 mb-3">
                <div className="h-10 w-10 bg-white/20 rounded-full flex items-center justify-center">
                  <span className="text-lg font-medium">{user?.name?.charAt(0) || "U"}</span>
                </div>
                <div>
                  <p className="font-medium">{user?.name || "User"}</p>
                  <Badge variant="outline" className="text-xs border-white/30 text-white">
                    {user?.role || "staff"}
                  </Badge>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex space-x-2">
                  <Button variant="ghost" size="sm" className="flex-1 text-white hover:bg-white/10">
                    <Bell className="h-4 w-4 mr-2" />
                    Notifications
                  </Button>
                  <Button variant="ghost" size="sm" className="flex-1 text-white hover:bg-white/10">
                    <Settings className="h-4 w-4 mr-2" />
                    Settings
                  </Button>
                </div>
                <div className="flex space-x-2">
                  <div className="flex-1 flex justify-center">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        const html = document.documentElement;
                        if (html.classList.contains('dark')) {
                          html.classList.remove('dark');
                          localStorage.setItem('theme', 'light');
                        } else {
                          html.classList.add('dark');
                          localStorage.setItem('theme', 'dark');
                        }
                      }}
                      className="text-white hover:bg-white/10 border border-white/20"
                      title="Toggle theme"
                    >
                      <Sun className="h-[1.2rem] w-[1.2rem] rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                      <Moon className="absolute h-[1.2rem] w-[1.2rem] rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
                      <span className="sr-only">Toggle theme</span>
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleLogout} className="flex-1 text-white hover:bg-white/10 hover:bg-red-500/20">
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
