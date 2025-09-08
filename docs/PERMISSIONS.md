# Role-Based Permission System

This document explains the role-based access control (RBAC) system implemented in the Jharkhand Civic Response Platform.

## Overview

The system implements a comprehensive permission-based access control system with the following components:

- **Roles**: `admin`, `manager`, `staff`, `user`
- **Permissions**: Granular permissions for different system operations
- **Components**: React components to enforce permissions in the UI
- **Routes**: Protected routes based on permissions

## Roles and Permissions

### Admin Role
Administrators have full system access:
- All dashboard features
- Full issue management (create, view, edit, resolve, delete, assign)
- User management
- System settings
- Analytics and reporting
- Community management

### Manager Role  
Managers can oversee operations:
- Dashboard access
- Issue management (create, view, edit, resolve, assign)
- Analytics and reporting
- Community management
- Staff oversight

### Staff Role
Staff members handle day-to-day operations:
- Dashboard access
- Issue management (create, view, comment, resolve)
- Basic analytics

### User Role
Regular users (citizens) can:
- Create issues
- View their own issues
- Comment on their issues

## Permission Categories

### Dashboard Permissions
- `dashboard.view` - Access to dashboard

### Issue Permissions
- `issues.view` - View issues
- `issues.create` - Create new issues
- `issues.edit` - Edit existing issues
- `issues.resolve` - Mark issues as resolved
- `issues.delete` - Delete issues
- `issues.assign` - Assign issues to staff
- `issues.comment` - Add comments to issues

### User Management Permissions
- `users.view` - View user list
- `users.create` - Create new users
- `users.edit` - Edit user profiles
- `users.delete` - Delete users

### Analytics Permissions
- `analytics.view` - View analytics dashboard
- `analytics.export` - Export analytics data

### Community Permissions
- `community.view` - View community features
- `community.manage` - Manage community content

### System Permissions
- `system.settings` - Access system settings
- `system.backup` - Manage system backups

## Usage Examples

### Using the usePermissions Hook

```tsx
import { usePermissions } from '@/hooks/use-permissions';

function IssueActions({ issue }) {
  const { can, isAdmin, isStaff } = usePermissions();

  return (
    <div>
      {can('issues.edit') && (
        <button>Edit Issue</button>
      )}
      
      {can('issues.resolve') && (
        <button>Resolve Issue</button>
      )}
      
      {isAdmin() && (
        <button>Delete Issue</button>
      )}
    </div>
  );
}
```

### Using the PermissionGate Component

```tsx
import { PermissionGate } from '@/hooks/use-permissions';

function IssueDetail() {
  return (
    <div>
      <h1>Issue Details</h1>
      
      <PermissionGate permission="issues.edit">
        <button>Edit Issue</button>
      </PermissionGate>
      
      <PermissionGate permissions={['issues.resolve', 'issues.assign']} requireAll={false}>
        <div>
          <button>Resolve</button>
          <button>Assign</button>
        </div>
      </PermissionGate>
      
      <PermissionGate role="admin" fallback={<p>Admin only feature</p>}>
        <AdminOnlyComponent />
      </PermissionGate>
    </div>
  );
}
```

### Using ProtectedRoute

```tsx
import { ProtectedRoute } from '@/components/auth/protected-route';

// Single permission
export default function IssuesPage() {
  return (
    <ProtectedRoute requiredPermissions={["issues.view"]}>
      <IssuesList />
    </ProtectedRoute>
  );
}

// Multiple permissions (require ALL)
export default function AdminPage() {
  return (
    <ProtectedRoute 
      requiredPermissions={["users.manage", "system.settings"]} 
      requireAll={true}
    >
      <AdminPanel />
    </ProtectedRoute>
  );
}

// Multiple permissions (require ANY)
export default function ManagerPage() {
  return (
    <ProtectedRoute 
      requiredPermissions={["analytics.view", "community.manage"]} 
      requireAll={false}
    >
      <ManagerDashboard />
    </ProtectedRoute>
  );
}

// Role-based protection
export default function StaffPage() {
  return (
    <ProtectedRoute requiredRole="staff">
      <StaffDashboard />
    </ProtectedRoute>
  );
}
```

## API Integration

### Checking Permissions on the Server

When implementing API routes, always check permissions server-side:

```typescript
// /api/issues/[id]/resolve.ts
import { getServerSession } from 'next-auth';
import { hasPermission } from '@/lib/permissions';

export async function PUT(request: Request) {
  const session = await getServerSession();
  
  if (!session?.user?.role) {
    return new Response('Unauthorized', { status: 401 });
  }
  
  if (!hasPermission(session.user.role, 'issues.resolve')) {
    return new Response('Forbidden', { status: 403 });
  }
  
  // Proceed with resolving the issue
  // ...
}
```

## Security Considerations

1. **Server-Side Validation**: Always validate permissions on the server side. Client-side checks are for UX only.

2. **Principle of Least Privilege**: Users should only have the minimum permissions necessary for their role.

3. **Permission Inheritance**: Higher roles inherit permissions from lower roles where appropriate.

4. **Audit Trail**: Consider logging permission checks for security auditing.

5. **Role Assignment**: Ensure proper role assignment mechanisms with admin approval.

## Future Enhancements

1. **Dynamic Permissions**: Allow runtime permission assignment
2. **Resource-Based Permissions**: Permissions based on specific resources (e.g., own issues only)
3. **Time-Based Permissions**: Temporary permission grants
4. **Integration with External Systems**: Connect with Jharkhand government IAM systems
5. **Advanced RBAC**: Support for groups, hierarchical roles, and delegation

## Testing Permissions

```tsx
// Test different role scenarios
describe('Permission System', () => {
  test('admin has all permissions', () => {
    const adminPermissions = getRolePermissions('admin');
    expect(adminPermissions).toContain('issues.delete');
    expect(adminPermissions).toContain('users.manage');
  });

  test('staff cannot delete issues', () => {
    expect(hasPermission('staff', 'issues.delete')).toBe(false);
  });

  test('user can only create issues', () => {
    expect(hasPermission('user', 'issues.create')).toBe(true);
    expect(hasPermission('user', 'issues.resolve')).toBe(false);
  });
});
```

This permission system provides a robust foundation for securing the Jharkhand Civic Response Platform while maintaining flexibility for future enhancements.
