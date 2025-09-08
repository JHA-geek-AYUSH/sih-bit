import { NextRequest } from 'next/server';
import { signOut } from '@/auth';
import { errorResponse, successResponse } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    // Get the session token from the request cookies
    const sessionToken = request.cookies.get('next-auth.session-token')?.value ||
                       request.cookies.get('__Secure-next-auth.session-token')?.value;
    
    if (sessionToken) {
      try {
        // Clear the session from the database if using database sessions
        // This is optional and depends on your session strategy
        // await clearSession(sessionToken);
      } catch (dbError) {
        console.error('Error clearing session from database:', dbError);
        // Don't fail the logout if we can't clear the session from the database
      }
    }

    // Sign out and clear the session cookie
    await signOut({ 
      redirect: false,
      // This ensures the session is completely cleared
      callbackUrl: '/',
    });

    // Return success response with cache control headers
    const response = successResponse({ message: 'Successfully logged out' });
    
    // Clear auth cookies explicitly
    response.cookies.set({
      name: 'next-auth.session-token',
      value: '',
      path: '/',
      expires: new Date(0),
    });
    
    response.cookies.set({
      name: '__Secure-next-auth.session-token',
      value: '',
      path: '/',
      secure: true,
      sameSite: 'lax',
      expires: new Date(0),
    });

    // Add security headers
    response.headers.set('Cache-Control', 'no-store, max-age=0');
    response.headers.set('Pragma', 'no-cache');
    
    return response;
  } catch (error) {
    console.error('Logout error:', error);
    return errorResponse('Failed to log out. Please try again.', 500);
  }
}

// Add OPTIONS method for CORS preflight
export const OPTIONS = async () => {
  return new Response(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    },
  });
};
