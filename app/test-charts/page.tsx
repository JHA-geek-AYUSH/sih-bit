"use client"

import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { TestCharts } from "@/components/analytics/test-charts"

export default function TestChartsPage() {
  return (
    <ProtectedRoute requiredPermission="analytics.view">
      <DashboardLayout>
        <TestCharts />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
