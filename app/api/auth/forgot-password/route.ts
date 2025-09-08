import { NextRequest } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/lib/models/User';
import { generatePasswordResetToken } from '@/lib/auth-utils';
import { sendPasswordResetEmail } from '@/lib/email';
import { errorResponse, successResponse, validationError } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    const { email } = await request.json();

    // Input validation
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return validationError({
        email: ['Please enter a valid email address'],
      });
    }

    await connectToDatabase();

    // Find user by email
    const user = await User.findOne({ email });

    // For security, don't reveal if the email exists or not
    if (!user) {
      return successResponse(
        { message: 'If an account with that email exists, you will receive a password reset link' },
        200
      );
    }

    // Generate password reset token
    const { token: resetToken, expiresAt: resetExpires } = generatePasswordResetToken();

    // Save the reset token to the user document
    user.passwordResetToken = resetToken;
    user.passwordResetExpires = resetExpires;
    await user.save();

    try {
      // Send password reset email
      await sendPasswordResetEmail(email, resetToken);
    } catch (emailError) {
      console.error('Failed to send password reset email:', emailError);
      // Don't fail the request if email sending fails
    }

    return successResponse(
      { message: 'If an account with that email exists, you will receive a password reset link' },
      200
    );
  } catch (error) {
    console.error('Forgot password error:', error);
    return errorResponse(
      'Failed to process password reset request. Please try again later.',
      500,
      process.env.NODE_ENV === 'development' ? error : undefined
    );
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
