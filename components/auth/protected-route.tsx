"use client"

import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, type ReactNode, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from '@/components/ui/use-toast';
import { hasPermission, hasAnyPermission, type Permission } from '@/lib/permissions';

// Import the extended Session type from next-auth.d.ts
import { Session } from 'next-auth';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: string;
  requiredPermissions?: Permission[];
  requireAll?: boolean; // If true, user must have ALL permissions; if false, user needs ANY permission
  loadingFallback?: ReactNode;
  unauthorizedFallback?: ReactNode;
}

export function ProtectedRoute({
  children,
  requiredRole,
  requiredPermissions = [],
  requireAll = true,
  loadingFallback,
  unauthorizedFallback,
}: ProtectedRouteProps) {
  const { data: session, status } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get('callbackUrl') || '/';

  const isLoading = status === 'loading';
  const isAuthenticated = status === 'authenticated';
  
  // Memoize the role check to prevent unnecessary re-renders
  const hasRequiredRole = useCallback(() => {
    if (!requiredRole) return true;
    if (!session?.user?.role) return false;
    return session.user.role === requiredRole;
  }, [requiredRole, session?.user?.role]);

  // Memoize the permission check
  const hasRequiredPermissions = useCallback(() => {
    if (!requiredPermissions || requiredPermissions.length === 0) return true;
    if (!session?.user?.role) return false;

    if (requireAll) {
      // Check if user has ALL required permissions
      return requiredPermissions.every(permission => 
        hasPermission(session.user.role, permission)
      );
    } else {
      // Check if user has ANY of the required permissions
      return hasAnyPermission(session.user.role, requiredPermissions);
    }
  }, [requiredPermissions, requireAll, session?.user?.role]);

  useEffect(() => {
    // Only run the effect when authentication state is determined
    if (isLoading) return;

    if (!isAuthenticated) {
      // Only redirect if we're not already on the homepage
      if (window.location.pathname !== '/') {
        console.log('User not authenticated, redirecting to homepage...')
        router.push(`/?callbackUrl=${encodeURIComponent(callbackUrl)}`);
        toast({
          title: 'Authentication required',
          description: 'You need to be signed in to access this page',
          variant: 'destructive',
        });
      }
    } else if (requiredRole && !hasRequiredRole()) {
      // User is authenticated but doesn't have the required role
      toast({
        title: 'Access Denied',
        description: 'You do not have the required role to access this page',
        variant: 'destructive',
      });
      
      // Optionally redirect to a different page if needed
      // router.push('/unauthorized');
    } else if (requiredPermissions.length > 0 && !hasRequiredPermissions()) {
      // User is authenticated but doesn't have the required permissions
      toast({
        title: 'Access Denied',
        description: 'You do not have the required permissions to access this page',
        variant: 'destructive',
      });
      
      // Optionally redirect to a different page if needed
      // router.push('/unauthorized');
    }
  }, [isLoading, isAuthenticated, hasRequiredRole, hasRequiredPermissions, router, callbackUrl, requiredRole, requiredPermissions]);

  // Show loading state
  if (isLoading) {
    return loadingFallback || (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // If not authenticated, show loading state (will be redirected by useEffect)
  if (!isAuthenticated) {
    return loadingFallback || (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Check for required role if specified
  if (requiredRole && !hasRequiredRole()) {
    return (
      unauthorizedFallback || (
        <div className="flex min-h-screen flex-col items-center justify-center px-4">
          <div className="w-full max-w-md rounded-lg border border-red-300 bg-red-50 p-8 text-center shadow-sm">
            <h2 className="mb-3 text-2xl font-bold text-red-700">Access Denied</h2>
            <p className="mb-6 text-red-600">
              You don't have the required role to access this page.
            </p>
            <button
              onClick={() => router.push('/')}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Return Home
            </button>
          </div>
        </div>
      )
    );
  }

  // Check for required permissions if specified
  if (requiredPermissions.length > 0 && !hasRequiredPermissions()) {
    return (
      unauthorizedFallback || (
        <div className="flex min-h-screen flex-col items-center justify-center px-4">
          <div className="w-full max-w-md rounded-lg border border-red-300 bg-red-50 p-8 text-center shadow-sm">
            <h2 className="mb-3 text-2xl font-bold text-red-700">Access Denied</h2>
            <p className="mb-6 text-red-600">
              You don't have the required permissions to access this page.
            </p>
            <button
              onClick={() => router.push('/')}
              className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
            >
              Return Home
            </button>
          </div>
        </div>
      )
    );
  }

  // If we've reached here, the user is authenticated and has the required role and permissions
  return (
    <>
      {children}
      {/* Add any global auth-related UI here */}
      {/* Email verification temporarily disabled for development */}
      {false && !session.user?.isVerified && (
        <div className="bg-yellow-50 p-4 text-center text-yellow-800">
          Please verify your email address to access all features.
        </div>
      )}
    </>
  );
}
