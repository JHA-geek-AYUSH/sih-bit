"use client"

import type React from "react"
import { useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/hooks/use-auth"
import { TopNavigation } from "./top-navigation"
import ChatbotWidget from "@/components/chatbot/chatbot-widget"
import { AuthGuard } from "@/components/auth/auth-guard"
import { AuthCheck } from "@/components/auth/auth-check"

/**
 * BACKEND INTEGRATION NOTES:
 * - Add session validation middleware
 * - Implement proper authentication checks
 * - Add loading states for auth verification
 * - Handle token refresh logic
 * - Add chatbot conversation persistence
 * - Implement role-based chatbot features
 */

interface DashboardLayoutProps {
  children: React.ReactNode
}

export function DashboardLayout({ children }: DashboardLayoutProps) {
  return (
    <>
      <AuthCheck />
      <AuthGuard>
        <div className="min-h-screen bg-background">
          <TopNavigation />
          <main className="max-w-7xl mx-auto px-4 py-6">{children}</main>
          <ChatbotWidget />
        </div>
      </AuthGuard>
    </>
  )
}
