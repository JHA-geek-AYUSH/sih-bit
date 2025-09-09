import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { connectToDatabase } from '@/lib/mongodb';
import { Db } from 'mongodb';

export async function POST(request: NextRequest) {
  console.log('🔥 POST /api/reports/system - Starting system report generation...');
  
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access to system reports');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ User authenticated:', session.user?.name);

    const body = await request.json();
    const { reportType } = body;

    if (!['daily', 'weekly', 'monthly', 'yearly'].includes(reportType)) {
      return NextResponse.json(
        { error: 'Invalid report type. Must be daily, weekly, monthly, or yearly.' },
        { status: 400 }
      );
    }

    console.log('📋 Generating system report type:', reportType);

    // Connect to database
    console.log('🔗 Connecting to database...');
    const mongoose = await connectToDatabase();
    const db = mongoose.connection.db;
    console.log('✅ Database connected');

    // Generate report data based on type
    let reportData;
    
    switch (reportType) {
      case 'daily':
        reportData = await generateDailyReport(db);
        break;
      case 'weekly':
        reportData = await generateWeeklyReport(db);
        break;
      case 'monthly':
        reportData = await generateMonthlyReport(db);
        break;
      case 'yearly':
        reportData = await generateYearlyReport(db);
        break;
      default:
        throw new Error('Invalid report type');
    }

    console.log(`📊 ${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report data compiled`);

    return NextResponse.json({
      success: true,
      reportType,
      data: reportData,
      message: `${reportType.charAt(0).toUpperCase() + reportType.slice(1)} report generated successfully`,
      filename: `${reportType}_report_${new Date().toISOString().split('T')[0]}.pdf`
    });

  } catch (error) {
    console.error('❌ Failed to generate system report:', error);
    return NextResponse.json(
      { error: 'Failed to generate system report' },
      { status: 500 }
    );
  }
}

async function generateDailyReport(db: Db) {
  const issuesCollection = db.collection('issues');
  const now = new Date();
  const startOfDay = new Date(now.setHours(0, 0, 0, 0));
  const endOfDay = new Date(now.setHours(23, 59, 59, 999));

  // Issues created today
  const todayIssues = await issuesCollection.find({
    createdAt: { $gte: startOfDay, $lte: endOfDay }
  }).toArray();

  // Issues resolved today
  const resolvedToday = await issuesCollection.countDocuments({
    status: 'resolved',
    updatedAt: { $gte: startOfDay, $lte: endOfDay }
  });

  // Issues by priority today
  const priorityBreakdown = await issuesCollection.aggregate([
    { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay } } },
    { $group: { _id: '$priority', count: { $sum: 1 } } }
  ]).toArray();

  // Issues by category today
  const categoryBreakdown = await issuesCollection.aggregate([
    { $match: { createdAt: { $gte: startOfDay, $lte: endOfDay } } },
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]).toArray();

  // Current pending issues
  const pendingIssues = await issuesCollection.countDocuments({
    status: { $in: ['open', 'in_progress'] }
  });

  return {
    generatedAt: new Date(),
    period: 'Daily Report - ' + startOfDay.toDateString(),
    summary: {
      issuesCreatedToday: todayIssues.length,
      issuesResolvedToday: resolvedToday,
      currentPendingIssues: pendingIssues,
      resolutionRate: todayIssues.length > 0 ? Math.round((resolvedToday / todayIssues.length) * 100) : 0
    },
    priorityBreakdown: priorityBreakdown.map(item => ({
      priority: item._id || 'unknown',
      count: item.count
    })),
    categoryBreakdown: categoryBreakdown.map(item => ({
      category: item._id || 'unknown',
      count: item.count
    })),
    todaysIssues: todayIssues.map(issue => ({
      id: issue._id.toString(),
      title: issue.title,
      category: issue.category,
      priority: issue.priority,
      status: issue.status,
      createdAt: issue.createdAt,
      location: issue.location?.address || 'Unknown'
    })).slice(0, 20) // Limit to 20 most recent
  };
}

