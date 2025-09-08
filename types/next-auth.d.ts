import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      role: string;
      department?: string;
      isVerified?: boolean;
    } & DefaultSession['user'];
  }

  interface User {
    role: string;
    department?: string;
    isVerified?: boolean;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    role: string;
    department?: string;
    isVerified?: boolean;
  }
}
