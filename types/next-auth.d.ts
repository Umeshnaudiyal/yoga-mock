import 'next-auth';
import 'next-auth/jwt';

export type UserRole = 'student' | 'instructor' | 'admin';

declare module 'next-auth' {
  interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: UserRole;
    permissions: string[];
    provider: 'credentials' | 'google';
    avatar?: string;
    practiceLevel?: string;
    timezone?: string;
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresAt: number;
  }

  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      phone?: string;
      role: UserRole;
      permissions: string[];
      provider: 'credentials' | 'google';
      avatar?: string;
      image?: string | null;
      practiceLevel?: string;
      timezone?: string;
    };
    accessToken: string;
    error?: string;
  }
}

declare module 'next-auth/jwt' {
  interface JWT {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: UserRole;
    permissions: string[];
    provider: 'credentials' | 'google';
    avatar?: string;
    practiceLevel?: string;
    timezone?: string;
    accessToken: string;
    refreshToken: string;
    accessTokenExpiresAt: number;
    error?: string;
  }
}

