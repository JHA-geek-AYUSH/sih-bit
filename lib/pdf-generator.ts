import { jsPDF } from 'jspdf';

export interface ReportData {
  generatedAt: Date;
  summary: {
    totalIssues: number;
    resolvedIssues: number;
    pendingIssues: number;
    resolutionRate: number;
  };
  categoryBreakdown: Array<{
    category: string;
    total: number;
    resolved: number;
    resolutionRate: number;
  }>;
  recentIssues: Array<{
    id: string;
    title: string;
    category: string;
    priority: string;
    status: string;
    createdAt: Date;
    location: string;
  }>;
}

export function generatePDFReport(data: ReportData, templateName: string = 'Municipal Report'): Uint8Array {
  const doc = new jsPDF();
  let yPosition = 20;
  const pageHeight = doc.internal.pageSize.height;
  const lineHeight = 7;
  const margin = 20;

  // Helper function to add text with automatic page breaks
  const addText = (text: string, x: number, fontSize: number = 12, style: 'normal' | 'bold' = 'normal') => {
    if (yPosition > pageHeight - 30) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(fontSize);
    if (style === 'bold') {
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setFont('helvetica', 'normal');
    }
    
    doc.text(text, x, yPosition);
    yPosition += lineHeight + (fontSize > 12 ? 3 : 0);
  };

  // Header
  addText('JHARKHAND MUNICIPAL CORPORATION', margin, 18, 'bold');
  addText('Analytics Report', margin, 14, 'bold');
  yPosition += 5;
  
  // Report metadata
  addText(`Report: ${templateName}`, margin, 12);
  const generatedDate = data.generatedAt ? new Date(data.generatedAt).toLocaleString() : new Date().toLocaleString();
  addText(`Generated: ${generatedDate}`, margin, 12);
  yPosition += 10;

  // Executive Summary
  addText('EXECUTIVE SUMMARY', margin, 16, 'bold');
  yPosition += 5;
  
  addText(`Total Issues: ${data.summary.totalIssues}`, margin + 10, 12);
  addText(`Resolved Issues: ${data.summary.resolvedIssues}`, margin + 10, 12);
  addText(`Pending Issues: ${data.summary.pendingIssues}`, margin + 10, 12);
  addText(`Resolution Rate: ${data.summary.resolutionRate}%`, margin + 10, 12);
  yPosition += 10;

  // Category Breakdown
  addText('CATEGORY BREAKDOWN', margin, 16, 'bold');
  yPosition += 5;
  
  data.categoryBreakdown.forEach(category => {
    const categoryName = category.category.replace(/_/g, ' ').toUpperCase();
    addText(`${categoryName}:`, margin + 10, 12, 'bold');
    addText(`  Total: ${category.total} issues`, margin + 15, 11);
    addText(`  Resolved: ${category.resolved} issues`, margin + 15, 11);
    addText(`  Resolution Rate: ${category.resolutionRate}%`, margin + 15, 11);
    yPosition += 3;
  });
  yPosition += 10;

  // Recent Issues
  addText('RECENT ISSUES', margin, 16, 'bold');
  yPosition += 5;
  
  data.recentIssues.slice(0, 10).forEach((issue, index) => {
    addText(`${index + 1}. ${issue.title}`, margin + 10, 11, 'bold');
    addText(`   Category: ${issue.category} | Priority: ${issue.priority} | Status: ${issue.status}`, margin + 15, 10);
    addText(`   Location: ${issue.location}`, margin + 15, 10);
    addText(`   Created: ${new Date(issue.createdAt).toLocaleDateString()}`, margin + 15, 10);
    yPosition += 3;
  });

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Page ${i} of ${totalPages}`, doc.internal.pageSize.width - 40, doc.internal.pageSize.height - 10);
    doc.text('Jharkhand Municipal Corporation - Digital Governance', margin, doc.internal.pageSize.height - 10);
  }

  return doc.output('arraybuffer') as Uint8Array;
}

export function generateSystemReportPDF(data: any, reportType: string): Uint8Array {
  const doc = new jsPDF();
  let yPosition = 20;
  const pageHeight = doc.internal.pageSize.height;
  const lineHeight = 7;
  const margin = 20;

  // Helper function to add text with automatic page breaks
  const addText = (text: string, x: number, fontSize: number = 12, style: 'normal' | 'bold' = 'normal') => {
    if (yPosition > pageHeight - 30) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(fontSize);
    if (style === 'bold') {
      doc.setFont('helvetica', 'bold');
    } else {
      doc.setFont('helvetica', 'normal');
    }
    
    doc.text(text, x, yPosition);
    yPosition += lineHeight + (fontSize > 12 ? 3 : 0);
  };

  // Header
  addText('JHARKHAND MUNICIPAL CORPORATION', margin, 18, 'bold');
  addText(`${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report`, margin, 14, 'bold');
  yPosition += 5;
  
  // Report metadata
  addText(`Period: ${data.period || 'N/A'}`, margin, 12);
  const generatedDate = data.generatedAt ? new Date(data.generatedAt).toLocaleString() : new Date().toLocaleString();
  addText(`Generated: ${generatedDate}`, margin, 12);
  yPosition += 10;

  // Summary Section
  addText('EXECUTIVE SUMMARY', margin, 16, 'bold');
  yPosition += 5;
  
  if (reportType === 'daily') {
    const summary = data.summary || {};
    addText(`Issues Created Today: ${summary.issuesCreatedToday || 0}`, margin + 10, 12);
    addText(`Issues Resolved Today: ${summary.issuesResolvedToday || 0}`, margin + 10, 12);
    addText(`Current Pending Issues: ${summary.currentPendingIssues || 0}`, margin + 10, 12);
    addText(`Daily Resolution Rate: ${summary.resolutionRate || 0}%`, margin + 10, 12);
    
    yPosition += 10;
    addText('TODAY\'S PRIORITY BREAKDOWN', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.priorityBreakdown && Array.isArray(data.priorityBreakdown)) {
      data.priorityBreakdown.forEach((item: any) => {
        if (item && item.priority) {
          addText(`${item.priority.toUpperCase()}: ${item.count || 0} issues`, margin + 10, 11);
        }
      });
    } else {
      addText('No priority data available', margin + 10, 11);
    }
    
    yPosition += 10;
    addText('TODAY\'S CATEGORY BREAKDOWN', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.categoryBreakdown && Array.isArray(data.categoryBreakdown)) {
      data.categoryBreakdown.forEach((item: any) => {
        if (item && item.category) {
          addText(`${item.category.replace(/_/g, ' ').toUpperCase()}: ${item.count || 0} issues`, margin + 10, 11);
        }
      });
    } else {
      addText('No category data available', margin + 10, 11);
    }
    
  } else if (reportType === 'weekly') {
    const summary = data.summary || {};
    addText(`Total Issues This Week: ${summary.totalIssuesThisWeek || 0}`, margin + 10, 12);
    addText(`Resolved This Week: ${summary.resolvedThisWeek || 0}`, margin + 10, 12);
    addText(`Resolution Rate: ${summary.resolutionRate || 0}%`, margin + 10, 12);
    addText(`Average Issues per Day: ${summary.averageIssuesPerDay || 0}`, margin + 10, 12);
    addText(`Most Active Day: ${summary.mostActiveDay || 'N/A'}`, margin + 10, 12);
    
    yPosition += 10;
    addText('DAILY BREAKDOWN', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.dailyBreakdown && Array.isArray(data.dailyBreakdown)) {
      data.dailyBreakdown.forEach((day: any) => {
        if (day) {
          addText(`${day.day || 'N/A'} (${day.date || 'N/A'})`, margin + 10, 11, 'bold');
          addText(`  Created: ${day.issuesCreated || 0}, Resolved: ${day.issuesResolved || 0} (${day.resolutionRate || 0}%)`, margin + 15, 10);
        }
      });
    } else {
      addText('No daily breakdown data available', margin + 10, 11);
    }
    
    yPosition += 10;
    addText('WEEKLY PRIORITY BREAKDOWN', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.priorityBreakdown && Array.isArray(data.priorityBreakdown)) {
      data.priorityBreakdown.forEach((item: any) => {
        if (item && item.priority) {
          addText(`${item.priority.toUpperCase()}: ${item.count || 0} issues`, margin + 10, 11);
        }
      });
    } else {
      addText('No priority data available', margin + 10, 11);
    }
    
    yPosition += 10;
    addText('WEEKLY CATEGORY PERFORMANCE', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.categoryPerformance && Array.isArray(data.categoryPerformance)) {
      data.categoryPerformance.forEach((cat: any) => {
        if (cat && cat.category) {
          addText(`${cat.category.replace(/_/g, ' ').toUpperCase()}: ${cat.total || 0} total, ${cat.resolved || 0} resolved (${cat.resolutionRate || 0}%)`, margin + 10, 11);
        }
      });
    } else {
      addText('No category performance data available', margin + 10, 11);
    }
    
    yPosition += 10;
    addText('TOP LOCATIONS BY ISSUES', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.topLocationsByIssues && Array.isArray(data.topLocationsByIssues)) {
      data.topLocationsByIssues.slice(0, 10).forEach((location: any, index: number) => {
        if (location) {
          addText(`${index + 1}. ${location.location || 'Unknown'}: ${location.totalIssues || 0} issues (${location.resolutionRate || 0}% resolved)`, margin + 10, 10);
        }
      });
    } else {
      addText('No location data available', margin + 10, 11);
    }
    
  } else if (reportType === 'monthly') {
    const summary = data.summary || {};
    addText(`Total Issues This Month: ${summary.totalIssuesThisMonth || 0}`, margin + 10, 12);
    addText(`Resolved This Month: ${summary.resolvedThisMonth || 0}`, margin + 10, 12);
    addText(`Resolution Rate: ${summary.resolutionRate || 0}%`, margin + 10, 12);
    addText(`Average Issues per Week: ${summary.averageIssuesPerWeek || 0}`, margin + 10, 12);
    
    yPosition += 10;
    addText('WEEKLY BREAKDOWN', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.weeklyBreakdown && Array.isArray(data.weeklyBreakdown)) {
      data.weeklyBreakdown.forEach((week: any) => {
        if (week) {
          addText(`Week ${week.week || 'N/A'}: ${week.issueCount || 0} issues`, margin + 10, 11);
        }
      });
    } else {
      addText('No weekly data available', margin + 10, 11);
    }
    
    yPosition += 10;
    addText('CATEGORY PERFORMANCE', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.categoryPerformance && Array.isArray(data.categoryPerformance)) {
      data.categoryPerformance.forEach((cat: any) => {
        if (cat && cat.category) {
          addText(`${cat.category.replace(/_/g, ' ').toUpperCase()}: ${cat.total || 0} total, ${cat.resolved || 0} resolved (${cat.resolutionRate || 0}%)`, margin + 10, 11);
        }
      });
    } else {
      addText('No category performance data available', margin + 10, 11);
    }
    
  } else if (reportType === 'yearly') {
    const summary = data.summary || {};
    addText(`Total Issues This Year: ${summary.totalIssuesThisYear || 0}`, margin + 10, 12);
    addText(`Resolved This Year: ${summary.resolvedThisYear || 0}`, margin + 10, 12);
    addText(`Overall Resolution Rate: ${summary.overallResolutionRate || 0}%`, margin + 10, 12);
    addText(`Average Issues per Month: ${summary.averageIssuesPerMonth || 0}`, margin + 10, 12);
    
    yPosition += 10;
    addText('QUARTERLY BREAKDOWN', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.quarterlyBreakdown && Array.isArray(data.quarterlyBreakdown)) {
      data.quarterlyBreakdown.forEach((quarter: any) => {
        if (quarter) {
          addText(`${quarter.quarter || 'N/A'}: ${quarter.totalIssues || 0} total, ${quarter.resolvedIssues || 0} resolved (${quarter.resolutionRate || 0}%)`, margin + 10, 11);
        }
      });
    } else {
      addText('No quarterly data available', margin + 10, 11);
    }
    
    yPosition += 10;
    addText('YEAR-OVER-YEAR COMPARISON', margin, 16, 'bold');
    yPosition += 5;
    
    if (data.yearOverYear && data.yearOverYear.currentYear && data.yearOverYear.previousYear) {
      addText(`${data.yearOverYear.currentYear.year || 'Current'}: ${data.yearOverYear.currentYear.totalIssues || 0} issues`, margin + 10, 11);
      addText(`${data.yearOverYear.previousYear.year || 'Previous'}: ${data.yearOverYear.previousYear.totalIssues || 0} issues`, margin + 10, 11);
      addText(`Growth: ${data.yearOverYear.growth?.issuesGrowth || 0}%`, margin + 10, 11);
    } else {
      addText('Year-over-year comparison data not available', margin + 10, 11);
    }
  }

  // Footer
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Page ${i} of ${totalPages}`, doc.internal.pageSize.width - 40, doc.internal.pageSize.height - 10);
    doc.text('Jharkhand Municipal Corporation - System Report', margin, doc.internal.pageSize.height - 10);
  }

  return doc.output('arraybuffer') as Uint8Array;
}

export function generateExcelData(data: ReportData) {
  // For Excel generation, return structured data that can be used with a library like xlsx
  return {
    summary: [
      ['Metric', 'Value'],
      ['Total Issues', data.summary.totalIssues],
      ['Resolved Issues', data.summary.resolvedIssues],
      ['Pending Issues', data.summary.pendingIssues],
      ['Resolution Rate', `${data.summary.resolutionRate}%`],
    ],
    categories: [
      ['Category', 'Total Issues', 'Resolved Issues', 'Resolution Rate'],
      ...data.categoryBreakdown.map(cat => [
        cat.category.replace(/_/g, ' '),
        cat.total,
        cat.resolved,
        `${cat.resolutionRate}%`
      ])
    ],
    recentIssues: [
      ['Title', 'Category', 'Priority', 'Status', 'Location', 'Created'],
      ...data.recentIssues.map(issue => [
        issue.title,
        issue.category,
        issue.priority,
        issue.status,
        issue.location,
        new Date(issue.createdAt).toLocaleDateString()
      ])
    ]
  };
}
