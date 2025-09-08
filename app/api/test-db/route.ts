import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authConfig } from '@/auth.config'
import { Issue, User } from '@/lib/schema'
import { db } from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authConfig)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    console.log('🔍 Testing database connection...')
    
    // Connect to database
    const dbResult = await db.connect()
    console.log('✅ Database connected:', dbResult.conn?.connection?.readyState)

    // Test Issues collection
    const issueCount = await Issue.countDocuments()
    console.log('📊 Issue count:', issueCount)

    // Get recent issues
    const recentIssues = await Issue.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .lean()
    
    console.log('📋 Recent issues:', recentIssues.length)

    // Test connection state
    const connectionState = {
      0: 'disconnected',
      1: 'connected', 
      2: 'connecting',
      3: 'disconnecting'
    }

    const dbState = db.connection.readyState
    console.log('🔗 Connection state:', connectionState[dbState as keyof typeof connectionState])

    return NextResponse.json({
      success: true,
      database: {
        connected: dbState === 1,
        state: connectionState[dbState as keyof typeof connectionState],
        host: db.connection.host,
        name: db.connection.name,
      },
      collections: {
        issueCount,
        recentIssuesCount: recentIssues.length,
      },
      recentIssues: recentIssues.map(issue => ({
        _id: issue._id,
        title: issue.title,
        status: issue.status,
        createdAt: issue.createdAt,
        location: issue.location
      }))
    })

  } catch (error) {
    console.error('❌ Database test failed:', error)
    return NextResponse.json({
      error: 'Database test failed',
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 })
  }
}
