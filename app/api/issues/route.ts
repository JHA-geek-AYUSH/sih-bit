import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { Issue } from '@/lib/schema';
import { db } from '@/lib/db';

// GET /api/issues - Fetch all issues
export async function GET(request: NextRequest) {
  try {
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Connect to database
    await db.connect();
    
    // Fetch issues from MongoDB
    const issues = await Issue.find({})
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json(issues);
  } catch (error) {
    console.error('Error fetching issues:', error);
    return NextResponse.json(
      { error: 'Failed to fetch issues' },
      { status: 500 }
    );
  }
}

// POST /api/issues - Create a new issue
export async function POST(request: NextRequest) {
  try {
    console.log('🔥 POST /api/issues - Starting issue creation...')
    
    // Check authentication
    const session = await getServerSession(authConfig);
    if (!session) {
      console.log('❌ Unauthorized access attempt')
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.log('✅ User authenticated:', session.user?.name)

    const body = await request.json();
    const { title, description, category, priority, location, status, reportedBy, detectedLocation, images } = body;
    console.log('📝 Request body:', { title, category, priority, location: typeof location, detectedLocation: !!detectedLocation, images: images?.length || 0 })

    // Validate required fields
    if (!title || !description || !category || !priority) {
      console.log('❌ Missing required fields')
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Connect to database
    console.log('🔗 Connecting to database...')
    const dbResult = await db.connect();
    console.log('✅ Database connected, state:', dbResult.conn?.connection?.readyState)

    // Process location data
    const processedLocation = (() => {
      // Use detected location with coordinates if available
      if (detectedLocation) {
        console.log('📍 Using detected location:', detectedLocation)
        return {
          lat: detectedLocation.latitude || 0,
          lng: detectedLocation.longitude || 0,
          address: detectedLocation.address || location || 'Location detected',
        }
      }
      // Fallback to manual location
      if (typeof location === 'string') {
        console.log('📁 Using string location:', location)
        return { address: location, lat: 0, lng: 0 }
      }
      // If location is already an object with coordinates
      if (location && typeof location === 'object') {
        console.log('🗺️ Using object location:', location)
        return {
          lat: location.lat || location.latitude || 0,
          lng: location.lng || location.longitude || 0,
          address: location.address || 'Location specified',
        }
      }
      // Default fallback
      console.log('⚠️ Using default location')
      return { address: 'Not specified', lat: 0, lng: 0 }
    })()
    
    console.log('📍 Final location data:', processedLocation)

    // Create initial timeline entry
    const initialTimelineEntry = {
      id: `t${Date.now()}`,
      type: 'status_change',
      timestamp: new Date(),
      user: reportedBy || session.user?.name || 'Anonymous',
      userRole: 'citizen',
      content: `Issue reported: ${title}`,
      metadata: {
        oldValue: null,
        newValue: status || 'open',
        images: images || [],
      },
    };

    // Create new issue in MongoDB
    console.log('🎦 Creating new issue...')
    const newIssue = await Issue.create({
      title,
      description,
      category,
      priority,
      status: status || 'open',
      reportedBy: reportedBy || session.user?.name || 'Anonymous',
      location: processedLocation,
      assignedTo: null,
      images: images || [], // Add uploaded file URLs
      timeline: [initialTimelineEntry], // Initialize with creation entry
    });
    
    console.log('🖼️ Images included:', images?.length || 0, 'files')

    console.log('✅ Issue saved successfully to MongoDB!')
    console.log('🎆 Issue details:', {
      _id: newIssue._id,
      title: newIssue.title,
      location: newIssue.location,
      createdAt: newIssue.createdAt
    })
    
    // Verify the issue was actually saved
    const savedCount = await Issue.countDocuments({ _id: newIssue._id })
    console.log('🔍 Verification - Issue exists in DB:', savedCount === 1)
    
    // Check total issues in database
    const totalIssues = await Issue.countDocuments({})
    console.log('📈 Total issues in database:', totalIssues)

    return NextResponse.json(newIssue, { status: 201 });
  } catch (error) {
    console.error('Error creating issue:', error);
    return NextResponse.json(
      { error: 'Failed to create issue' },
      { status: 500 }
    );
  }
}
