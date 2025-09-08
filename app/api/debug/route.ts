import { NextRequest, NextResponse } from 'next/server'
import { Issue } from '@/lib/schema'
import { db } from '@/lib/db'
import { MOCK_ISSUES } from '@/lib/mock-data'

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 DEBUG ENDPOINT - Checking data sources...')
    
    // Check MongoDB
    await db.connect()
    const mongoIssues = await Issue.find({}).lean()
    console.log('📊 MongoDB Issues Count:', mongoIssues.length)
    
    // Check Mock Data
    console.log('🎭 Mock Issues Count:', MOCK_ISSUES.length)
    
    return NextResponse.json({
      mongodb: {
        connected: db.connection.readyState === 1,
        issueCount: mongoIssues.length,
        issues: mongoIssues.slice(0, 3) // First 3 for comparison
      },
      mockData: {
        issueCount: MOCK_ISSUES.length,
        issues: MOCK_ISSUES.slice(0, 3) // First 3 for comparison
      },
      recommendation: mongoIssues.length === 0 && MOCK_ISSUES.length > 0 
        ? "Frontend is likely using mock data instead of real API"
        : "Data sources are in sync"
    })
  } catch (error) {
    return NextResponse.json({
      error: 'Debug failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 })
  }
}
