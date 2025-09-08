import { type DashboardData } from '@/app/api/dashboard/route';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

/**
 * Fetch real dashboard data from MongoDB via API
 */
export const fetchDashboardData = async (): Promise<DashboardData> => {
  console.log('🎯 Fetching dashboard data from API...');
  
  const response = await fetch(`${API_BASE_URL}/dashboard`, {
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include',  // Include cookies for NextAuth
    // Add cache control for fresh data
    cache: 'no-store'
  });
  
  if (!response.ok) {
    console.error('❌ Failed to fetch dashboard data:', response.status);
    throw new Error(`Failed to fetch dashboard data: ${response.statusText}`);
  }
  
  const data = await response.json();
  console.log('✅ Dashboard data received:', {
    totalIssues: data.totalIssues,
    pendingIssues: data.pendingIssues,
    resolvedIssues: data.resolvedIssues
  });
  
  return data;
};

/**
 * Fetch dashboard data with error handling and fallbacks
 */
export const fetchDashboardDataSafe = async (): Promise<DashboardData> => {
  try {
    return await fetchDashboardData();
  } catch (error) {
    console.error('❌ Error fetching dashboard data:', error);
    
    // Return fallback/empty data structure
    return {
      totalIssues: 0,
      pendingIssues: 0,
      resolvedIssues: 0,
      inProgressIssues: 0,
      criticalIssues: 0,
      activeStaff: 0,
      avgResolutionTime: 0,
      citizenSatisfaction: 0,
      recentIssues: [],
      issuesByCategory: {},
      issuesByPriority: {},
      monthlyStats: []
    };
  }
};
