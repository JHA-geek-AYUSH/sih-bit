import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { db } from '@/lib/db';
import type { AnalyticsMetric, ChartDataPoint, PerformanceIndicator } from '@/lib/analytics-data';

interface AnalyticsResponse {
  metrics?: AnalyticsMetric[];
  charts?: {
    issueTrends: ChartDataPoint[];
    responseTime: ChartDataPoint[];
    satisfaction: ChartDataPoint[];
    departmentPerformance: ChartDataPoint[];
  };
  performance?: PerformanceIndicator[];
}

export async function GET(request: NextRequest) {
  console.log('🔥 GET /api/analytics - Starting analytics data fetch...');
  
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access to analytics');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ User authenticated:', session.user?.name);

    // Get query parameters
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type') || 'all';
    const dateRange = searchParams.get('dateRange') || '7d';
    console.log('📊 Analytics type requested:', type, 'Date range:', dateRange);

    // Connect to database
    console.log('🔗 Connecting to database...');
    await db.connect();
    console.log('✅ Database connected, state:', db.connection?.readyState);

    const response: AnalyticsResponse = {};

    if (type === 'all' || type === 'metrics') {
      console.log('📈 Calculating analytics metrics...');
      response.metrics = await calculateAnalyticsMetrics(dateRange);
    }

    if (type === 'all' || type === 'charts') {
      console.log('📊 Generating chart data...');
      response.charts = await generateChartData(dateRange);
    }

    if (type === 'all' || type === 'performance') {
      console.log('🎯 Calculating performance indicators...');
      response.performance = await calculatePerformanceIndicators(dateRange);
    }

    console.log('✅ Analytics data compiled successfully');
    return NextResponse.json(response);

  } catch (error) {
    console.error('❌ Failed to fetch analytics data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch analytics data' },
      { status: 500 }
    );
  }
}

async function calculateAnalyticsMetrics(dateRange: string): Promise<AnalyticsMetric[]> {
  try {
    const { Issue } = await import('@/lib/schema');
    
    // Calculate date range based on parameter
    const getDateRange = (range: string) => {
      const now = new Date();
      switch (range) {
        case '30d':
          return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        case '90d':
          return new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        case '1y':
          return new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        default: // 7d
          return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      }
    };
    
    const rangeStart = getDateRange(dateRange);
    console.log('📅 Date range:', rangeStart, 'to now');
    
    // Get current month and previous month for comparison
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

    console.log('📅 Current month start:', currentMonthStart);
    console.log('📅 Previous month range:', previousMonthStart, 'to', previousMonthEnd);

    // Get total issues
    const totalIssues = await Issue.countDocuments();
    const currentMonthIssues = await Issue.countDocuments({
      createdAt: { $gte: currentMonthStart }
    });
    const previousMonthIssues = await Issue.countDocuments({
      createdAt: { $gte: previousMonthStart, $lt: currentMonthStart }
    });

    // Get resolved issues
    const resolvedIssues = await Issue.countDocuments({
      status: 'resolved'
    });
    const currentMonthResolved = await Issue.countDocuments({
      status: 'resolved',
      updatedAt: { $gte: currentMonthStart }
    });
    const previousMonthResolved = await Issue.countDocuments({
      status: 'resolved',
      updatedAt: { $gte: previousMonthStart, $lt: currentMonthStart }
    });

    // Calculate resolution rate
    const currentResolutionRate = currentMonthIssues > 0 ? (currentMonthResolved / currentMonthIssues) * 100 : 0;
    const previousResolutionRate = previousMonthIssues > 0 ? (previousMonthResolved / previousMonthIssues) * 100 : 0;

    // Get pending issues
    const pendingIssues = await Issue.countDocuments({
      status: { $in: ['open', 'in-progress'] }
    });

    // Calculate average response time (mock calculation - in real scenario would track actual response times)
    const avgResponseTime = pendingIssues > 0 ? Math.max(1, Math.round(pendingIssues / 10)) : 2;
    const previousAvgResponseTime = avgResponseTime + 1;

    // Calculate satisfaction based on resolution rate (simplified)
    const satisfaction = Math.round(currentResolutionRate * 0.8 + 20);
    const previousSatisfaction = Math.round(previousResolutionRate * 0.8 + 20);

    console.log('📊 Metrics calculated:', {
      totalIssues,
      resolvedIssues,
      pendingIssues,
      currentResolutionRate: currentResolutionRate.toFixed(1),
      avgResponseTime
    });

    const metrics: AnalyticsMetric[] = [
      {
        id: '1',
        name: 'Issue Resolution Rate',
        value: Math.round(currentResolutionRate || 0),
        previousValue: Math.round(previousResolutionRate || 0),
        change: (currentResolutionRate || 0) - (previousResolutionRate || 0),
        changeType: (currentResolutionRate || 0) >= (previousResolutionRate || 0) ? 'increase' : 'decrease',
        unit: '%',
        category: 'performance'
      },
      {
        id: '2',
        name: 'Average Response Time',
        value: avgResponseTime || 0,
        previousValue: previousAvgResponseTime || 0,
        change: previousAvgResponseTime > 0 ? ((avgResponseTime - previousAvgResponseTime) / previousAvgResponseTime) * 100 : 0,
        changeType: (avgResponseTime || 0) <= (previousAvgResponseTime || 0) ? 'decrease' : 'increase',
        unit: 'hours',
        category: 'efficiency'
      },
      {
        id: '3',
        name: 'Total Issues',
        value: totalIssues || 0,
        previousValue: Math.max(0, (totalIssues || 0) - (currentMonthIssues || 0)),
        change: (currentMonthIssues || 0) > 0 && (totalIssues - currentMonthIssues) > 0 ? ((currentMonthIssues || 0) / ((totalIssues || 0) - (currentMonthIssues || 0))) * 100 : 0,
        changeType: (currentMonthIssues || 0) > (previousMonthIssues || 0) ? 'increase' : 'decrease',
        unit: 'issues',
        category: 'performance'
      },
      {
        id: '4',
        name: 'Citizen Satisfaction',
        value: Math.max(0, Math.min(100, satisfaction || 0)),
        previousValue: Math.max(0, Math.min(100, previousSatisfaction || 0)),
        change: (satisfaction || 0) - (previousSatisfaction || 0),
        changeType: (satisfaction || 0) >= (previousSatisfaction || 0) ? 'increase' : 'decrease',
        unit: '%',
        category: 'satisfaction'
      },
      {
        id: '5',
        name: 'Pending Issues',
        value: pendingIssues || 0,
        previousValue: Math.max(0, (pendingIssues || 0) + ((currentMonthIssues || 0) - (currentMonthResolved || 0))),
        change: (pendingIssues || 0) > 0 ? -5 : 0, // Simplified change calculation
        changeType: 'decrease', // Generally we want fewer pending issues
        unit: 'issues',
        category: 'performance'
      },
      {
        id: '6',
        name: 'Resolved This Month',
        value: currentMonthResolved || 0,
        previousValue: previousMonthResolved || 0,
        change: (previousMonthResolved || 0) > 0 ? (((currentMonthResolved || 0) - (previousMonthResolved || 0)) / (previousMonthResolved || 1)) * 100 : 0,
        changeType: (currentMonthResolved || 0) >= (previousMonthResolved || 0) ? 'increase' : 'decrease',
        unit: 'issues',
        category: 'efficiency'
      }
    ];

    return metrics;
  } catch (error) {
    console.error('❌ Error calculating metrics:', error);
    throw error;
  }
}

