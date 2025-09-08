import { getServerSession } from "next-auth"
import { authConfig } from "@/auth.config"
import { redirect } from "next/navigation"
import { ThemedDashboardContent } from "@/components/dashboard/themed-dashboard-content"
export default async function DashboardPage() {
  // Server-side authentication check - blocks access immediately
  const session = await getServerSession(authConfig)
  
  if (!session) {
    console.log('Dashboard: No session found, redirecting to login')
    redirect('/')
  }
  
  return <ThemedDashboardContent />
}
