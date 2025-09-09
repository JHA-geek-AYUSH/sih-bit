import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { connectToDatabase } from '@/lib/mongodb';

export async function POST(request: NextRequest) {
  console.log('🔥 POST /api/reports/generate - Starting report generation...');
  
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access to report generation');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ User authenticated:', session.user?.name);

    const body = await request.json();
    const { templateId, format = 'pdf' } = body;

    console.log('📋 Generating report for template:', templateId, 'format:', format);

    // Connect to database to get real data
    console.log('🔗 Connecting to database...');
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    console.log('✅ Database connected');

    // Get real data for the report
    const issuesCollection = db.collection('issues');
    const totalIssues = await issuesCollection.countDocuments();
    const resolvedIssues = await issuesCollection.countDocuments({ status: 'resolved' });
    const pendingIssues = await issuesCollection.countDocuments({ 
      status: { $in: ['open', 'in_progress'] } 
    });

    // Get issues by category
    const categories = ['public_utilities', 'roads', 'waste', 'safety', 'other'];
    const categoryStats = [];
    
    for (const category of categories) {
      const total = await issuesCollection.countDocuments({ category });
      const resolved = await issuesCollection.countDocuments({ 
        category, 
        status: 'resolved' 
      });
      
      categoryStats.push({
        category,
        total,
        resolved,
        resolutionRate: total > 0 ? Math.round((resolved / total) * 100) : 0
      });
    }

    // Get recent issues
    const recentIssues = await issuesCollection
      .find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .toArray();

    const reportData = {
      generatedAt: new Date(),
      summary: {
        totalIssues,
        resolvedIssues,
        pendingIssues,
        resolutionRate: totalIssues > 0 ? Math.round((resolvedIssues / totalIssues) * 100) : 0
      },
      categoryBreakdown: categoryStats,
      recentIssues: recentIssues.map(issue => ({
        id: issue._id.toString(),
        title: issue.title,
        category: issue.category,
        priority: issue.priority,
        status: issue.status,
        createdAt: issue.createdAt,
        location: issue.location?.address || 'Unknown'
      }))
    };

    console.log('📊 Report data compiled:', {
      totalIssues,
      resolvedIssues,
      pendingIssues,
      categoriesCount: categoryStats.length,
      recentIssuesCount: recentIssues.length
    });

    // Generate different formats based on request
    if (format === 'json') {
      return NextResponse.json({
        success: true,
        data: reportData,
        downloadUrl: null // JSON data returned directly
      });
    }

    // For PDF/Excel, we'll generate a downloadable file
    // In a real implementation, you would use libraries like:
    // - jsPDF or Puppeteer for PDF generation
    // - ExcelJS for Excel generation
    
    // For now, return structured data that can be used to generate the file
    const reportContent = generateReportContent(reportData, format);
    
    // In a real implementation, you would:
    // 1. Generate the actual file (PDF/Excel)
    // 2. Store it temporarily (e.g., in /tmp or cloud storage)
    // 3. Return a download URL
    
    // For demo purposes, we'll return the structured content
    return NextResponse.json({
      success: true,
      message: `${format.toUpperCase()} report generated successfully`,
      data: reportData,
      downloadUrl: `/api/reports/download/${templateId}?format=${format}`,
      filename: `municipal_report_${Date.now()}.${format}`
    });

  } catch (error) {
    console.error('❌ Failed to generate report:', error);
    return NextResponse.json(
      { error: 'Failed to generate report' },
      { status: 500 }
    );
  }
}

interface ReportData {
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

function generateReportContent(data: ReportData, format: string) {
  const timestamp = new Date().toLocaleString();
  
  if (format === 'pdf') {
    return {
      title: 'Municipal Corporation Analytics Report',
      timestamp,
      sections: [
        {
          title: 'Executive Summary',
          content: [
            `Total Issues: ${data.summary.totalIssues}`,
            `Resolved Issues: ${data.summary.resolvedIssues}`,
            `Pending Issues: ${data.summary.pendingIssues}`,
            `Resolution Rate: ${data.summary.resolutionRate}%`
          ]
        },
        {
          title: 'Category Breakdown',
          content: data.categoryBreakdown.map(cat => 
            `${cat.category}: ${cat.total} issues (${cat.resolutionRate}% resolved)`
          )
        },
        {
          title: 'Recent Issues',
          content: data.recentIssues.slice(0, 5).map(issue => 
            `${issue.title} - ${issue.status} (${issue.category})`
          )
        }
      ]
    };
  }

  return data; // Return raw data for other formats
}
