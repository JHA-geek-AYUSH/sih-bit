/**
 * Authentication and Role-Based Access Control (RBAC) System
 *
 * This module provides mock authentication functionality for the Jharkhand Municipal Corporation Dashboard.
 *
 * BACKEND IMPLEMENTATION NOTES:
 * - Replace mock functions with actual authentication service (e.g., NextAuth.js, Supabase Auth, etc.)
 * - Implement secure session management with JWT tokens or server-side sessions
 * - Add password hashing and validation
 * - Implement proper user registration and password reset flows
 * - Add audit logging for authentication events
 * - Consider implementing 2FA for admin accounts
 * - Integrate with Jharkhand government SSO systems
 * - Add integration with Aadhaar authentication for citizen services
 */

export type UserRole = "admin" | "manager" | "staff"

export interface User {
  id: string
  email: string
  name: string
  role: UserRole
  department?: string
  avatar?: string
  permissions: string[]
  lastLogin?: Date
  isActive: boolean
  isVerified: boolean
}

export interface AuthState {
  user: User | null
  isAuthenticated: boolean
  isLoading: boolean
}

// Mock user data - Replace with actual database queries
const MOCK_USERS: User[] = [
  {
    id: "1",
    email: "admin@jharkhandmc.gov.in",
    name: "Municipal Administrator",
    role: "admin",
    department: "Administration",
    permissions: ["*"], // Full access
    lastLogin: new Date(),
    isActive: true,
  },
  {
    id: "2",
    email: "manager@jharkhandmc.gov.in",
    name: "Department Manager",
    role: "manager",
    department: "Public Works",
    permissions: ["dashboard.view", "issues.manage", "community.moderate", "reports.view"],
    lastLogin: new Date(),
    isActive: true,
  },
  {
    id: "3",
    email: "staff@jharkhandmc.gov.in",
    name: "Field Agent",
    role: "staff",
    department: "Field Operations",
    permissions: ["dashboard.view", "issues.update", "community.view"],
    lastLogin: new Date(),
    isActive: true,
  },
]

/**
 * Mock authentication function
 *
 * BACKEND TODO:
 * - Implement actual credential validation
 * - Add rate limiting for login attempts
 * - Hash and compare passwords securely
 * - Generate secure session tokens
 * - Log authentication attempts
 * - Integrate with Jharkhand government authentication systems
 */
