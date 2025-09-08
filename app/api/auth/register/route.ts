import { NextRequest } from 'next/server';
import { User } from '@/lib/models/User';
import { connectToDatabase } from '@/lib/mongodb';
import { 
  successResponse, 
  errorResponse, 
  validationError 
} from '@/lib/api-utils';
import { generateVerificationToken } from '@/lib/auth-utils';
import { sendVerificationEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

    // Input validation
    const errors: Record<string, string[]> = {};
    
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = ['Please enter a valid email address'];
    }
    
    if (!password || password.length < 8) {
      errors.password = ['Password must be at least 8 characters long'];
    }
    
    if (!name || name.trim().length < 2) {
      errors.name = ['Name must be at least 2 characters long'];
    }
    
    if (Object.keys(errors).length > 0) {
      return validationError(errors);
    }

    await connectToDatabase();

    // Check if user already exists
    const existingUser = await User.findOne({ email }).lean();

    if (existingUser) {
      return errorResponse('Email already in use', 400);
    }

    // Generate verification token
    const { token: verificationToken, expiresAt: verificationExpires } = 
      generateVerificationToken();

    // Create user
    const user = new User({
      email,
      password,
      name,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires,
      isVerified: false, // Will be set to true after email verification
    });

    await user.save();

    try {
      // Send verification email
      await sendVerificationEmail(email, verificationToken);
    } catch (emailError) {
      console.error('Failed to send verification email:', emailError);
      // Don't fail the request if email sending fails
    }

    // Don't send sensitive data in the response
    const userData = user.toObject();
    delete userData.password;
    delete userData.emailVerificationToken;
    delete userData.emailVerificationExpires;
    delete userData.passwordResetToken;
    delete userData.passwordResetExpires;

    return successResponse(
      { 
        user: userData,
        message: 'Registration successful. Please check your email to verify your account.'
      },
      201
    );
  } catch (error) {
    console.error('Registration error:', error);
    return errorResponse(
      'An error occurred during registration. Please try again.',
      500,
      process.env.NODE_ENV === 'development' ? error : undefined
    );
  }
}

// Add OPTIONS method for CORS preflight
// This is necessary for some frontend frameworks like Next.js API routes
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
