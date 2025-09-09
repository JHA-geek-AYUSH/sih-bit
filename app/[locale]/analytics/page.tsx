"use client"

import React, { useState, useEffect } from "react"
import { ProtectedRoute } from "@/components/auth/protected-route"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { useAuth } from "@/hooks/use-auth"
import { AnalyticsTabsWrapper } from "@/components/analytics/custom-analytics-tabs"
import { BarChart3, TrendingUp, FileText, Target } from "lucide-react"
import { MetricsOverview } from "@/components/analytics/metrics-overview"
import { PerformanceCharts } from "@/components/analytics/performance-charts"
import { ReportGenerator } from "@/components/analytics/report-generator"
import {
  fetchReportTemplates,
  type AnalyticsMetric,
  type ChartDataPoint,
  type ReportTemplate,
  type PerformanceIndicator,
} from "@/lib/analytics-data"
import { toast } from "@/components/ui/use-toast"
import { useTranslation } from "@/lib/i18n-utils"

interface AnalyticsPageProps {
  params: Promise<{ locale: string }>
}

function AnalyticsContent({ locale }: { locale: string }) {
  const { user, logout, isLoading: authLoading } = useAuth()
  const { t } = useTranslation()
  const [metrics, setMetrics] = useState<AnalyticsMetric[]>([])
  const [issueTrends, setIssueTrends] = useState<ChartDataPoint[]>([])
  const [responseTimeData, setResponseTimeData] = useState<ChartDataPoint[]>([])
  const [satisfactionData, setSatisfactionData] = useState<ChartDataPoint[]>([])
  const [departmentData, setDepartmentData] = useState<ChartDataPoint[]>([])
  const [reportTemplates, setReportTemplates] = useState<ReportTemplate[]>([])
  const [performanceIndicators, setPerformanceIndicators] = useState<PerformanceIndicator[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [currentDateRange, setCurrentDateRange] = useState('7d')
  const [activeTab, setActiveTab] = useState('overview') // Control tab state here

  // Debug component re-renders
  React.useEffect(() => {
    console.log('🔄 [DEBUG] AnalyticsContent re-rendered, activeTab:', activeTab)
  })

  const loadAnalyticsData = async (dateRange: string = currentDateRange) => {
    try {
      console.log('🔄 Loading real-time analytics data for range:', dateRange);
      setIsLoading(true);
      
      // Fetch real-time data from API with date range
      const response = await fetch(`/api/analytics?type=all&dateRange=${dateRange}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch analytics: ${response.statusText}`);
      }
        
        const data = await response.json();
        console.log('✅ Analytics data received:', data);
        
        // Set metrics data
        if (data.metrics) {
          setMetrics(data.metrics);
        }
        
        // Set chart data
        if (data.charts) {
          setIssueTrends(data.charts.issueTrends || []);
          setResponseTimeData(data.charts.responseTime || []);
          setSatisfactionData(data.charts.satisfaction || []);
          setDepartmentData(data.charts.departmentPerformance || []);
        }
        
        // Set performance indicators
        if (data.performance) {
          setPerformanceIndicators(data.performance);
        }
        
        // Fetch real report templates from database
        const templatesResponse = await fetch('/api/templates');
        if (templatesResponse.ok) {
          const templatesData = await templatesResponse.json();
          setReportTemplates(templatesData.templates || []);
          console.log('✅ Templates loaded:', templatesData.templates?.length || 0);
        } else {
          console.error('❌ Failed to load templates:', templatesResponse.statusText);
          // Fallback to mock data if API fails
          const templatesData = await fetchReportTemplates();
          setReportTemplates(templatesData);
        }
        
        toast({
          title: t('analytics.refreshData'),
          description: t('analytics.loading'),
          duration: 3000,
        });
        
      } catch (error) {
        console.error("Failed to load analytics data:", error);
        toast({
          variant: "destructive",
          title: t('common.error'),
          description: error instanceof Error ? error.message : t('analytics.noDataAvailable'),
          duration: 5000,
        });
        
        // Fallback to empty data
        setMetrics([]);
        setIssueTrends([]);
        setResponseTimeData([]);
        setSatisfactionData([]);
        setDepartmentData([]);
        setPerformanceIndicators([]);
      } finally {
        setIsLoading(false);
      }
    };

  useEffect(() => {
    if (!authLoading) {
      loadAnalyticsData();
    }
  }, [authLoading])

  const handleTimeRangeChange = async (newRange: string) => {
    setCurrentDateRange(newRange);
    await loadAnalyticsData(newRange);
  };

  const handleRefresh = async () => {
    await loadAnalyticsData(currentDateRange);
  };

  const handleGenerateReport = async (templateId: string) => {
    console.log("🔄 Generating report for template:", templateId);
    
    try {
      // Show loading toast
      toast({
        title: t('analytics.generateReport'),
        description: t('analytics.downloadPDF'),
        duration: 3000,
      });

      // Get report template info
      const template = reportTemplates.find(t => t.id === templateId);
      const templateName = template?.name || 'Municipal Report';

      const response = await fetch('/api/reports/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          templateId,
          format: 'json' // Get JSON data to generate PDF client-side
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to generate report: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Report data received:', result);

      // Generate PDF using jsPDF client-side
      const { generatePDFReport } = await import('@/lib/pdf-generator');
      
      console.log('📋 Generating PDF with jsPDF...');
      const pdfBytes = generatePDFReport(result.data, templateName);
      
      // Create downloadable PDF blob
      const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(pdfBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `municipal_report_${templateName.replace(/\s+/g, '_')}_${Date.now()}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Show success notification
      toast({
        title: t('analytics.downloadPDF'),
        description: `${t('common.success')} - ${templateName}`,
        duration: 5000,
      });

      console.log('✅ PDF downloaded successfully!');

    } catch (error) {
      console.error('❌ Failed to generate PDF report:', error);
      toast({
        variant: "destructive",
        title: "PDF Generation Failed",
        description: error instanceof Error ? error.message : "Failed to generate PDF report",
        duration: 5000,
      });
    }
  }

  const handleCreateTemplate = async (template: Omit<ReportTemplate, "id" | "lastGenerated" | "nextScheduled">) => {
    try {
      const response = await fetch('/api/templates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(template)
      });

      if (!response.ok) {
        throw new Error(`Failed to create template: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Template created:', result.template);
      
      // Add new template to the front of the list
      setReportTemplates((prev) => [result.template, ...prev]);
      
      toast({
        title: t('common.success'),
        description: `"${template.name}" ${t('common.save')}`,
        duration: 3000,
      });
      
    } catch (error) {
      console.error('❌ Failed to create template:', error);
      toast({
        variant: "destructive",
        title: "Creation Failed",
        description: error instanceof Error ? error.message : "Failed to create template",
        duration: 5000,
      });
    }
  }

  const handleUpdateTemplate = async (templateId: string, updates: Partial<ReportTemplate>) => {
    try {
      const response = await fetch(`/api/templates/${templateId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates)
      });

      if (!response.ok) {
        throw new Error(`Failed to update template: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Template updated:', result.template);
      
      // Update the template in the list
      setReportTemplates((prev) =>
        prev.map((template) => (template.id === templateId ? result.template : template)),
      );
      
      toast({
        title: "Template Updated",
        description: "Changes have been saved to database",
        duration: 3000,
      });
      
    } catch (error) {
      console.error('❌ Failed to update template:', error);
      toast({
        variant: "destructive",
        title: "Update Failed",
        description: error instanceof Error ? error.message : "Failed to update template",
        duration: 5000,
      });
    }
  }

  const handleDeleteTemplate = async (templateId: string) => {
    const templateName = reportTemplates.find(t => t.id === templateId)?.name || 'Template';
    
    try {
      const response = await fetch(`/api/templates/${templateId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error(`Failed to delete template: ${response.statusText}`);
      }

      const result = await response.json();
      console.log('✅ Template deleted:', result.deletedTemplate);
      
      // Remove template from the list
      setReportTemplates((prev) => prev.filter((template) => template.id !== templateId));
      
      toast({
        title: "Template Deleted",
        description: `"${templateName}" has been permanently deleted from database`,
        duration: 3000,
      });
      
    } catch (error) {
      console.error('❌ Failed to delete template:', error);
      toast({
        variant: "destructive",
        title: "Deletion Failed",
        description: error instanceof Error ? error.message : "Failed to delete template",
        duration: 5000,
      });
    }
  }

  const handleGenerateSystemReport = async (reportType: 'daily' | 'weekly' | 'monthly' | 'yearly') => {
    console.log(`🔄 Generating ${reportType} system report...`);
    
    try {
      // Show loading toast
      toast({
        title: "Generating System Report",
        description: `Please wait while we generate your ${reportType} PDF report...`,
        duration: 3000,
      });

      const response = await fetch('/api/reports/system', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ reportType })
      });

      if (!response.ok) {
        throw new Error(`Failed to generate ${reportType} report: ${response.statusText}`);
      }

      const result = await response.json();
      console.log(`✅ ${reportType} report data received:`, result);

      // Generate PDF using jsPDF client-side
      const { generateSystemReportPDF } = await import('@/lib/pdf-generator');
      
      console.log(`📋 Generating ${reportType} PDF with jsPDF...`);
      // Extract the actual report data from the API response
      const reportData = result.data || result;
      const pdfBytes = generateSystemReportPDF(reportData, reportType);
      
      // Create downloadable PDF blob
      const pdfBlob = new Blob([pdfBytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(pdfBlob);
      
      const link = document.createElement('a');
      link.href = url;
      link.download = `jharkhand_municipal_${reportType}_report_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      // Show success notification
      toast({
        title: "System Report Generated",
        description: `Successfully generated ${reportType} report with comprehensive municipal data`,
        duration: 5000,
      });

      console.log(`✅ ${reportType} PDF downloaded successfully!`);

    } catch (error) {
      console.error(`❌ Failed to generate ${reportType} system report:`, error);
      toast({
        variant: "destructive",
        title: "System Report Generation Failed",
        description: error instanceof Error ? error.message : `Failed to generate ${reportType} system report`,
        duration: 5000,
      });
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('analytics.loading')}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3 pb-4 border-b">
        <div className="p-2 bg-blue-600 rounded-lg">
          <BarChart3 className="h-6 w-6 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-foreground">{t('analytics.title')}</h1>
          <p className="text-muted-foreground">
            {t('analytics.overview')} - {t('analytics.performanceMetrics')}
          </p>
        </div>
      </div>

      {/* Main Content */}
      <AnalyticsTabsWrapper
        value={activeTab}
        onValueChange={setActiveTab}
        overviewContent={<MetricsOverview metrics={metrics} />}
        chartsContent={
          <PerformanceCharts
            issueTrends={issueTrends}
            responseTimeData={responseTimeData}
            satisfactionData={satisfactionData}
            departmentData={departmentData}
            onTimeRangeChange={handleTimeRangeChange}
            onRefresh={handleRefresh}
          />
        }
        reportsContent={
          <ReportGenerator
            templates={reportTemplates}
            onGenerateReport={handleGenerateReport}
            onCreateTemplate={handleCreateTemplate}
            onUpdateTemplate={handleUpdateTemplate}
            onDeleteTemplate={handleDeleteTemplate}
            onGenerateSystemReport={handleGenerateSystemReport}
          />
        }
        kpisContent={
          <div className="text-center py-12">
            <Target className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h3 className="text-xl font-semibold mb-2">{t('analytics.kpiOverview')}</h3>
            <p className="text-muted-foreground">
              {t('analytics.kpiOverview')} - {t('analytics.realTimeUpdates')}
            </p>
          </div>
        }
      />
    </div>
  )
}

export default function AnalyticsPage({ params }: AnalyticsPageProps) {
  const [locale, setLocale] = React.useState('')
  const { t } = useTranslation()
  
  React.useEffect(() => {
    params.then(({ locale }) => setLocale(locale))
  }, [params])
  
  if (!locale) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('common.loading')}</p>
        </div>
      </div>
    )
  }
  
  return (
    <ProtectedRoute requiredPermission="analytics.view">
      <DashboardLayout>
        <AnalyticsContent locale={locale} />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