async function generateChartData(dateRange: string): Promise<{
  issueTrends: ChartDataPoint[];
  responseTime: ChartDataPoint[];
  satisfaction: ChartDataPoint[];
  departmentPerformance: ChartDataPoint[];
}> {
  try {
    const { Issue } = await import('@/lib/schema');
    
    // Calculate number of days based on range
    const getDays = (range: string) => {
      switch (range) {
        case '30d': return 30;
        case '90d': return 90;
        case '1y': return 365;
        default: return 7;
      }
    };
    
    const days = getDays(dateRange);
    console.log('📅 Generating chart data for', days, 'days');

    // Generate issue trends for the selected range
    const issueTrends: ChartDataPoint[] = [];
    const dataPoints = Math.min(days, 30); // Limit data points for readability
    const stepSize = Math.max(1, Math.floor(days / dataPoints));
    
    for (let i = dataPoints - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - (i * stepSize));
      const startOfDay = new Date(date.setHours(0, 0, 0, 0));
      const endOfDay = new Date(date.setHours(23, 59, 59, 999));

      const count = await Issue.countDocuments({
        createdAt: { $gte: startOfDay, $lte: endOfDay }
      });

      issueTrends.push({
        date: startOfDay.toISOString().split('T')[0],
        value: count,
        category: 'Issues Created'
      });
    }

    // Generate response time data (simplified - last 8 weeks)
    const responseTime: ChartDataPoint[] = [];
    for (let i = 7; i >= 0; i--) {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - (i * 7));
      
      // Simplified response time calculation
      const issuesInWeek = await Issue.countDocuments({
        createdAt: { $gte: weekStart }
      });
      
      const avgTime = issuesInWeek > 0 ? Math.max(1, Math.round(issuesInWeek / 5)) : 2;
      
      responseTime.push({
        date: `Week ${8 - i}`,
        value: avgTime
      });
    }

    // Generate satisfaction data (last 8 months)
    const satisfaction: ChartDataPoint[] = [];
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    for (let i = 7; i >= 0; i--) {
      const monthDate = new Date();
      monthDate.setMonth(monthDate.getMonth() - i);
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

      const monthlyIssues = await Issue.countDocuments({
        createdAt: { $gte: monthStart, $lte: monthEnd }
      });
      const monthlyResolved = await Issue.countDocuments({
        createdAt: { $gte: monthStart, $lte: monthEnd },
        status: 'resolved'
      });

      const resolutionRate = monthlyIssues > 0 ? (monthlyResolved / monthlyIssues) * 100 : 0;
      const satisfactionScore = Math.round(resolutionRate * 0.8 + Math.random() * 10 + 75);

      satisfaction.push({
        date: monthNames[monthDate.getMonth()],
        value: Math.min(100, satisfactionScore)
      });
    }

    // Generate department performance data
    const categories = ['public_utilities', 'roads', 'waste', 'safety', 'other'];
    const departmentNames = ['Public Utilities', 'Roads', 'Waste Management', 'Safety', 'Other'];
    const departmentPerformance: ChartDataPoint[] = [];

    for (let i = 0; i < categories.length; i++) {
      const categoryIssues = await Issue.countDocuments({
        category: categories[i]
      });
      const categoryResolved = await Issue.countDocuments({
        category: categories[i],
        status: 'resolved'
      });

      const performance = categoryIssues > 0 ? Math.round((categoryResolved / categoryIssues) * 100) : 0;

      departmentPerformance.push({
        date: departmentNames[i],
        value: performance,
        label: `${performance}%`
      });
    }

    console.log('📊 Chart data generated:', {
      issueTrendsPoints: issueTrends.length,
      responseTimePoints: responseTime.length,
      satisfactionPoints: satisfaction.length,
      departmentPoints: departmentPerformance.length
    });

    return {
      issueTrends,
      responseTime,
      satisfaction,
      departmentPerformance
    };
  } catch (error) {
    console.error('❌ Error generating chart data:', error);
    throw error;
  }
}

