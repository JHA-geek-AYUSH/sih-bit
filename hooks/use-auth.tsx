"use client"

import { useSession, signIn, signOut } from 'next-auth/react';
import { createContext, useContext, type ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { toast } from '@/components/ui/use-toast';
import { useEffect, useState } from 'react';

type User = {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string | null;
  isVerified?: boolean;
};

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  hasRole: (role: string) => boolean;
  hasAnyRole: (roles: string[]) => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);

  // Get user data from session
  const getUserFromSession = () => {
    if (!session?.user) return null;
    
    return {
      id: session.user.id || '',
      name: session.user.name || null,
      email: session.user.email || null,
      role: (session.user as any)?.role || null,
      isVerified: (session.user as any)?.emailVerified ? true : false,
    };
  };

  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isLoading: true,
  });

  // Handle mounting to prevent hydration issues
  useEffect(() => {
    setMounted(true);
  }, []);

  // Update auth state when session changes (only after mounting)
  useEffect(() => {
    if (!mounted) return;
    
    setAuthState({
      user: getUserFromSession(),
      isAuthenticated: status === 'authenticated',
      isLoading: status === 'loading',
    });
  }, [mounted, session, status]);

  // Handle session changes
  useEffect(() => {
    if (status === 'unauthenticated') {
      // Optionally handle unauthenticated state
      console.log('User is not authenticated');
    }
  }, [status]);

  const login = async (email: string, password: string) => {
    try {
      console.log('🔑 Attempting login for:', email);
      
      const result = await signIn('credentials', {
        redirect: false, // Handle redirect manually
        email,
        password,
        callbackUrl: '/dashboard', // Redirect to dashboard after successful login
      });

      console.log('🗺️ Login result:', result);

      if (result?.error) {
        throw new Error(
          result.error === 'CredentialsSignin' 
            ? 'Invalid email or password' 
            : result.error
        );
      }

      // If login was successful, let NextAuth handle the redirect
      if (result?.ok) {
        console.log('✅ Login successful, NextAuth will handle redirect');
        // Wait a moment for session to update, then use router
        setTimeout(() => {
          router.push('/dashboard');
        }, 100);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to sign in',
        variant: 'destructive',
      });
      return false;
    }
  };

  const logout = async () => {
    try {
      console.log('Logging out user...');
      
      // Clear any local storage or state if needed
      localStorage.removeItem('authState');
      
      // Get the current window location details
      if (typeof window !== 'undefined') {
        const currentOrigin = window.location.origin;
        const currentHost = window.location.host;
        const currentProtocol = window.location.protocol;
        
        console.log('🌐 Current location details:', {
          origin: currentOrigin,
          host: currentHost,
          protocol: currentProtocol,
          href: window.location.href
        });
        
        console.log('🔀 Logout using relative URL to let NextAuth handle host detection');
        
        // Use relative URL instead of absolute to let NextAuth detect the correct host
        await signOut({ 
          callbackUrl: '/',  // Use relative URL
          redirect: true,
        });
      } else {
        // Server-side fallback
        await signOut({ 
          callbackUrl: '/',
          redirect: true,
        });
      }
      
    } catch (error) {
      console.error('Logout error:', error);
      toast({
        title: 'Error',
        description: 'Failed to sign out. Please try again.',
        variant: 'destructive',
      });
      
      // Fallback: redirect manually using current window location
      if (typeof window !== 'undefined') {
        const fallbackUrl = `${window.location.origin}/`;
        console.log('🔀 Fallback redirect to:', fallbackUrl);
        window.location.href = fallbackUrl;
      } else {
        router.push('/');
      }
    }
  };

  const refreshUser = async () => {
    await update();
  };

  const hasRole = (role: string): boolean => {
    if (!authState.user?.role) return false;
    return authState.user.role.toLowerCase() === role.toLowerCase();
  };
  
  // Add a function to check multiple roles
  const hasAnyRole = (roles: string[]): boolean => {
    if (!authState.user?.role) return false;
    return roles.some(role => 
      role.toLowerCase() === authState.user?.role?.toLowerCase()
    );
  };

  // Show loading state during hydration
  if (!mounted) {
    return (
      <AuthContext.Provider
        value={{
          user: null,
          isAuthenticated: false,
          isLoading: true,
          login,
          logout,
          refreshUser,
          hasRole,
          hasAnyRole,
        }}
      >
        {children}
      </AuthContext.Provider>
    );
  }

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        login,
        logout,
        refreshUser,
        hasRole,
        hasAnyRole,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
