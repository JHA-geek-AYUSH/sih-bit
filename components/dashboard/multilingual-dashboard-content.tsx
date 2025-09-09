"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchDashboardDataSafe, type DashboardData } from "@/lib/api/dashboard"
import { BarChart3, FileText, Users, AlertTriangle, CheckCircle, Clock } from "lucide-react"
import { NavigationBlocker } from "@/components/navigation-blocker"
import { useI18n } from "@/hooks/use-i18n"

interface MultilingualDashboardContentProps {
  locale: string
}

export function MultilingualDashboardContent({ locale: initialLocale }: MultilingualDashboardContentProps) {
  const router = useRouter()
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const { t, locale } = useI18n()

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
              <p className="text-muted-foreground">
                {locale === 'hi' ? 'डैशबोर्ड लोड हो रहा है...' : 'Loading dashboard...'}
              </p>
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
          <h1 className="text-2xl font-bold text-foreground">
            {locale === 'hi' ? 'झारखण्ड नगर निगम डैशबोर्ड' : 'Jharkhand Municipal Corporation Dashboard'}
          </h1>
          <p className="text-muted-foreground mt-1">
            {locale === 'hi' 
              ? 'डिजिटल शासन संचालन सारांश और मुख्य प्रदर्शन संकेतक'
              : 'Digital governance operations summary and key performance indicators'
            }
          </p>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {locale === 'hi' ? 'कुल समस्याएं' : 'Total Issues'}
              </CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{dashboardData?.totalIssues || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {locale === 'hi' ? 'नागरिकों द्वारा रिपोर्ट की गई समस्याएं' : 'Citizen reported issues'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {locale === 'hi' ? 'लंबित समस्याएं' : 'Pending Issues'}
              </CardTitle>
              <Clock className="h-4 w-4 text-amber-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-amber-600">{dashboardData?.pendingIssues || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {locale === 'hi' ? 'समाधान की प्रतीक्षा में' : 'Awaiting resolution'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {locale === 'hi' ? 'हल की गई समस्याएं' : 'Resolved Issues'}
              </CardTitle>
              <CheckCircle className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">{dashboardData?.resolvedIssues || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {locale === 'hi' ? 'सफलतापूर्वक पूर्ण' : 'Successfully completed'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {locale === 'hi' ? 'सक्रिय स्टाफ' : 'Active Staff'}
              </CardTitle>
              <Users className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">{dashboardData?.activeStaff || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">
                {locale === 'hi' ? 'वर्तमान में ऑनलाइन' : 'Currently online'}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold text-foreground">
              {locale === 'hi' ? 'त्वरित कार्य' : 'Quick Actions'}
            </CardTitle>
            <CardDescription>
              {locale === 'hi' ? 'सामान्य नगरपालिका प्रशासन कार्य' : 'Common municipal administration tasks'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <FileText className="h-6 w-6 text-blue-600 mb-2" />
                <h3 className="font-medium text-foreground">
                  {locale === 'hi' ? 'नागरिक समस्याएं' : 'Citizen Issues'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locale === 'hi' ? 'नागरिक शिकायतों का प्रबंधन' : 'Manage citizen complaints'}
                </p>
              </div>
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <BarChart3 className="h-6 w-6 text-green-600 mb-2" />
                <h3 className="font-medium text-foreground">
                  {locale === 'hi' ? 'प्रदर्शन रिपोर्ट' : 'Performance Reports'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locale === 'hi' ? 'नगरपालिका विश्लेषण' : 'Municipal analytics'}
                </p>
              </div>
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <Users className="h-6 w-6 text-purple-600 mb-2" />
                <h3 className="font-medium text-foreground">
                  {locale === 'hi' ? 'सामुदायिक कार्यक्रम' : 'Community Programs'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locale === 'hi' ? 'नागरिक भागीदारी' : 'Citizen engagement'}
                </p>
              </div>
              <div className="p-4 border border-border rounded-lg hover:bg-muted cursor-pointer transition-colors">
                <AlertTriangle className="h-6 w-6 text-red-600 mb-2" />
                <h3 className="font-medium text-foreground">
                  {locale === 'hi' ? 'आपातकालीन समस्याएं' : 'Emergency Issues'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {locale === 'hi' ? 'उच्च प्राथमिकता आइटम' : 'High priority items'}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Real-time Statistics */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-foreground">
                {locale === 'hi' ? 'श्रेणी के अनुसार समस्याएं' : 'Issues by Category'}
              </CardTitle>
              <CardDescription>
                {locale === 'hi' ? 'प्रकार के अनुसार समस्याओं का वितरण' : 'Distribution of issues by type'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {dashboardData && Object.entries(dashboardData.issuesByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="text-sm font-medium capitalize text-foreground">
                      {locale === 'hi' 
                        ? getCategoryNameHindi(category)
                        : category.replace('_', ' ')
                      }
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="bg-primary/10 px-2 py-1 rounded text-sm font-medium text-primary">
                        {count}
                      </div>
                    </div>
                  </div>
                ))}
                {!dashboardData || Object.keys(dashboardData.issuesByCategory).length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">
                    {locale === 'hi' ? 'कोई डेटा उपलब्ध नहीं' : 'No data available'}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg font-semibold text-foreground">
                {locale === 'hi' ? 'प्रदर्शन मेट्रिक्स' : 'Performance Metrics'}
              </CardTitle>
              <CardDescription>
                {locale === 'hi' ? 'मुख्य प्रदर्शन संकेतक' : 'Key performance indicators'}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {locale === 'hi' ? 'औसत समाधान समय' : 'Average Resolution Time'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {locale === 'hi' ? 'समस्याओं को हल करने का समय' : 'Time to resolve issues'}
                    </p>
                  </div>
                  <div className="text-lg font-bold text-foreground">
                    {dashboardData?.avgResolutionTime || 0}h
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {locale === 'hi' ? 'समाधान दर' : 'Resolution Rate'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {locale === 'hi' ? 'कुल बनाम हल की गई समस्याएं' : 'Issues resolved vs total'}
                    </p>
                  </div>
                  <div className="text-lg font-bold text-green-600">
                    {dashboardData?.citizenSatisfaction || 0}%
                  </div>
                </div>
                
                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {locale === 'hi' ? 'गंभीर समस्याएं' : 'Critical Issues'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {locale === 'hi' ? 'उच्च प्राथमिकता आइटम' : 'High priority items'}
                    </p>
                  </div>
                  <div className="text-lg font-bold text-red-600">
                    {dashboardData?.criticalIssues || 0}
                  </div>
                </div>

                <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {locale === 'hi' ? 'प्रतिक्रिया समय' : 'Response Time'}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {locale === 'hi' ? 'औसत प्रतिक्रिया समय' : 'Average response time'}
                    </p>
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
            <CardTitle className="text-lg font-semibold text-foreground">
              {locale === 'hi' ? 'हाल की गतिविधि' : 'Recent Activity'}
            </CardTitle>
            <CardDescription>
              {locale === 'hi' ? 'नवीनतम नगरपालिका गतिविधियां और अपडेट' : 'Latest municipal activities and updates'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {locale === 'hi' ? 'समस्या हल हो गई' : 'Issue Resolved'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {locale === 'hi' 
                      ? 'सेक्टर 12 में स्ट्रीट लाइट की मरम्मत पूरी हो गई'
                      : 'Street light repair completed in Sector 12'
                    }
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {locale === 'hi' ? '2 घंटे पहले' : '2 hours ago'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                <Clock className="h-5 w-5 text-amber-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {locale === 'hi' ? 'नई समस्या रिपोर्ट की गई' : 'New Issue Reported'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {locale === 'hi' 
                      ? 'वार्ड 5 में पानी की आपूर्ति में बाधा'
                      : 'Water supply disruption in Ward 5'
                    }
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {locale === 'hi' ? '4 घंटे पहले' : '4 hours ago'}
                  </p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-muted rounded-lg">
                <Users className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {locale === 'hi' ? 'स्टाफ असाइनमेंट' : 'Staff Assignment'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {locale === 'hi' 
                      ? 'कचरा संग्रह समस्या के लिए मेंटेनेंस टीम असाइन की गई'
                      : 'Maintenance team assigned to garbage collection issue'
                    }
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {locale === 'hi' ? '6 घंटे पहले' : '6 hours ago'}
                  </p>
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

// Helper function to get Hindi category names
function getCategoryNameHindi(category: string): string {
  const categoryMap: { [key: string]: string } = {
    'water_supply': 'जल आपूर्ति',
    'road_maintenance': 'सड़क रखरखाव',
    'street_lighting': 'स्ट्रीट लाइटिंग',
    'waste_management': 'कचरा प्रबंधन',
    'drainage': 'जल निकासी',
    'sanitation': 'स्वच्छता',
    'traffic': 'यातायात',
    'parks': 'पार्क',
    'other': 'अन्य'
  }
  return categoryMap[category] || category.replace('_', ' ')
}