async function calculatePerformanceIndicators(_dateRange: string): Promise<PerformanceIndicator[]> {
  try {
    const { Issue } = await import('@/lib/schema');

    // Get basic stats
    const totalIssues = await Issue.countDocuments();
    const resolvedIssues = await Issue.countDocuments({ status: 'resolved' });
    const criticalIssues = await Issue.countDocuments({ priority: 'high' });

    // Calculate performance indicators
    const resolutionRate = totalIssues > 0 ? (resolvedIssues / totalIssues) * 100 : 0;
    const responseRate = 92; // Mock - would track actual response rates
    const budgetVariance = Math.random() * 8 + 2; // Mock budget variance
    const staffUtilization = 85 + Math.random() * 10; // Mock staff utilization

    const indicators: PerformanceIndicator[] = [
      {
        id: '1',
        name: 'Issue Resolution SLA',
        current: Math.round(resolutionRate),
        target: 85,
        unit: '%',
        status: resolutionRate >= 85 ? 'on-track' : resolutionRate >= 70 ? 'at-risk' : 'critical',
        trend: 'up',
        category: 'Service Delivery'
      },
      {
        id: '2',
        name: 'Citizen Response Rate',
        current: Math.round(responseRate),
        target: 90,
        unit: '%',
        status: responseRate >= 90 ? 'on-track' : 'at-risk',
        trend: 'up',
        category: 'Engagement'
      },
      {
        id: '3',
        name: 'Budget Variance',
        current: Math.round(budgetVariance * 10) / 10,
        target: 3.0,
        unit: '%',
        status: budgetVariance <= 3 ? 'on-track' : budgetVariance <= 5 ? 'at-risk' : 'critical',
        trend: budgetVariance <= 4 ? 'down' : 'up',
        category: 'Financial'
      },
      {
        id: '4',
        name: 'Staff Utilization',
        current: Math.round(staffUtilization),
        target: 85,
        unit: '%',
        status: staffUtilization >= 80 ? 'on-track' : 'at-risk',
        trend: 'stable',
        category: 'Operations'
      },
      {
        id: '5',
        name: 'Critical Issues',
        current: criticalIssues,
        target: Math.max(1, Math.round(totalIssues * 0.1)), // Target: max 10% critical
        unit: 'issues',
        status: criticalIssues <= Math.round(totalIssues * 0.1) ? 'on-track' : 'critical',
        trend: criticalIssues > Math.round(totalIssues * 0.15) ? 'up' : 'down',
        category: 'Risk Management'
      }
    ];

    console.log('🎯 Performance indicators calculated:', indicators.length, 'indicators');
    return indicators;
  } catch (error) {
    console.error('❌ Error calculating performance indicators:', error);
    throw error;
  }
}
