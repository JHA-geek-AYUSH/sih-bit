"use client"

import { useState } from "react"
import { PerformanceCharts } from "./performance-charts"
import type { ChartDataPoint } from "@/lib/analytics-data"

// Mock data for testing
const mockIssueTrends: ChartDataPoint[] = [
  { date: "2025-01-01", value: 10, category: "Infrastructure" },
  { date: "2025-01-02", value: 15, category: "Infrastructure" },
  { date: "2025-01-03", value: 8, category: "Infrastructure" },
]

const mockResponseTime: ChartDataPoint[] = [
  { date: "2025-01-01", value: 24, category: "Response Time" },
  { date: "2025-01-02", value: 18, category: "Response Time" },
  { date: "2025-01-03", value: 32, category: "Response Time" },
]

const mockSatisfaction: ChartDataPoint[] = [
  { date: "2025-01-01", value: 85, category: "Satisfaction" },
  { date: "2025-01-02", value: 92, category: "Satisfaction" },
  { date: "2025-01-03", value: 88, category: "Satisfaction" },
]

const mockDepartment: ChartDataPoint[] = [
  { date: "Public Works", value: 75, category: "Department" },
  { date: "Sanitation", value: 82, category: "Department" },
  { date: "Utilities", value: 68, category: "Department" },
]

export function TestCharts() {
  const [timeRange, setTimeRange] = useState("7d")
  
  const handleTimeRangeChange = (newRange: string) => {
    console.log("🧪 Test: Time range changed to:", newRange)
    setTimeRange(newRange)
  }
  
  const handleRefresh = () => {
    console.log("🧪 Test: Refresh called")
  }
  
  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Isolated Chart Test</h1>
      <p className="mb-6 text-muted-foreground">
        This is a test of the PerformanceCharts component outside of the Tabs context.
      </p>
      
      <PerformanceCharts
        issueTrends={mockIssueTrends}
        responseTimeData={mockResponseTime}
        satisfactionData={mockSatisfaction}
        departmentData={mockDepartment}
        onTimeRangeChange={handleTimeRangeChange}
        onRefresh={handleRefresh}
      />
    </div>
  )
}
