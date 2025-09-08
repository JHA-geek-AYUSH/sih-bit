"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts"
import { Download, RefreshCw, TrendingUp } from "lucide-react"
import { useState } from "react"
import { toast } from "@/components/ui/use-toast"
import type { ChartDataPoint } from "@/lib/analytics-data"

interface PerformanceChartsProps {
  issueTrends: ChartDataPoint[]
  responseTimeData: ChartDataPoint[]
  satisfactionData: ChartDataPoint[]
  departmentData: ChartDataPoint[]
  onTimeRangeChange?: (timeRange: string) => void
  onRefresh?: () => void
}

/**
 * Performance Charts Component
 *
 * BACKEND IMPLEMENTATION NOTES:
 * - Implement real-time chart data updates with WebSocket
 * - Add interactive chart features (zoom, pan, drill-down)
 * - Implement chart data export functionality
 * - Add custom date range selection and filtering
 * - Consider implementing chart annotations and alerts
 * - Add comparative analysis features
 * - Implement chart sharing and embedding capabilities
 */
export function PerformanceCharts({
  issueTrends,
  responseTimeData,
  satisfactionData,
  departmentData,
  onTimeRangeChange,
  onRefresh,
}: PerformanceChartsProps) {
  const [timeRange, setTimeRange] = useState("7d")
  const [isExporting, setIsExporting] = useState(false)
  
  const handleTimeRangeChange = (newRange: string) => {
    console.log('📅 [DEBUG] Time range change:', newRange)
    console.log('📅 [DEBUG] Current URL:', window.location.href)
    console.log('📅 [DEBUG] onTimeRangeChange exists:', !!onTimeRangeChange)
    
    setTimeRange(newRange)
    
    if (onTimeRangeChange) {
      console.log('📅 [DEBUG] Calling onTimeRangeChange...')
      try {
        onTimeRangeChange(newRange)
        console.log('📅 [DEBUG] onTimeRangeChange completed')
      } catch (error) {
        console.error('❌ [ERROR] onTimeRangeChange failed:', error)
      }
    }
    
    // Check if URL changed
    setTimeout(() => {
      console.log('📅 [DEBUG] URL after time range change:', window.location.href)
    }, 100)
  }
  
  const handleRefresh = () => {
    console.log('🔄 [DEBUG] Refresh button clicked!')
    console.log('🔄 [DEBUG] Current URL:', window.location.href)
    console.log('🔄 [DEBUG] onRefresh function exists:', !!onRefresh)
    
    if (onRefresh) {
      console.log('🔄 [DEBUG] Calling onRefresh...')
      onRefresh()
      console.log('🔄 [DEBUG] onRefresh completed')
    }
    
    // Check if URL changed after refresh
    setTimeout(() => {
      console.log('🔄 [DEBUG] URL after refresh:', window.location.href)
    }, 100)
  }
  
  const handleExport = async () => {
    if (isExporting) return
    setIsExporting(true)
    toast({ title: 'Exporting Charts', description: 'Please wait while we generate the PDF...', duration: 2000 })
    
    try {
      // Import jsPDF and html2canvas for chart export
      const { jsPDF } = await import('jspdf')
      const html2canvas = await import('html2canvas')
      
      // Create a new PDF document
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()
      
      // Add title
      pdf.setFontSize(20)
      pdf.text('Performance Analytics Charts', 20, 20)
      
      pdf.setFontSize(12)
      pdf.text(`Generated on: ${new Date().toLocaleDateString()}`, 20, 30)
      pdf.text(`Time Range: ${timeRange === '7d' ? 'Last 7 days' : timeRange === '30d' ? 'Last 30 days' : timeRange === '90d' ? 'Last 90 days' : 'Last year'}`, 20, 38)
      
      let yPosition = 50
      
      // Find all chart containers  
      const chartContainers = document.querySelectorAll('.recharts-wrapper')
      
      if (chartContainers.length === 0) {
        toast({ 
          title: 'No Charts Found', 
          description: 'No charts are currently displayed to export.', 
          variant: 'destructive',
          duration: 3000 
        })
        return
      }
      
      console.log(`📥 Found ${chartContainers.length} charts to export`)
      
      // Export each chart
      for (let i = 0; i < chartContainers.length; i++) {
        const container = chartContainers[i] as HTMLElement
        const card = container.closest('.bg-card, .border') as HTMLElement
        
        if (card) {
          // Get the chart title from the card header with multiple selectors
          const titleElement = card.querySelector('h3, h4, .font-semibold, [class*="title"], .text-lg, .text-xl')
          let chartTitle = titleElement?.textContent?.trim() || `Chart ${i + 1}`
          
          // Clean up common title patterns
          chartTitle = chartTitle.replace(/^(Performance Analytics|Chart|Graph)/i, '').trim()
          if (!chartTitle) chartTitle = `Chart ${i + 1}`
          
          try {
            // Convert chart to canvas
            const canvas = await html2canvas.default(container, {
              backgroundColor: '#ffffff',
              scale: 2, // Higher resolution
              logging: false,
              useCORS: true,
              allowTaint: true
            })
            
            // Convert canvas to image data
            const imgData = canvas.toDataURL('image/png')
            
            // Calculate dimensions to fit in PDF
            const imgWidth = pageWidth - 40
            const imgHeight = (canvas.height * imgWidth) / canvas.width
            
            // Add new page if needed (except for first chart)
            if (i > 0) {
              pdf.addPage()
              yPosition = 20
            }
            
            // Add chart title
            pdf.setFontSize(14)
            pdf.text(chartTitle, 20, yPosition)
            yPosition += 10
            
            // Add chart image
            pdf.addImage(imgData, 'PNG', 20, yPosition, imgWidth, imgHeight)
            
            console.log(`📥 Exported chart: ${chartTitle}`)
            
          } catch (chartError) {
            console.error(`Error exporting chart ${i + 1}:`, chartError)
            // Add error message to PDF
            pdf.setFontSize(12)
            pdf.text(`Error exporting ${chartTitle}`, 20, yPosition)
            yPosition += 20
          }
        }
      }
      
      // Add summary data page
      pdf.addPage()
      pdf.setFontSize(16)
      pdf.text('Summary Data', 20, 20)
      
      pdf.setFontSize(12)
      let summaryY = 35
      
      // Add chart data summary
      if (issueTrends.length > 0) {
        pdf.text('Issue Trends:', 20, summaryY)
        summaryY += 8
        issueTrends.slice(0, 10).forEach((item, index) => {
          pdf.text(`${item.date}: ${item.value}`, 25, summaryY)
          summaryY += 6
        })
        summaryY += 5
      }
      
      if (responseTimeData.length > 0) {
        pdf.text('Response Time Data:', 20, summaryY)
        summaryY += 8
        responseTimeData.slice(0, 10).forEach((item, index) => {
          pdf.text(`${item.date}: ${item.value} hours`, 25, summaryY)
          summaryY += 6
        })
      }
      
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-')
      const filename = `jharkhand-municipal-charts-${timestamp}.pdf`
      
      // Save the PDF
      pdf.save(filename)
      
      toast({ 
        title: 'Export Successful!', 
        description: `Charts exported as ${filename}`,
        duration: 4000 
      })
      
      console.log('✅ Charts exported successfully as PDF:', filename)
      
    } catch (error) {
      console.error('❌ Export failed:', error)
      
      // Fallback: simple data export as JSON
      try {
        const exportData = {
          timestamp: new Date().toISOString(),
          timeRange,
          data: {
            issueTrends,
            responseTimeData,
            satisfactionData,
            departmentData
          }
        }
        
        const dataStr = JSON.stringify(exportData, null, 2)
        const dataBlob = new Blob([dataStr], { type: 'application/json' })
        const url = URL.createObjectURL(dataBlob)
        
        const link = document.createElement('a')
        link.href = url
        link.download = `jharkhand-municipal-data-${new Date().toISOString().slice(0, 10)}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        URL.revokeObjectURL(url)
        
        console.log('✅ Data exported as JSON fallback')
        
      } catch (fallbackError) {
        console.error('❌ Fallback export also failed:', fallbackError)
        toast({ 
          title: 'Export Failed', 
          description: 'Unable to export charts. Please try again.', 
          variant: 'destructive',
          duration: 4000 
        })
      }
    } finally {
      setIsExporting(false)
    }
  }

  const COLORS = ["#6366f1", "#d97706", "#4b5563", "#ea580c", "#10b981"]

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-background border border-border p-3 rounded-lg shadow-lg">
          <p className="font-medium text-foreground">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} style={{ color: entry.color }}>
              {entry.dataKey}: {entry.value}
              {entry.dataKey.includes("Rate") || entry.dataKey.includes("Satisfaction") ? "%" : ""}
            </p>
          ))}
        </div>
      )
    }
    return null
  }

  // Remove component click handler that might interfere with tabs

  // Simple button components matching Reports tab pattern
  const RefreshButton = () => (
    <Button
      variant="outline"
      size="sm"
      onClick={() => handleRefresh()}
    >
      <RefreshCw className="h-4 w-4 mr-2" />
      Refresh
    </Button>
  )

  const ExportButton = () => (
    <Button
      variant="outline"
      size="sm"
      onClick={() => handleExport()}
      disabled={isExporting}
    >
      {isExporting ? (
        <>
          <div className="animate-spin h-4 w-4 mr-2 border-2 border-t-transparent border-current rounded-full" />
          Exporting...
        </>
      ) : (
        <>
          <Download className="h-4 w-4 mr-2" />
          Export PDF
        </>
      )}
    </Button>
  )

  const TimeRangeSelect = () => (
    <Select value={timeRange} onValueChange={handleTimeRangeChange}>
      <SelectTrigger className="w-32">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="7d">Last 7 days</SelectItem>
        <SelectItem value="30d">Last 30 days</SelectItem>
        <SelectItem value="90d">Last 90 days</SelectItem>
        <SelectItem value="1y">Last year</SelectItem>
      </SelectContent>
    </Select>
  )

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Analytics</h2>
          <p className="text-muted-foreground">Detailed charts and trend analysis</p>
        </div>
        <div className="flex items-center gap-2" role="toolbar">
          <div className="flex items-center gap-2">
            <TimeRangeSelect />
          </div>
          
          <div className="flex items-center gap-2">
            <RefreshButton />
            <ExportButton />
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Issue Trends Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Issue Trends by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={issueTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#6366f1"
                  strokeWidth={2}
                  dot={{ fill: "#6366f1", strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Response Time Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Average Response Time</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={responseTimeData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="value" stroke="#d97706" fill="#d97706" fillOpacity={0.3} />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Satisfaction Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Citizen Satisfaction Trends</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={satisfactionData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{ fill: "#10b981", strokeWidth: 2, r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Department Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Department Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={departmentData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis domain={[0, 100]} />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="value" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Issue Distribution Pie Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Issue Distribution by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-6 lg:grid-cols-2">
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={[
                    { name: "Infrastructure", value: 35, fill: COLORS[0] },
                    { name: "Sanitation", value: 25, fill: COLORS[1] },
                    { name: "Utilities", value: 20, fill: COLORS[2] },
                    { name: "Safety", value: 12, fill: COLORS[3] },
                    { name: "Environment", value: 8, fill: COLORS[4] },
                  ]}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {[0, 1, 2, 3, 4].map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>

            <div className="space-y-4">
              <h4 className="font-semibold">Category Breakdown</h4>
              <div className="space-y-3">
                {[
                  { name: "Infrastructure", value: 35, color: COLORS[0] },
                  { name: "Sanitation", value: 25, color: COLORS[1] },
                  { name: "Utilities", value: 20, color: COLORS[2] },
                  { name: "Safety", value: 12, color: COLORS[3] },
                  { name: "Environment", value: 8, color: COLORS[4] },
                ].map((item) => (
                  <div key={item.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-sm">{item.name}</span>
                    </div>
                    <span className="text-sm font-medium">{item.value}%</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