export async function authenticateUser(email: string, password: string): Promise<User | null> {
  try {
    console.log('🔑 Authenticating user:', email);
    
    // Import database connection and User model
    const { db } = await import('./db');
    const { User: UserModel } = await import('./schema');
    const bcrypt = await import('bcryptjs');

    // Connect to database
    console.log('🔗 Connecting to database...');
    await db.connect();
    console.log('✅ Database connected');

    // Find user by email
    console.log('🔍 Searching for user:', email);
    const dbUser = await UserModel.findOne({ email, isActive: true }).lean();
    
    if (!dbUser) {
      console.log('❌ User not found in database:', email);
      
      // Let's also check if ANY users exist
      const userCount = await UserModel.countDocuments({});
      console.log('📄 Total users in database:', userCount);
      
      if (userCount === 0) {
        console.log('⚠️ No users found in database. Creating default admin user...');
        
        // Create a default admin user for development
        const hashedPassword = await bcrypt.hash('demo123', 10);
        const defaultUser = await UserModel.create({
          email: 'admin@jharkhandmc.gov.in',
          name: 'Municipal Administrator',
          password: hashedPassword,
          role: 'admin',
          department: 'Administration',
          isVerified: true,
          isActive: true,
          permissions: ['*']
        });
        
        console.log('✅ Default admin user created:', defaultUser.email);
        
        // Now check if this is the user being authenticated
        if (email === 'admin@jharkhandmc.gov.in') {
          // Return the newly created user
          return {
            id: defaultUser._id.toString(),
            email: defaultUser.email,
            name: defaultUser.name,
            role: defaultUser.role as UserRole,
            department: defaultUser.department,
            permissions: defaultUser.permissions || [],
            lastLogin: new Date(),
            isActive: defaultUser.isActive,
            isVerified: defaultUser.isVerified || false,
          };
        }
      }
      
      return null;
    }
    
    console.log('✅ User found in database:', { email: dbUser.email, role: dbUser.role, isActive: dbUser.isActive });

    // For development purposes, accept both hashed passwords and plain text "demo123"
    console.log('🔐 Validating password for user...');
    let isPasswordValid = false;
    
    if (password === "demo123") {
      // Development fallback
      console.log('✅ Using development password fallback');
      isPasswordValid = true;
    } else if (dbUser.password) {
      // Check if password is hashed
      if (dbUser.password.startsWith('$2')) {
        // It's a bcrypt hash
        console.log('🔒 Comparing bcrypt hash...');
        isPasswordValid = await bcrypt.compare(password, dbUser.password);
        console.log('🔒 Bcrypt comparison result:', isPasswordValid);
      } else {
        // Plain text comparison (for development)
        console.log('🔓 Comparing plain text password...');
        isPasswordValid = password === dbUser.password;
        console.log('🔓 Plain text comparison result:', isPasswordValid);
      }
    } else {
      console.log('❌ No password found for user');
    }
    
    if (!isPasswordValid) {
      console.log('❌ Password validation failed for user:', email);
      return null;
    }
    
    console.log('✅ Password validation successful for user:', email);

    // Update last login
    await UserModel.updateOne(
      { _id: dbUser._id },
      { lastLogin: new Date() }
    );

    // Return user data
    return {
      id: dbUser._id.toString(),
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role as UserRole,
      department: dbUser.department,
      permissions: dbUser.permissions || [],
      lastLogin: new Date(),
      isActive: dbUser.isActive,
      isVerified: dbUser.isVerified || false, // Include verification status
    };
  } catch (error) {
    console.error('❌ Authentication error for user:', email);
    console.error('❌ Error details:', error);
    console.error('❌ Stack trace:', error instanceof Error ? error.stack : 'No stack trace');
    return null;
  }
}

/**
 * Get current user session
 *
 * BACKEND TODO:
 * - Validate session token from cookies/headers
 * - Check token expiration
 * - Refresh tokens if needed
 * - Handle session cleanup
 * - Integrate with Jharkhand government session management
 */
export async function getCurrentUser(): Promise<User | null> {
  // This function is now handled by NextAuth session management
  // Use useSession() hook on the client side or auth() on server side
  console.warn('getCurrentUser() is deprecated. Use NextAuth session instead.');
  return null;
}

/**
 * Logout user and cleanup session
 *
 * BACKEND TODO:
 * - Invalidate server-side session
 * - Clear authentication cookies
 * - Log logout event
 * - Cleanup any cached data
 */
export async function logoutUser(): Promise<void> {
  // This function is now handled by NextAuth signOut()
  console.warn('logoutUser() is deprecated. Use NextAuth signOut() instead.');
}

/**
 * Check if user has specific permission
 *
 * BACKEND TODO:
 * - Implement granular permission checking
 * - Add role hierarchy validation
 * - Cache permissions for performance
 * - Add permission inheritance logic
 */
export function hasPermission(user: User | null, permission: string): boolean {
  if (!user || !user.isActive) return false

  // Admin has all permissions
  if (user.permissions.includes("*")) return true

  // Check specific permission
  return user.permissions.includes(permission)
}

/**
 * Get permissions for user role
 */
export function getRolePermissions(role: UserRole): string[] {
  const rolePermissions = {
    admin: ["*"],
    manager: ["dashboard.view", "issues.manage", "community.moderate", "reports.view", "analytics.view"],
    staff: ["dashboard.view", "issues.update", "community.view"],
  }

  return rolePermissions[role] || []
}
