import { NextRequest } from 'next/server';
import { signIn } from '@/auth';
import { AuthError } from 'next-auth';
import { errorResponse, successResponse, validationError } from '@/lib/api-utils';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/lib/models/User';
import { verifyToken } from '@/lib/auth-utils';

export async function POST(request: NextRequest) {
  try {
    const { email, password, token } = await request.json();

    // Handle token-based authentication (for magic links, etc.)
    if (token) {
      try {
        const { payload } = await verifyToken<{ email: string }>(token);
        if (!payload) {
          return errorResponse('Invalid or expired token', 401);
        }
        
        await connectToDatabase();
        const user = await User.findOneAndUpdate(
          { email: payload.email },
          { $set: { lastLogin: new Date() } },
          { new: true }
        ).select('-password -__v');

        if (!user) {
          return errorResponse('User not found', 404);
        }

        // Sign in the user
        await signIn('credentials', {
          email: user.email,
          password: '', // Not needed for token-based auth
          redirect: false,
        });

        return successResponse({
          user,
          message: 'Login successful',
        });
      } catch (tokenError) {
        console.error('Token verification error:', tokenError);
        return errorResponse('Invalid or expired token', 401);
      }
    }

    // Email/Password authentication
    if (!email || !password) {
      return validationError({
        email: !email ? ['Email is required'] : [],
        password: !password ? ['Password is required'] : [],
      });
    }

    try {
      // Attempt to sign in with credentials
      const result = await signIn('credentials', {
        email,
        password,
        redirect: false,
      });

      if (!result?.ok) {
        // Check if the error is due to unverified email
        await connectToDatabase();
        const user = await User.findOne({ email });
        
        if (user && !user.isVerified) {
          return errorResponse('Please verify your email before logging in', 403, {
            requiresVerification: true,
          });
        }
        
        return errorResponse('Invalid email or password', 401);
      }

      // Update last login time
      await connectToDatabase();
      await User.findOneAndUpdate(
        { email },
        { $set: { lastLogin: new Date() } }
      );

      return successResponse({
        message: 'Login successful',
      });
    } catch (error) {
      console.error('Login error:', error);
      
      if (error instanceof AuthError) {
        switch (error.type) {
          case 'CredentialsSignin':
            return errorResponse('Invalid email or password', 401);
          case 'EmailNotVerified':
            return errorResponse(error.message, 403, {
              requiresVerification: true,
            });
          default:
            return errorResponse('Authentication failed', 401);
        }
      }
      
      return errorResponse('An error occurred during login', 500);
    }
  } catch (error) {
    console.error('Login error:', error);
    return errorResponse('An unexpected error occurred', 500);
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
