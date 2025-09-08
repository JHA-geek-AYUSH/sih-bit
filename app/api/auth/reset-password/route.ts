import { NextRequest } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';
import { User } from '@/lib/models/User';
import { hashPassword } from '@/lib/auth-utils';
import { errorResponse, successResponse, validationError } from '@/lib/api-utils';

export async function POST(request: NextRequest) {
  try {
    const { token, password } = await request.json();
    
    // Input validation
    const errors: Record<string, string[]> = {};
    
    if (!token) {
      errors.token = ['Reset token is required'];
    }
    
    if (!password || password.length < 8) {
      errors.password = ['Password must be at least 8 characters long'];
    }
    
    if (Object.keys(errors).length > 0) {
      return validationError(errors);
    }

    await connectToDatabase();

    // Find user by reset token and check if it's not expired
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetExpires: { $gt: new Date() },
    });

    if (!user) {
      return errorResponse('Invalid or expired reset token', 400);
    }

    // Update the password and clear the reset token
    user.password = password;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    
    // Hash the password (this will be handled by the pre-save hook in the User model)
    await user.save();

    return successResponse(
      { message: 'Password has been reset successfully' },
      200
    );
  } catch (error) {
    console.error('Reset password error:', error);
    return errorResponse(
      'Failed to reset password. Please try again.',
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
