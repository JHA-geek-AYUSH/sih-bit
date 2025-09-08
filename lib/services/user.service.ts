import { eq, and, isNull, gt } from 'drizzle-orm';
import { db } from '../db';
import { users } from '../schema';
import { hashPassword, comparePasswords, generatePasswordResetToken } from '../auth-utils';
import { NewUser, User } from '../schema';

export class UserService {
  static async createUser(userData: Omit<NewUser, 'id' | 'createdAt' | 'updatedAt'>): Promise<User> {
    try {
      const hashedPassword = await hashPassword(userData.password);
      
      const [user] = await db
        .insert(users)
        .values({
          ...userData,
          password: hashedPassword,
        })
        .returning();

      return user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw new Error('Failed to create user');
    }
  }

  static async findUserByEmail(email: string): Promise<User | null> {
    try {
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);
      
      return user || null;
    } catch (error) {
      console.error('Error finding user by email:', error);
      throw new Error('Failed to find user');
    }
  }

  static async validateUser(email: string, password: string): Promise<User | null> {
    try {
      const user = await this.findUserByEmail(email);
      if (!user) return null;

      const isValid = await comparePasswords(user.password, password);
      if (!isValid) return null;

      return user;
    } catch (error) {
      console.error('Error validating user:', error);
      throw new Error('Failed to validate user');
    }
  }

  static async updateUser(userId: number, userData: Partial<User>): Promise<User> {
    try {
      const [updatedUser] = await db
        .update(users)
        .set({
          ...userData,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId))
        .returning();

      if (!updatedUser) {
        throw new Error('User not found');
      }

      return updatedUser;
    } catch (error) {
      console.error('Error updating user:', error);
      throw new Error('Failed to update user');
    }
  }

  static async deleteUser(userId: number): Promise<boolean> {
    try {
      await db.delete(users).where(eq(users.id, userId));
      return true;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw new Error('Failed to delete user');
    }
  }

  static async verifyEmail(token: string): Promise<boolean> {
    try {
      const [user] = await db
        .update(users)
        .set({
          isVerified: true,
          verificationToken: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(users.verificationToken, token),
            isNull(users.verifiedAt),
            gt(users.verificationTokenExpires, new Date())
          )
        )
        .returning();

      return !!user;
    } catch (error) {
      console.error('Error verifying email:', error);
      throw new Error('Failed to verify email');
    }
  }

  static async requestPasswordReset(email: string): Promise<boolean> {
    try {
      const user = await this.findUserByEmail(email);
      if (!user) return true; // Don't reveal if user exists or not

      const { token, expiresAt } = generatePasswordResetToken();
      
      await db
        .update(users)
        .set({
          resetPasswordToken: token,
          resetPasswordExpires: expiresAt,
          updatedAt: new Date(),
        })
        .where(eq(users.email, email));

      // TODO: Send email with reset link
      console.log(`Password reset token for ${email}:`, token);
      
      return true;
    } catch (error) {
      console.error('Error requesting password reset:', error);
      throw new Error('Failed to request password reset');
    }
  }

  static async resetPassword(
    token: string,
    newPassword: string
  ): Promise<boolean> {
    try {
      const hashedPassword = await hashPassword(newPassword);
      
      const [user] = await db
        .update(users)
        .set({
          password: hashedPassword,
          resetPasswordToken: null,
          resetPasswordExpires: null,
          updatedAt: new Date(),
        })
        .where(
          and(
            eq(users.resetPasswordToken, token),
            gt(users.resetPasswordExpires, new Date())
          )
        )
        .returning();

      return !!user;
    } catch (error) {
      console.error('Error resetting password:', error);
      throw new Error('Failed to reset password');
    }
  }
}
