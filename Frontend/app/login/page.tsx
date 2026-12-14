import { Suspense } from 'react';
import type { Metadata } from 'next';
import { LoginSanctuary } from '../../components/login-sanctuary';
import { isGoogleOAuthConfigured } from '../../lib/auth';

export const metadata: Metadata = {
  title: 'Member Login | VEDANTYOGKULAM Sanctuary',
  description:
    'Sign in to your VEDANTYOGKULAM dashboard with Google or studio credentials.',
};

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-cream" />}>
      <LoginSanctuary googleConfigured={isGoogleOAuthConfigured()} />
    </Suspense>
  );
}