async function generateWeeklyReport(db: Db) {
  const issuesCollection = db.collection('issues');
  const now = new Date();
  
  // Calculate start of current week (Sunday)
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  
  // Calculate end of current week (Saturday)
  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 6);
  endOfWeek.setHours(23, 59, 59, 999);

  // Issues created this week
  const weeklyIssues = await issuesCollection.find({
    createdAt: { $gte: startOfWeek, $lte: endOfWeek }
  }).toArray();

  // Issues resolved this week
  const weeklyResolved = await issuesCollection.countDocuments({
    status: 'resolved',
    updatedAt: { $gte: startOfWeek, $lte: endOfWeek }
  });

  // Daily breakdown for the week
  const dailyBreakdown = [];
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  
  for (let day = 0; day < 7; day++) {
    const dayStart = new Date(startOfWeek);
    dayStart.setDate(startOfWeek.getDate() + day);
    dayStart.setHours(0, 0, 0, 0);
    
    const dayEnd = new Date(dayStart);
    dayEnd.setHours(23, 59, 59, 999);

    const dailyCount = await issuesCollection.countDocuments({
      createdAt: { $gte: dayStart, $lte: dayEnd }
    });

    const dailyResolved = await issuesCollection.countDocuments({
      status: 'resolved',
      updatedAt: { $gte: dayStart, $lte: dayEnd }
    });

    dailyBreakdown.push({
      day: dayNames[day],
      date: dayStart.toDateString(),
      issuesCreated: dailyCount,
      issuesResolved: dailyResolved,
      resolutionRate: dailyCount > 0 ? Math.round((dailyResolved / dailyCount) * 100) : 0
    });
  }

  // Priority breakdown for the week
  const priorityBreakdown = await issuesCollection.aggregate([
    { $match: { createdAt: { $gte: startOfWeek, $lte: endOfWeek } } },
    { $group: { _id: '$priority', count: { $sum: 1 } } }
  ]).toArray();

  // Category breakdown for the week
  const categoryBreakdown = await issuesCollection.aggregate([
    { $match: { createdAt: { $gte: startOfWeek, $lte: endOfWeek } } },
    { $group: { _id: '$category', count: { $sum: 1 } } }
  ]).toArray();

  // Category performance this week
  const categories = ['public_utilities', 'roads', 'waste', 'safety', 'other'];
  const categoryPerformance = [];
  
  for (const category of categories) {
    const categoryTotal = await issuesCollection.countDocuments({
      category,
      createdAt: { $gte: startOfWeek, $lte: endOfWeek }
    });
    const categoryResolved = await issuesCollection.countDocuments({
      category,
      status: 'resolved',
      createdAt: { $gte: startOfWeek, $lte: endOfWeek }
    });

    categoryPerformance.push({
      category,
      total: categoryTotal,
      resolved: categoryResolved,
      resolutionRate: categoryTotal > 0 ? Math.round((categoryResolved / categoryTotal) * 100) : 0
    });
  }

  // Top issues by location this week
  const locationStats = await issuesCollection.aggregate([
    { $match: { createdAt: { $gte: startOfWeek, $lte: endOfWeek } } },
    { $group: { 
        _id: '$location.address', 
        count: { $sum: 1 },
        resolved: { 
          $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } 
        }
      } 
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]).toArray();

  // Recent issues this week
  const recentIssues = weeklyIssues.map(issue => ({
    id: issue._id.toString(),
    title: issue.title,
    category: issue.category,
    priority: issue.priority,
    status: issue.status,
    createdAt: issue.createdAt,
    location: issue.location?.address || 'Unknown'
  })).slice(0, 20); // Limit to 20 most recent

  return {
    generatedAt: new Date(),
    period: `Weekly Report - ${startOfWeek.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric' 
    })} to ${endOfWeek.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    })}`,
    summary: {
      totalIssuesThisWeek: weeklyIssues.length,
      resolvedThisWeek: weeklyResolved,
      resolutionRate: weeklyIssues.length > 0 ? Math.round((weeklyResolved / weeklyIssues.length) * 100) : 0,
      averageIssuesPerDay: Math.round(weeklyIssues.length / 7),
      mostActiveDay: dailyBreakdown.reduce((prev, current) => 
        (prev.issuesCreated > current.issuesCreated) ? prev : current
      ).day
    },
    dailyBreakdown,
    priorityBreakdown: priorityBreakdown.map(item => ({
      priority: item._id || 'unknown',
      count: item.count
    })),
    categoryBreakdown: categoryBreakdown.map(item => ({
      category: item._id || 'unknown',
      count: item.count
    })),
    categoryPerformance,
    topLocationsByIssues: locationStats.map(stat => ({
      location: stat._id || 'Unknown',
      totalIssues: stat.count,
      resolvedIssues: stat.resolved,
      resolutionRate: Math.round((stat.resolved / stat.count) * 100)
    })),
    recentIssues
  };
}

