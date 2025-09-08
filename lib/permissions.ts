/**
 * Role-Based Access Control (RBAC) System
 * Defines permissions and access levels for the Jharkhand Municipal System
 */

// Define all available permissions in the system
export const PERMISSIONS = {
  // Dashboard permissions
  'dashboard.view': 'View dashboard',
  'dashboard.analytics': 'View detailed analytics',
  
  // Issue management permissions  
  'issues.view': 'View issues',
  'issues.create': 'Create new issues',
  'issues.edit': 'Edit existing issues',
  'issues.resolve': 'Mark issues as resolved',
  'issues.assign': 'Assign issues to staff',
  'issues.delete': 'Delete issues',
  'issues.comment': 'Add comments to issues',
  
  // User management permissions
  'users.view': 'View user list',
  'users.create': 'Create new users', 
  'users.edit': 'Edit user details',
  'users.delete': 'Delete users',
  'users.roles': 'Manage user roles',
  
  // System administration
  'system.settings': 'Manage system settings',
  'system.logs': 'View system logs',
  'system.backup': 'Create and restore backups',
  
  // Analytics and reporting
  'analytics.view': 'View basic analytics',
  'analytics.advanced': 'View advanced reports',
  'analytics.export': 'Export data and reports',
  
  // Community features
  'community.view': 'View community features',
  'community.moderate': 'Moderate community content',
} as const

export type Permission = keyof typeof PERMISSIONS

// Define role hierarchy and their permissions
export const ROLE_PERMISSIONS: Record<string, Permission[]> = {
  // Citizens - Basic reporting and viewing capabilities
  'user': [
    'dashboard.view',
    'issues.view',
    'issues.create', 
    'issues.comment',
    'community.view',
  ],
  
  // Municipal staff - Operational issue management
  'staff': [
    'dashboard.view',
    'dashboard.analytics',
    'issues.view',
    'issues.create',
    'issues.edit',
    'issues.resolve',
    'issues.comment',
    'analytics.view',
    'community.view',
  ],
  
  // Department managers - Team and assignment management
  'manager': [
    'dashboard.view',
    'dashboard.analytics', 
    'issues.view',
    'issues.create',
    'issues.edit',
    'issues.resolve',
    'issues.assign',
    'issues.comment',
    'users.view',
    'analytics.view',
    'analytics.advanced',
    'analytics.export',
    'community.view',
    'community.moderate',
  ],
  
  // System administrators - Full access
  'admin': [
    'dashboard.view',
    'dashboard.analytics',
    'issues.view',
    'issues.create', 
    'issues.edit',
    'issues.resolve',
    'issues.assign',
    'issues.delete',
    'issues.comment',
    'users.view',
    'users.create',
    'users.edit',
    'users.delete',
    'users.roles',
    'system.settings',
    'system.logs',
    'system.backup',
    'analytics.view',
    'analytics.advanced',
    'analytics.export',
    'community.view',
    'community.moderate',
  ],
}

/**
 * Check if a user role has a specific permission
 */
export function hasPermission(userRole: string, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole] || []
  return rolePermissions.includes(permission)
}

/**
 * Check if a user role has any of the specified permissions
 */
export function hasAnyPermission(userRole: string, permissions: Permission[]): boolean {
  return permissions.some(permission => hasPermission(userRole, permission))
}

/**
 * Check if a user role has all of the specified permissions
 */
export function hasAllPermissions(userRole: string, permissions: Permission[]): boolean {
  return permissions.every(permission => hasPermission(userRole, permission))
}

/**
 * Get all permissions for a role
 */
export function getRolePermissions(userRole: string): Permission[] {
  return ROLE_PERMISSIONS[userRole] || []
}

/**
 * Get human-readable permission descriptions
 */
export function getPermissionDescription(permission: Permission): string {
  return PERMISSIONS[permission] || permission
}

/**
 * Role hierarchy for display purposes
 */
export const ROLE_HIERARCHY = {
  'user': {
    label: 'Citizen',
    description: 'General public - can report issues and view community information',
    level: 1,
  },
  'staff': {
    label: 'Municipal Staff',
    description: 'Municipal employees - can manage and resolve issues',
    level: 2,
  },
  'manager': {
    label: 'Department Manager',
    description: 'Department heads - can assign issues and manage teams',
    level: 3,
  },
  'admin': {
    label: 'System Administrator', 
    description: 'Full system access - can manage users and system settings',
    level: 4,
  },
}

/**
 * Get role display information
 */
export function getRoleInfo(role: string) {
  return ROLE_HIERARCHY[role] || {
    label: role,
    description: 'Unknown role',
    level: 0,
  }
}
