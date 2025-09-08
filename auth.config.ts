import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { authenticateUser } from './lib/auth';

export const authConfig: NextAuthOptions = {
  pages: {
    signIn: '/', // Use homepage for sign in (has better UI)
    signOut: '/', // Redirect to homepage after logout (has better UI)
  },
  session: {
    strategy: 'jwt',
  },
  callbacks: {
    redirect({ url, baseUrl }) {
      console.log('🔀 NextAuth redirect:', { url, baseUrl });
      
      // The baseUrl parameter should contain the actual request host
      const safeBaseUrl = baseUrl || 'http://localhost:3000';
      console.log('🌐 Using baseUrl from NextAuth:', safeBaseUrl);
      
      // If URL is relative, combine with the base URL from request
      if (url && url.startsWith('/')) {
        const redirectUrl = `${safeBaseUrl}${url}`;
        console.log('🔀 Redirecting to relative URL with baseUrl:', redirectUrl);
        return redirectUrl;
      }
      
      // If URL is absolute and matches the base URL, use it
      if (url && url.startsWith(safeBaseUrl)) {
        console.log('🔀 Using absolute URL with matching baseUrl:', url);
        return url;
      }
      
      // If URL is absolute but doesn't match the base URL, rewrite it
      if (url && safeBaseUrl) {
        try {
          const urlObj = new URL(url);
          const safeBaseUrlObj = new URL(safeBaseUrl);
          
          // If the URLs have different hosts, use the request's baseUrl
          if (urlObj.origin !== safeBaseUrlObj.origin) {
            const correctedUrl = `${safeBaseUrlObj.origin}${urlObj.pathname}${urlObj.search}${urlObj.hash}`;
            console.log('🔀 Rewriting URL to match request baseUrl:', correctedUrl);
            return correctedUrl;
          }
        } catch (e) {
          console.log('🔀 Error parsing URLs, falling back to safe handling');
        }
      }
      
      // Default: redirect to homepage using the request's baseUrl
      const defaultUrl = `${safeBaseUrl}/`;
      console.log('🔀 Using default redirect with baseUrl:', defaultUrl);
      return defaultUrl;
    },
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.department = user.department;
        token.isVerified = user.isVerified;
      }
      return token;
    },
    session({ session, token }) {
      if (token) {
        session.user.id = token.sub!;
        session.user.role = token.role as string;
        session.user.department = token.department as string;
        session.user.isVerified = token.isVerified as boolean;
      }
      return session;
    },
    // Remove the authorized callback to prevent redirect loops
    // Route protection will be handled at the component level
  },
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' }
      },
      async authorize(credentials) {
        console.log('🔑 NextAuth authorize called with credentials for:', credentials?.email);
        
        if (!credentials?.email || !credentials?.password) {
          console.log('❌ Missing credentials in NextAuth authorize');
          return null;
        }

        console.log('🔍 Calling authenticateUser for:', credentials.email);
        const user = await authenticateUser(
          credentials.email as string,
          credentials.password as string
        );
        
        console.log('🗺️ authenticateUser result:', user ? 'User found' : 'User not found');

        if (user) {
          console.log('✅ NextAuth authorize successful for user:', user.email);
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            department: user.department,
            isVerified: user.isVerified,
          };
        }

        return null;
      },
    }),
  ],
};
