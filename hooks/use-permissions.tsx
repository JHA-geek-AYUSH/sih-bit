"use client";

import { useSession } from 'next-auth/react';
import { useMemo } from 'react';
import { hasPermission, hasAnyPermission, type Permission } from '@/lib/permissions';

/**
 * Custom hook to check user permissions
 * Provides easy-to-use permission checking functions for components
 */
export function usePermissions() {
  const { data: session } = useSession();
  
  const userRole = session?.user?.role;
  
  const permissions = useMemo(() => ({
    /**
     * Check if the current user has a specific permission
     */
    can: (permission: Permission): boolean => {
      if (!userRole) return false;
      return hasPermission(userRole, permission);
    },
    
    /**
     * Check if the current user has any of the specified permissions
     */
    canAny: (permissions: Permission[]): boolean => {
      if (!userRole) return false;
      return hasAnyPermission(userRole, permissions);
    },
    
    /**
     * Check if the current user has all of the specified permissions
     */
    canAll: (permissions: Permission[]): boolean => {
      if (!userRole) return false;
      return permissions.every(permission => hasPermission(userRole, permission));
    },
    
    /**
     * Get the current user's role
     */
    getRole: (): string | undefined => userRole,
    
    /**
     * Check if the current user has a specific role
     */
    hasRole: (role: string): boolean => userRole === role,
    
    /**
     * Check if the current user is an admin
     */
    isAdmin: (): boolean => userRole === 'admin',
    
    /**
     * Check if the current user is a manager or admin
     */
    isManager: (): boolean => userRole === 'manager' || userRole === 'admin',
    
    /**
     * Check if the current user is staff, manager, or admin
     */
    isStaff: (): boolean => ['staff', 'manager', 'admin'].includes(userRole || ''),
  }), [userRole]);
  
  return permissions;
}

/**
 * Higher-order component to conditionally render content based on permissions
 */
interface PermissionGateProps {
  children: React.ReactNode;
  permission?: Permission;
  permissions?: Permission[];
  requireAll?: boolean; // If true, user must have ALL permissions; if false, ANY permission
  role?: string;
  fallback?: React.ReactNode;
}

export function PermissionGate({
  children,
  permission,
  permissions = [],
  requireAll = true,
  role,
  fallback = null,
}: PermissionGateProps) {
  const { can, canAny, canAll, hasRole } = usePermissions();
  
  // Check role if specified
  if (role && !hasRole(role)) {
    return fallback;
  }
  
  // Check single permission if specified
  if (permission && !can(permission)) {
    return fallback;
  }
  
  // Check multiple permissions if specified
  if (permissions.length > 0) {
    const hasPermissions = requireAll ? canAll(permissions) : canAny(permissions);
    if (!hasPermissions) {
      return fallback;
    }
  }
  
  return <>{children}</>;
}
