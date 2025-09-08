import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authConfig } from '@/auth.config';

export async function GET() {
  try {
    const session = await getServerSession(authConfig);
    
    if (!session?.user) {
      return NextResponse.json(
        { isAuthenticated: false },
        { status: 200 }
      );
    }

    // Return user data without sensitive information
    const { password, ...userWithoutPassword } = session.user;
    
    return NextResponse.json({
      isAuthenticated: true,
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Session error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch session' },
      { status: 500 }
    );
  }
}
