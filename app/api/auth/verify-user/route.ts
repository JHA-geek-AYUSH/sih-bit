import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';
import { User } from '@/lib/schema';
import { db } from '@/lib/db';

// POST /api/auth/verify-user - Manually verify a user (for development)
export async function POST(request: NextRequest) {
  try {
    console.log('🔧 Manual user verification request...');
    
    // Check authentication - only admins can verify users
    const session = await getServerSession(authConfig);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { email, verify } = await request.json();
    
    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Connect to database
    await db.connect();
    
    // Find user by email
    const user = await User.findOne({ email });
    
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update verification status
    const isVerified = verify !== false; // Default to true unless explicitly set to false
    await User.updateOne(
      { email },
      { isVerified, verificationToken: null }
    );

    console.log(`✅ User ${email} verification status updated to: ${isVerified}`);

    return NextResponse.json({
      message: `User ${isVerified ? 'verified' : 'unverified'} successfully`,
      user: {
        email: user.email,
        name: user.name,
        isVerified
      }
    });

  } catch (error) {
    console.error('❌ Error verifying user:', error);
    return NextResponse.json(
      { error: 'Failed to verify user' },
      { status: 500 }
    );
  }
}

// GET /api/auth/verify-user - Get verification status of all users (for debugging)
export async function GET(request: NextRequest) {
  try {
    // Check authentication - only admins can view verification status
    const session = await getServerSession(authConfig);
    if (!session || session.user?.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Connect to database
    await db.connect();
    
    // Get all users with their verification status
    const users = await User.find({}, {
      email: 1,
      name: 1,
      role: 1,
      isVerified: 1,
      createdAt: 1
    }).lean();

    return NextResponse.json({
      users: users.map(user => ({
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified || false,
        createdAt: user.createdAt
      }))
    });

  } catch (error) {
    console.error('❌ Error getting user verification status:', error);
    return NextResponse.json(
      { error: 'Failed to get user verification status' },
      { status: 500 }
    );
  }
}
