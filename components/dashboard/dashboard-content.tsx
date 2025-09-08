"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchDashboardDataSafe, type DashboardData } from "@/lib/api/dashboard"
import { BarChart3, FileText, Users, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { NavigationBlocker } from "@/components/navigation-blocker"

export function DashboardContent() {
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

          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Pending Issues</CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{dashboardData?.pendingIssues || 0}</div>
              <p className="text-xs text-slate-500 mt-1">Awaiting resolution</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Resolved Issues</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{dashboardData?.resolvedIssues || 0}</div>
              <p className="text-xs text-slate-500 mt-1">Successfully completed</p>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-slate-600">Active Staff</CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{dashboardData?.activeStaff || 0}</div>
              <p className="text-xs text-slate-500 mt-1">Currently online</p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Quick Actions</CardTitle>
            <CardDescription>Common municipal administration tasks</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                <FileText className="h-6 w-6 text-blue-600 mb-2" />
                <h3 className="font-medium text-slate-900">Citizen Issues</h3>
                <p className="text-sm text-slate-600">Manage citizen complaints</p>
              </div>
              <div className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                <BarChart3 className="h-6 w-6 text-green-600 mb-2" />
                <h3 className="font-medium text-slate-900">Performance Reports</h3>
                <p className="text-sm text-slate-600">Municipal analytics</p>
              </div>
              <div className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                <Users className="h-6 w-6 text-purple-600 mb-2" />
                <h3 className="font-medium text-slate-900">Community Programs</h3>
                <p className="text-sm text-slate-600">Citizen engagement</p>
              </div>
              <div className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors">
                <AlertTriangle className="h-6 w-6 text-red-600 mb-2" />
                <h3 className="font-medium text-slate-900">Emergency Issues</h3>
                <p className="text-sm text-slate-600">High priority items</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Real-time Statistics */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Issues by Category</CardTitle>
              <CardDescription>Distribution of issues by type</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboardData && Object.entries(dashboardData.issuesByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize">{category.replace('_', ' ')}</span>
                    <div className="flex items-center gap-2">
                      <div className="bg-blue-100 px-2 py-1 rounded text-sm font-medium text-blue-800">
                        {count}
                      </div>
                    </div>
                  </div>
                ))}
                {!dashboardData || Object.keys(dashboardData.issuesByCategory).length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-4">No data available</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="border-slate-200">
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-slate-900">Performance Metrics</CardTitle>
              <CardDescription>Key performance indicators</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Average Resolution Time</p>
                    <p className="text-xs text-slate-500">Time to resolve issues</p>
                  </div>
                  <div className="text-lg font-bold text-slate-900">
                    {dashboardData?.avgResolutionTime || 0}h
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Resolution Rate</p>
                    <p className="text-xs text-slate-500">Issues resolved vs total</p>
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    {dashboardData?.citizenSatisfaction || 0}%
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-slate-900">Critical Issues</p>
                    <p className="text-xs text-slate-500">High priority items</p>
                  </div>
                  <div className="text-lg font-bold text-red-600">
                    {dashboardData?.criticalIssues || 0}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Issues */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Recent Issues</CardTitle>
            <CardDescription>Latest reported issues from MongoDB</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {dashboardData?.recentIssues?.slice(0, 5).map((issue) => (
                <div key={issue.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
                  <div className="flex-1">
                    <h4 className="font-medium text-slate-900 truncate">{issue.title}</h4>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`text-xs px-2 py-1 rounded ${
                        issue.status === 'open' ? 'bg-red-100 text-red-800' :
                        issue.status === 'in-progress' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {issue.status}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        issue.priority === 'critical' ? 'bg-red-100 text-red-800' :
                        issue.priority === 'high' ? 'bg-orange-100 text-orange-800' :
                        issue.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-green-100 text-green-800'
                      }`}>
                        {issue.priority}
                      </span>
                      <span className="text-xs text-slate-500">
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="ml-4">
                    <button 
                      onClick={() => router.push(`/issues/${issue.id}`)}
                      className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                    >
                      View
                    </button>
                  </div>
                </div>
              )) || (
                <p className="text-sm text-slate-500 text-center py-8">No recent issues found</p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Jharkhand-specific integration section */}
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-slate-900">Jharkhand Government Integrations</CardTitle>
            <CardDescription>Ready for integration with state government systems</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              <div className="p-4 border border-dashed border-slate-300 rounded-lg text-center">
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-blue-600 font-semibold">JH</span>
                </div>
                <h3 className="font-medium text-slate-900">Jharkhand Portal</h3>
                <p className="text-sm text-slate-600">State government integration</p>
              </div>
              <div className="p-4 border border-dashed border-slate-300 rounded-lg text-center">
                <div className="h-8 w-8 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-green-600 font-semibold">AA</span>
                </div>
                <h3 className="font-medium text-slate-900">Aadhaar Services</h3>
                <p className="text-sm text-slate-600">Citizen authentication</p>
              </div>
              <div className="p-4 border border-dashed border-slate-300 rounded-lg text-center">
                <div className="h-8 w-8 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-2">
                  <span className="text-purple-600 font-semibold">DG</span>
                </div>
                <h3 className="font-medium text-slate-900">Digital India</h3>
                <p className="text-sm text-slate-600">National programs</p>
              </div>
            </div>
          </CardContent>
        </Card>
        </div>
      </DashboardLayout>
    </>
  )
}
