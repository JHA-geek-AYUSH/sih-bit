"use client"

import React, { useState } from "react"
import { BarChart3, TrendingUp, FileText, Target } from "lucide-react"
import { cn } from "@/lib/utils"

interface CustomTabsProps {
  children: React.ReactNode
  defaultValue?: string
  value?: string // controlled value from parent (optional)
  onValueChange?: (tab: string) => void // controlled setter (optional)
}

interface TabsContextValue {
  activeTab: string
  setActiveTab: (tab: string) => void
}

interface CustomTabsListProps {
  children: React.ReactNode
  className?: string
}

interface CustomTabsTriggerProps {
  value: string
  children: React.ReactNode
  className?: string
}

interface CustomTabsContentProps {
  value: string
  children: React.ReactNode
  className?: string
}

// Simple context to avoid Radix's complex event handling
const TabsContext = React.createContext<TabsContextValue | undefined>(undefined)

export function CustomTabs({ children, defaultValue = "overview", value, onValueChange }: CustomTabsProps) {
  // Internal state when uncontrolled
  const [internalTab, setInternalTab] = useState(defaultValue)

  // Determine active tab (controlled vs uncontrolled)
  const activeTab = value ?? internalTab
  const setActiveTab = (tab: string) => {
    if (onValueChange) {
      onValueChange(tab)
    } else {
      setInternalTab(tab)
    }
  }

  // Debug tab state changes
  React.useEffect(() => {
    console.log(`📑 CustomTabs: activeTab now '${activeTab}' (controlled=${Boolean(value)})`)
  }, [activeTab, value])

  const contextValue = {
    activeTab,
    setActiveTab,
  }

  return (
    <TabsContext.Provider value={contextValue}>
      <div className="flex flex-col gap-2">
        {children}
      </div>
    </TabsContext.Provider>
  )
}

export function CustomTabsList({ children, className }: CustomTabsListProps) {
  return (
    <div 
      className={cn(
        "bg-muted text-muted-foreground flex h-10 items-center justify-center rounded-lg p-1 w-full",
        className
      )}
      role="tablist"
    >
      {children}
    </div>
  )
}

export function CustomTabsTrigger({ value, children, className }: CustomTabsTriggerProps) {
  const context = React.useContext(TabsContext)
  
  if (!context) {
    throw new Error("CustomTabsTrigger must be used within CustomTabs")
  }

  const { activeTab, setActiveTab } = context
  const isActive = activeTab === value

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    console.log(`📑 [DEBUG] Tab clicked: '${value}' (currently: '${activeTab}')`)
    console.log(`📑 [DEBUG] Event target:`, e.target)
    console.log(`📑 [DEBUG] Event current target:`, e.currentTarget)
    
    setActiveTab(value)
    console.log(`📑 [DEBUG] setActiveTab called with: '${value}'`)
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      role="tab"
      aria-selected={isActive}
      className={cn(
        "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md border border-transparent px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
        isActive 
          ? "bg-background text-foreground shadow-sm border-border" 
          : "text-muted-foreground hover:text-foreground hover:bg-muted-foreground/10",
        className
      )}
    >
      {children}
    </button>
  )
}

export function CustomTabsContent({ value, children, className }: CustomTabsContentProps) {
  const context = React.useContext(TabsContext)
  
  if (!context) {
    throw new Error("CustomTabsContent must be used within CustomTabs")
  }

  const { activeTab } = context
  const isVisible = activeTab === value
  
  React.useEffect(() => {
    console.log(`📑 TabsContent [${value}]: activeTab=${activeTab}, isVisible=${isVisible}`)
  }, [activeTab, value, isVisible])

  if (!isVisible) {
    return null
  }

  return (
    <div 
      className={cn("flex-1 outline-none", className)}
      role="tabpanel"
      aria-labelledby={`tab-${value}`}
    >
      {children}
    </div>
  )
}

// Pre-configured analytics tabs
export function AnalyticsTabsWrapper({ 
  overviewContent, 
  chartsContent, 
  reportsContent, 
  kpisContent,
  value,
  onValueChange,
}: {
  overviewContent: React.ReactNode
  chartsContent: React.ReactNode
  reportsContent: React.ReactNode
  kpisContent: React.ReactNode
  value?: string
  onValueChange?: (tab: string) => void
}) {
  // Debug re-renders
  React.useEffect(() => {
    console.log('🔄 AnalyticsTabsWrapper re-rendered')
  })
  
  return (
    <CustomTabs defaultValue="overview" value={value} onValueChange={onValueChange}>
      <CustomTabsList className="w-full grid grid-cols-4">
        <CustomTabsTrigger value="overview" className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4" />
          Overview
        </CustomTabsTrigger>
        <CustomTabsTrigger value="charts" className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4" />
          Charts
        </CustomTabsTrigger>
        <CustomTabsTrigger value="reports" className="flex items-center gap-2">
          <FileText className="h-4 w-4" />
          Reports
        </CustomTabsTrigger>
        <CustomTabsTrigger value="kpis" className="flex items-center gap-2">
          <Target className="h-4 w-4" />
          KPIs
        </CustomTabsTrigger>
      </CustomTabsList>

      <CustomTabsContent value="overview" className="mt-6">
        {overviewContent}
      </CustomTabsContent>

      <CustomTabsContent value="charts" className="mt-6">
        {chartsContent}
      </CustomTabsContent>

      <CustomTabsContent value="reports" className="mt-6">
        {reportsContent}
      </CustomTabsContent>

      <CustomTabsContent value="kpis" className="mt-6">
        {kpisContent}
      </CustomTabsContent>
    </CustomTabs>
  )
}
