'use client';

import { useEffect, useRef } from 'react';
import { signIn, useSession } from 'next-auth/react';
import { LoaderCircle, ShieldCheck } from 'lucide-react';

/** Lightweight popup route that runs Google OAuth without refreshing the parent enquiry page. */
export default function GoogleVerifyPopupPage() {
  const { data: session, status } = useSession();
  const startedRef = useRef(false);

  useEffect(() => {
    if (status === 'loading') return;

    const params = new URLSearchParams(window.location.search);
    const isDone = params.get('done') === '1';

    if (status === 'authenticated' && session?.user?.email) {
      const payload = {
        type: 'vedant-google-verified',
        email: session.user.email,
        name: session.user.name || '',
      };
      try {
        if (window.opener && !window.opener.closed) {
          window.opener.postMessage(payload, window.location.origin);
        }
      } catch {
        // Ignore cross-window opener errors
      }
      try {
        const channel = new BroadcastChannel('vedant-google-verify');
        channel.postMessage(payload);
        channel.close();
      } catch {
        // BroadcastChannel unsupported fallback
      }
      window.close();
      return;
    }

    if (!isDone && !startedRef.current) {
      startedRef.current = true;
      void signIn('google', { callbackUrl: '/google-verify?done=1' });
    }
  }, [session, status]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#f7f5ef] px-6 text-center text-[#1d2822]">
      <div className="w-full max-w-xs rounded-2xl border border-[#809b86]/25 bg-white p-6 shadow-lg">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#233b30] text-[#e2c89f]">
          {status === 'authenticated' ? (
            <ShieldCheck size={22} />
          ) : (
            <LoaderCircle size={22} className="animate-spin" />
          )}
        </div>
        <h1 className="mt-4 font-display text-lg font-bold text-[#1d2822]">
          {status === 'authenticated' ? 'Email Verified' : 'Connecting to Google...'}
        </h1>
        <p className="mt-1.5 text-xs leading-5 text-[#1d2822]/65">
          {status === 'authenticated'
            ? 'Returning you to your enquiry form. You can close this window if it stays open.'
            : 'Please complete Google sign-in to verify your email address.'}
        </p>
      </div>
    </div>
  );
}