async function generateMonthlyReport(db: Db) {
  const issuesCollection = db.collection('issues');
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

  // Monthly statistics
  const monthlyIssues = await issuesCollection.find({
    createdAt: { $gte: startOfMonth, $lte: endOfMonth }
  }).toArray();

  const monthlyResolved = await issuesCollection.countDocuments({
    status: 'resolved',
    updatedAt: { $gte: startOfMonth, $lte: endOfMonth }
  });

  // Weekly breakdown
  const weeklyData = [];
  const weeks = Math.ceil((endOfMonth.getDate() - startOfMonth.getDate() + 1) / 7);
  
  for (let week = 0; week < weeks; week++) {
    const weekStart = new Date(startOfMonth);
    weekStart.setDate(startOfMonth.getDate() + (week * 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    if (weekEnd > endOfMonth) weekEnd.setTime(endOfMonth.getTime());

    const weeklyCount = await issuesCollection.countDocuments({
      createdAt: { $gte: weekStart, $lte: weekEnd }
    });

    weeklyData.push({
      week: week + 1,
      startDate: weekStart,
      endDate: weekEnd,
      issueCount: weeklyCount
    });
  }

  // Category performance
  const categories = ['public_utilities', 'roads', 'waste', 'safety', 'other'];
  const categoryPerformance = [];
  
  for (const category of categories) {
    const categoryTotal = await issuesCollection.countDocuments({
      category,
      createdAt: { $gte: startOfMonth, $lte: endOfMonth }
    });
    const categoryResolved = await issuesCollection.countDocuments({
      category,
      status: 'resolved',
      createdAt: { $gte: startOfMonth, $lte: endOfMonth }
    });

    categoryPerformance.push({
      category,
      total: categoryTotal,
      resolved: categoryResolved,
      resolutionRate: categoryTotal > 0 ? Math.round((categoryResolved / categoryTotal) * 100) : 0
    });
  }

  // Top issues by location
  const locationStats = await issuesCollection.aggregate([
    { $match: { createdAt: { $gte: startOfMonth, $lte: endOfMonth } } },
    { $group: { 
        _id: '$location.address', 
        count: { $sum: 1 },
        resolved: { 
          $sum: { $cond: [{ $eq: ['$status', 'resolved'] }, 1, 0] } 
        }
      } 
    },
    { $sort: { count: -1 } },
    { $limit: 10 }
  ]).toArray();

  return {
    generatedAt: new Date(),
    period: `Monthly Report - ${startOfMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`,
    summary: {
      totalIssuesThisMonth: monthlyIssues.length,
      resolvedThisMonth: monthlyResolved,
      resolutionRate: monthlyIssues.length > 0 ? Math.round((monthlyResolved / monthlyIssues.length) * 100) : 0,
      averageIssuesPerWeek: Math.round(monthlyIssues.length / weeks)
    },
    weeklyBreakdown: weeklyData,
    categoryPerformance,
    topLocationsByIssues: locationStats.map(stat => ({
      location: stat._id || 'Unknown',
      totalIssues: stat.count,
      resolvedIssues: stat.resolved,
      resolutionRate: Math.round((stat.resolved / stat.count) * 100)
    }))
  };
}

async function generateYearlyReport(db: Db) {
  const issuesCollection = db.collection('issues');
  const now = new Date();
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const endOfYear = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);

  // Yearly statistics
  const yearlyIssues = await issuesCollection.find({
    createdAt: { $gte: startOfYear, $lte: endOfYear }
  }).toArray();

  const yearlyResolved = await issuesCollection.countDocuments({
    status: 'resolved',
    createdAt: { $gte: startOfYear, $lte: endOfYear }
  });

  // Monthly breakdown for the year
  const monthlyData = [];
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  
  for (let month = 0; month < 12; month++) {
    const monthStart = new Date(now.getFullYear(), month, 1);
    const monthEnd = new Date(now.getFullYear(), month + 1, 0, 23, 59, 59, 999);

    const monthlyCount = await issuesCollection.countDocuments({
      createdAt: { $gte: monthStart, $lte: monthEnd }
    });

    const monthlyResolvedCount = await issuesCollection.countDocuments({
      status: 'resolved',
      createdAt: { $gte: monthStart, $lte: monthEnd }
    });

    monthlyData.push({
      month: monthNames[month],
      issuesCreated: monthlyCount,
      issuesResolved: monthlyResolvedCount,
      resolutionRate: monthlyCount > 0 ? Math.round((monthlyResolvedCount / monthlyCount) * 100) : 0
    });
  }

  // Quarterly breakdown
  const quarterlyData = [];
  const quarters = [
    { name: 'Q1', months: [0, 1, 2] },
    { name: 'Q2', months: [3, 4, 5] },
    { name: 'Q3', months: [6, 7, 8] },
    { name: 'Q4', months: [9, 10, 11] }
  ];

  for (const quarter of quarters) {
    let quarterTotal = 0;
    let quarterResolved = 0;

    for (const monthIndex of quarter.months) {
      quarterTotal += monthlyData[monthIndex].issuesCreated;
      quarterResolved += monthlyData[monthIndex].issuesResolved;
    }

    quarterlyData.push({
      quarter: quarter.name,
      totalIssues: quarterTotal,
      resolvedIssues: quarterResolved,
      resolutionRate: quarterTotal > 0 ? Math.round((quarterResolved / quarterTotal) * 100) : 0
    });
  }

  // Year-over-year comparison (if previous year data exists)
  const previousYearStart = new Date(now.getFullYear() - 1, 0, 1);
  const previousYearEnd = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999);
  
  const previousYearIssues = await issuesCollection.countDocuments({
    createdAt: { $gte: previousYearStart, $lte: previousYearEnd }
  });

  const previousYearResolved = await issuesCollection.countDocuments({
    status: 'resolved',
    createdAt: { $gte: previousYearStart, $lte: previousYearEnd }
  });

  return {
    generatedAt: new Date(),
    period: `Annual Report - ${now.getFullYear()}`,
    summary: {
      totalIssuesThisYear: yearlyIssues.length,
      resolvedThisYear: yearlyResolved,
      overallResolutionRate: yearlyIssues.length > 0 ? Math.round((yearlyResolved / yearlyIssues.length) * 100) : 0,
      averageIssuesPerMonth: Math.round(yearlyIssues.length / 12),
      averageIssuesPerDay: Math.round(yearlyIssues.length / 365)
    },
    monthlyBreakdown: monthlyData,
    quarterlyBreakdown: quarterlyData,
    yearOverYear: {
      currentYear: {
        year: now.getFullYear(),
        totalIssues: yearlyIssues.length,
        resolved: yearlyResolved
      },
      previousYear: {
        year: now.getFullYear() - 1,
        totalIssues: previousYearIssues,
        resolved: previousYearResolved
      },
      growth: {
        issuesGrowth: previousYearIssues > 0 ? Math.round(((yearlyIssues.length - previousYearIssues) / previousYearIssues) * 100) : 0,
        resolutionGrowth: previousYearResolved > 0 ? Math.round(((yearlyResolved - previousYearResolved) / previousYearResolved) * 100) : 0
      }
    }
  };
}
