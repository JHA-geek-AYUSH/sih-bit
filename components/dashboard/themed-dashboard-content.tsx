"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchDashboardDataSafe, type DashboardData } from "@/lib/api/dashboard"
import { BarChart3, FileText, Users, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { NavigationBlocker } from "@/components/navigation-blocker"

export function ThemedDashboardContent() {
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadDashboardData = async () => {
      try {
        console.log('🎯 Loading dashboard data from MongoDB...')
        const dashboardDataResult = await fetchDashboardDataSafe()
        setDashboardData(dashboardDataResult)
        console.log('✅ Dashboard data loaded successfully')
      } catch (error) {
        console.error("❌ Failed to load dashboard data:", error)
      } finally {
        setIsLoading(false)
      }
    }

    loadDashboardData()
  }, [])

  if (isLoading) {
    return (
      <>
        <NavigationBlocker />
        <DashboardLayout>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p className="text-muted-foreground">Loading dashboard...</p>
            </div>
          </div>
        </DashboardLayout>
      </>
    )
  }

  return (
    <>
      <NavigationBlocker />
      <DashboardLayout>
        <div className="space-y-6">
        {/* Page Header */}
        <div className="border-b border-border pb-4">
          <h1 className="text-2xl font-bold text-foreground">Jharkhand Municipal Corporation Dashboard</h1>
          <p className="text-muted-foreground mt-1">Digital governance operations summary and key performance indicators</p>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Total Issues</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{dashboardData?.totalIssues || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Citizen reported issues</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Pending Issues</CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{dashboardData?.pendingIssues || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Awaiting resolution</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Resolved Issues</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{dashboardData?.resolvedIssues || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Successfully completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Active Staff</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{dashboardData?.activeStaff || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Currently online</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Quick Actions</CardTitle>
            <CardDescription>Common municipal administration tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <FileText className="h-6 w-6 text-blue-600 mb-2" />
                <h3 className="font-medium text-foreground">Citizen Issues</h3>
                <p className="text-sm text-muted-foreground">Manage citizen complaints</p>
              </div>
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <BarChart3 className="h-6 w-6 text-green-600 mb-2" />
                <h3 className="font-medium text-foreground">Performance Reports</h3>
                <p className="text-sm text-muted-foreground">Municipal analytics</p>
              </div>
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <Users className="h-6 w-6 text-purple-600 mb-2" />
                <h3 className="font-medium text-foreground">Community Programs</h3>
                <p className="text-sm text-muted-foreground">Citizen engagement</p>
              </div>
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <AlertTriangle className="h-6 w-6 text-red-600 mb-2" />
                <h3 className="font-medium text-foreground">Emergency Issues</h3>
                <p className="text-sm text-muted-foreground">High priority items</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Real-time Statistics */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-foreground">Issues by Category</CardTitle>
              <CardDescription>Distribution of issues by type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboardData && Object.entries(dashboardData.issuesByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize text-foreground">{category.replace('_', ' ')}</span>
                    <div className="flex items-center gap-2">
                      <div className="bg-primary/10 px-2 py-1 rounded text-sm font-medium text-primary">
                        {count}
                      </div>
                    </div>
                  </div>
                ))}
                {!dashboardData || Object.keys(dashboardData.issuesByCategory).length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No data available</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-foreground">Performance Metrics</CardTitle>
              <CardDescription>Key performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">Average Resolution Time</p>
                    <p className="text-xs text-muted-foreground">Time to resolve issues</p>
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    {dashboardData?.avgResolutionTime || 0}h
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">Resolution Rate</p>
                    <p className="text-xs text-muted-foreground">Issues resolved vs total</p>
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    {dashboardData?.citizenSatisfaction || 0}%
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">Critical Issues</p>
                    <p className="text-xs text-muted-foreground">High priority items</p>
                  </div>
                  <div className="text-lg font-bold text-red-600">
                    {dashboardData?.criticalIssues || 0}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">Response Time</p>
                    <p className="text-xs text-muted-foreground">Average response time</p>
                  </div>
                  <div className="text-lg font-bold text-primary">
                    {dashboardData?.responseTime || 24}h
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">Recent Activity</CardTitle>
            <CardDescription>Latest municipal activities and updates</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Issue Resolved</p>
                  <p className="text-xs text-muted-foreground">Street light repair completed in Sector 12</p>
                  <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                <Clock className="h-5 w-5 text-amber-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">New Issue Reported</p>
                  <p className="text-xs text-muted-foreground">Water supply disruption in Ward 5</p>
                  <p className="text-xs text-muted-foreground mt-1">4 hours ago</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                <Users className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">Staff Assignment</p>
                  <p className="text-xs text-muted-foreground">Maintenance team assigned to garbage collection issue</p>
                  <p className="text-xs text-muted-foreground mt-1">6 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        </div>
      </DashboardLayout>
    </>
  )
}
