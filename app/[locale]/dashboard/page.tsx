import { getServerSession } from "next-auth"
import { authConfig } from "@/auth.config"
import { redirect } from "next/navigation"
import { MultilingualDashboardContent } from "@/components/dashboard/multilingual-dashboard-content"

interface DashboardPageProps {
  params: Promise<{ locale: string }>
}

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { locale } = await params
  
  // Server-side authentication check - blocks access immediately
  const session = await getServerSession(authConfig)
  
  if (!session) {
    console.log('Dashboard: No session found, redirecting to login')
    redirect(`/${locale}`)
  }
  
  return <MultilingualDashboardContent locale={locale} />
}
