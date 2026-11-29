import type { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import GoogleProvider from 'next-auth/providers/google';
import { apiRequest, type AuthSessionPayload } from './backend-api';
import type { UserRole } from '../types/next-auth';

export function isGoogleOAuthConfigured(): boolean {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET || '';
  return (
    Boolean(clientId) &&
    Boolean(clientSecret) &&
    !clientId.startsWith('your-') &&
    !clientSecret.startsWith('your-')
  );
}

async function syncGoogleSession(params: {
  email: string;
  name: string;
  googleId: string;
  avatar?: string | null;
}): Promise<AuthSessionPayload> {
  const res = await apiRequest<AuthSessionPayload>('/auth/oauth/google', {
    method: 'POST',
    headers: {
      'x-internal-auth-secret': process.env.INTERNAL_AUTH_SECRET || '',
    },
    body: {
      email: params.email,
      name: params.name,
      googleId: params.googleId,
      avatar: params.avatar || '',
    },
  });

  return res.data;
}

async function refreshBackendAccessToken(refreshToken: string): Promise<AuthSessionPayload> {
  const res = await apiRequest<AuthSessionPayload>('/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
  });
  return res.data;
}

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt',
    maxAge: 7 * 24 * 60 * 60,
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || 'placeholder-google-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder-google-client-secret',
      authorization: {
        params: {
          prompt: 'select_account',
        },
      },
    }),
    CredentialsProvider({
      id: 'credentials',
      name: 'Email & Password',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Please enter both your email and password.');
        }

        const res = await apiRequest<AuthSessionPayload>('/auth/login', {
          method: 'POST',
          body: {
            email: credentials.email.trim().toLowerCase(),
            password: credentials.password,
          },
        });

        const { user, tokens } = res.data;
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone || '',
          role: user.role,
          permissions: user.permissions,
          provider: user.provider,
          avatar: user.avatar,
          practiceLevel: user.practiceLevel,
          timezone: user.timezone,
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
          accessTokenExpiresAt: tokens.accessTokenExpiresAt,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account, trigger, session }) {
      if (account && user) {
        if (account.provider === 'google') {
          try {
            const synced = await syncGoogleSession({
              email: user.email,
              name: user.name || 'Yoga Member',
              googleId: account.providerAccountId,
              avatar: user.image,
            });
            token.id = synced.user.id;
            token.name = synced.user.name;
            token.email = synced.user.email;
            token.phone = synced.user.phone || '';
            token.role = synced.user.role;
            token.permissions = synced.user.permissions;
            token.provider = 'google';
            token.avatar = synced.user.avatar || user.image || '';
            token.practiceLevel = synced.user.practiceLevel;
            token.timezone = synced.user.timezone;
            token.accessToken = synced.tokens.accessToken;
            token.refreshToken = synced.tokens.refreshToken;
            token.accessTokenExpiresAt = synced.tokens.accessTokenExpiresAt;
            token.error = undefined;
            return token;
          } catch (error) {
            token.error =
              error instanceof Error ? error.message : 'Google session sync failed';
            return token;
          }
        }

        token.id = user.id;
        token.name = user.name;
        token.email = user.email;
        token.phone = user.phone || '';
        token.role = user.role;
        token.permissions = user.permissions;
        token.provider = user.provider || 'credentials';
        token.avatar = user.avatar || '';
        token.practiceLevel = user.practiceLevel;
        token.timezone = user.timezone;
        token.accessToken = user.accessToken;
        token.refreshToken = user.refreshToken;
        token.accessTokenExpiresAt = user.accessTokenExpiresAt;
        token.error = undefined;
        return token;
      }

      if (trigger === 'update' && session?.user) {
        if (session.user.name) token.name = session.user.name;
        if (typeof session.user.phone === 'string') token.phone = session.user.phone;
        if (session.user.practiceLevel) token.practiceLevel = session.user.practiceLevel;
        if (session.user.timezone) token.timezone = session.user.timezone;
      }

      if (token.accessTokenExpiresAt && Date.now() < token.accessTokenExpiresAt - 60_000) {
        return token;
      }

      if (!token.refreshToken) {
        return token;
      }

      try {
        const refreshed = await refreshBackendAccessToken(token.refreshToken);
        token.phone = refreshed.user.phone || token.phone || '';
        token.role = refreshed.user.role;
        token.permissions = refreshed.user.permissions;
        token.accessToken = refreshed.tokens.accessToken;
        token.refreshToken = refreshed.tokens.refreshToken;
        token.accessTokenExpiresAt = refreshed.tokens.accessTokenExpiresAt;
        token.error = undefined;
      } catch {
        token.error = 'RefreshAccessTokenError';
      }

      return token;
    },
    async session({ session, token }) {
      session.user = {
        id: token.id,
        name: token.name,
        email: token.email,
        phone: token.phone || '',
        role: (token.role || 'student') as UserRole,
        permissions: token.permissions || [],
        provider: token.provider || 'credentials',
        avatar: token.avatar || '',
        image: token.avatar || null,
        practiceLevel: token.practiceLevel,
        timezone: token.timezone,
      };
      session.accessToken = token.accessToken;
      if (token.error) {
        session.error = token.error;
      }
      return session;
    },
  },
};

