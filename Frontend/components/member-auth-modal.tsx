'use client';

import {
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { signIn, useSession } from 'next-auth/react';
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogIn,
  Mail,
  Phone,
  ShieldCheck,
  User,
  UserPlus,
  X,
} from 'lucide-react';
import { apiRequest } from '../lib/backend-api';
import { BrandWordmark } from './brand-wordmark';

type AuthMode = 'register' | 'login';

interface OpenAuthOptions {
  mode?: AuthMode;
  subtitle?: string;
  onAuthenticated?: () => void;
}

interface MemberAuthContextValue {
  openMemberAuth: (options?: OpenAuthOptions) => void;
  closeMemberAuth: () => void;
}

const MemberAuthContext = createContext<MemberAuthContextValue | null>(null);

export function useMemberAuthModal(): MemberAuthContextValue {
  const ctx = useContext(MemberAuthContext);
  if (!ctx) {
    throw new Error('useMemberAuthModal must be used inside MemberAuthModalProvider');
  }
  return ctx;
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.74-2.5 1.18-4.22 1.18-3.23 0-5.97-2.18-6.95-5.11H1.04v3.13C3.05 21.18 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.05 14.06c-.25-.74-.39-1.53-.39-2.36s.14-1.62.39-2.36V6.21H1.04C.38 7.53 0 9.02 0 11.7s.38 4.17 1.04 5.49l4.01-3.13Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.82 1.04 6.21l4.01 3.13C6.03 6.93 8.77 4.75 12 4.75Z"
      />
    </svg>
  );
}

/**
 * Global Member Sign-In / Create Account modal matching the mobile bottom-sheet
 * & lead-popup experience, supporting Google Sign-In and instant Email registration.
 */
export function MemberAuthModalProvider({ children }: { children: ReactNode }) {
  const { update: updateSession } = useSession();
  const [isMounted, setIsMounted] = useState(false);
  const [isEntered, setIsEntered] = useState(false);
  const [mode, setMode] = useState<AuthMode>('register');
  const [subtitle, setSubtitle] = useState(
    'Join Vedant Yogkulam to rate sessions, share reviews & save your practice.'
  );

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onAuthSuccessRef = useRef<(() => void) | null>(null);
  const sheetCardRef = useRef<HTMLDivElement>(null);
  const dragMetaRef = useRef<{ pointerId: number; startY: number; pulledPx: number } | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const closeMemberAuth = useCallback(() => {
    dragMetaRef.current = null;
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = '';
    }
    setIsDragging(false);
    setIsEntered(false);
    window.setTimeout(() => {
      setIsMounted(false);
    }, 340);
  }, []);

  const openMemberAuth = useCallback((options?: OpenAuthOptions) => {
    onAuthSuccessRef.current = options?.onAuthenticated || null;
    setMode(options?.mode || 'register');
    if (options?.subtitle) {
      setSubtitle(options.subtitle);
    }
    setError(null);
    setIsMounted(true);
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setIsEntered(true);
      });
    });
  }, []);

  useEffect(() => {
    if (!isMounted) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMemberAuth();
    };
    window.addEventListener('keydown', onEsc);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onEsc);
    };
  }, [closeMemberAuth, isMounted]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if ((e.target as Element | null)?.closest('button:not([data-drag-handle])')) return;
    dragMetaRef.current = { pointerId: e.pointerId, startY: e.clientY, pulledPx: 0 };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    const pull = Math.max(0, e.clientY - meta.startY);
    meta.pulledPx = pull;
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = `translate3d(0, ${Math.round(pull)}px, 0)`;
    }
  };

  const handlePointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    const meta = dragMetaRef.current;
    if (!meta || meta.pointerId !== e.pointerId) return;
    dragMetaRef.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
    if (sheetCardRef.current) {
      sheetCardRef.current.style.transform = '';
    }
    if (meta.pulledPx >= 85) {
      closeMemberAuth();
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      const providersRes = await fetch('/api/auth/providers');
      const providers = providersRes.ok ? await providersRes.json() : {};
      if (!providers?.google) {
        setError(
          'Google Sign-In is not configured on this server yet. Use instant Email registration below!'
        );
        setGoogleLoading(false);
        return;
      }

      const width = 480;
      const height = 620;
      const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
      const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
      const popup = window.open(
        '/google-verify',
        'vedantGoogleVerify',
        `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`
      );

      if (!popup) {
        await signIn('google', {
          callbackUrl: typeof window !== 'undefined' ? window.location.href : '/',
        });
        return;
      }

      let settled = false;
      let channel: BroadcastChannel | null = null;

      const cleanup = () => {
        window.removeEventListener('message', onMessage);
        window.clearInterval(closedPoll);
        if (channel) channel.close();
      };

      const completeGoogleAuth = () => {
        if (settled) return;
        settled = true;
        cleanup();
        void updateSession().finally(() => {
          setGoogleLoading(false);
          const callback = onAuthSuccessRef.current;
          onAuthSuccessRef.current = null;
          closeMemberAuth();
          if (callback) {
            window.setTimeout(callback, 180);
          }
        });
      };

      const onMessage = (event: MessageEvent) => {
        if (event.origin !== window.location.origin) return;
        if (event.data?.type === 'vedant-google-verified') {
          completeGoogleAuth();
        }
      };

      window.addEventListener('message', onMessage);
      try {
        channel = new BroadcastChannel('vedant-google-verify');
        channel.onmessage = (event) => {
          if (event.data?.type === 'vedant-google-verified') {
            completeGoogleAuth();
          }
        };
      } catch {
        // BroadcastChannel unsupported fallback
      }

      const closedPoll = window.setInterval(() => {
        if (popup.closed) {
          cleanup();
          setGoogleLoading(false);
        }
      }, 400);
    } catch {
      setError('Unable to start Google Sign-In. Please register with email below.');
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === 'register') {
      if (!name.trim() || !email.trim() || password.length < 8) {
        setError('Please enter your full name, email, and a password of at least 8 characters.');
        return;
      }
    } else if (!email.trim() || !password) {
      setError('Please enter your email address and password.');
      return;
    }

    setSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      if (mode === 'register') {
        await apiRequest('/auth/register', {
          method: 'POST',
          body: {
            name: name.trim(),
            email: cleanEmail,
            phone: phone.trim(),
            password,
            practiceLevel: 'Beginner',
          },
        });
      }

      const loginResult = await signIn('credentials', {
        email: cleanEmail,
        password,
        redirect: false,
      });

      if (loginResult?.error) {
        setError(loginResult.error);
        setSubmitting(false);
        return;
      }

      const callback = onAuthSuccessRef.current;
      onAuthSuccessRef.current = null;
      closeMemberAuth();
      if (callback) {
        window.setTimeout(callback, 180);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <MemberAuthContext.Provider value={{ openMemberAuth, closeMemberAuth }}>
      {children}

      {isMounted && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Member Sign In or Registration"
          onClick={closeMemberAuth}
          className={`fixed inset-0 z-[95] flex items-end justify-center p-0 transition-[opacity,backdrop-filter,background-color] duration-300 md:items-center md:p-5 ${
            isEntered
              ? 'bg-forest/55 opacity-100 backdrop-blur-[5px]'
              : 'pointer-events-none bg-forest/0 opacity-0'
          }`}
        >
          <div
            ref={sheetCardRef}
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-[460px] overflow-hidden rounded-t-2xl border border-sage/20 bg-white shadow-[0_32px_85px_rgba(14,28,20,0.34)] will-change-transform md:rounded-2xl ${
              isDragging ? 'transition-none' : 'transition-[transform,opacity] duration-300 ease-out'
            } ${isEntered ? 'translate-y-0 opacity-100' : 'translate-y-full opacity-0 md:translate-y-6'}`}
          >
            {/* Mobile Drag Handle Header */}
            <div
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              className="touch-none select-none px-5 pt-2.5 md:pt-4"
            >
              <button
                type="button"
                data-drag-handle="true"
                aria-label="Drag down to close"
                className="mx-auto mb-2 flex w-full cursor-grab items-center justify-center py-1 md:hidden"
              >
                <span className="h-1.5 w-10 rounded-full bg-sage/35" />
              </button>

              <div className="flex items-center justify-between gap-3">
                <BrandWordmark className="h-8 w-auto" />
                <button
                  type="button"
                  onClick={closeMemberAuth}
                  aria-label="Close authentication modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-sage/20 bg-sage-pale/50 text-ink/70 transition hover:bg-forest hover:text-white"
                >
                  <X size={15} />
                </button>
              </div>
              <p className="mt-1.5 text-xs text-ink/60">{subtitle}</p>
            </div>

            <div className="max-h-[78dvh] overflow-y-auto overscroll-contain px-5 pb-5 pt-3.5">
              {/* Create Account / Sign In Switcher */}
              <div className="grid grid-cols-2 rounded-xl border border-sage/20 bg-[#f6f4ec] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'register'
                      ? 'bg-white text-forest shadow-xs'
                      : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <UserPlus size={13} />
                  <span>Create Account</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError(null);
                  }}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-bold transition ${
                    mode === 'login'
                      ? 'bg-white text-forest shadow-xs'
                      : 'text-ink/60 hover:text-ink'
                  }`}
                >
                  <LogIn size={13} />
                  <span>Sign In</span>
                </button>
              </div>

              {/* Continue with Google */}
              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={googleLoading}
                className="mt-3.5 flex w-full items-center justify-center gap-2.5 rounded-xl border border-sage/25 bg-white py-2.5 text-xs font-bold text-ink shadow-2xs transition hover:border-forest/40 hover:bg-[#faf9f5] disabled:opacity-60"
              >
                {googleLoading ? <Loader2 size={16} className="animate-spin" /> : <GoogleIcon />}
                <span>
                  {mode === 'register'
                    ? 'Sign up with Google (Fast & Free)'
                    : 'Continue with Google'}
                </span>
              </button>

              <div className="my-3.5 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.18em] text-ink/40">
                <span className="h-px flex-1 bg-sage/20" />
                <span>Or With Email</span>
                <span className="h-px flex-1 bg-sage/20" />
              </div>

              {error && (
                <div className="mb-3 rounded-xl border border-coral/35 bg-coral/10 px-3.5 py-2.5 text-xs font-medium text-coral">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                {mode === 'register' && (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold text-ink/75">Full Name *</span>
                      <div className="relative flex items-center">
                        <User size={14} className="pointer-events-none absolute left-3 text-ink/40" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Rahul Sharma"
                          className="w-full rounded-xl border border-sage/25 bg-[#faf8f4] py-2.5 pl-9 pr-3 text-sm text-ink outline-none focus:border-forest focus:bg-white"
                        />
                      </div>
                    </label>

                    <label className="block space-y-1">
                      <span className="text-[11px] font-bold text-ink/75">
                        Mobile Number <span className="font-normal text-ink/45">(Optional)</span>
                      </span>
                      <div className="relative flex items-center">
                        <Phone size={14} className="pointer-events-none absolute left-3 text-ink/40" />
                        <input
                          type="tel"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+91 98..."
                          className="w-full rounded-xl border border-sage/25 bg-[#faf8f4] py-2.5 pl-9 pr-3 text-sm text-ink outline-none focus:border-forest focus:bg-white"
                        />
                      </div>
                    </label>
                  </div>
                )}

                <label className="block space-y-1">
                  <span className="text-[11px] font-bold text-ink/75">Email Address *</span>
                  <div className="relative flex items-center">
                    <Mail size={14} className="pointer-events-none absolute left-3 text-ink/40" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-sage/25 bg-[#faf8f4] py-2.5 pl-9 pr-3 text-sm text-ink outline-none focus:border-forest focus:bg-white"
                    />
                  </div>
                </label>

                <label className="block space-y-1">
                  <span className="text-[11px] font-bold text-ink/75">Password *</span>
                  <div className="relative flex items-center">
                    <Lock size={14} className="pointer-events-none absolute left-3 text-ink/40" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={mode === 'register' ? 8 : 1}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={
                        mode === 'register'
                          ? 'Create password (min 8 chars)'
                          : 'Enter your password'
                      }
                      className="w-full rounded-xl border border-sage/25 bg-[#faf8f4] py-2.5 pl-9 pr-10 text-sm text-ink outline-none focus:border-forest focus:bg-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 text-ink/45 hover:text-ink"
                    >
                      {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                    </button>
                  </div>
                </label>

                {mode === 'register' && (
                  <p className="text-[11px] leading-relaxed text-ink/50">
                    Your Vedant Yogkulam account activates immediately with instant access — no OTP
                    required.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest py-3 text-xs font-extrabold uppercase tracking-[0.14em] text-white shadow-[0_12px_26px_rgba(24,43,34,0.22)] transition hover:bg-[#162920] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 size={15} className="animate-spin" />
                      <span>Please wait...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {mode === 'register' ? 'Create Account & Sign In' : 'Sign In'}
                      </span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-4 flex items-center justify-between border-t border-sage/15 pt-3 text-[10.5px] text-ink/50">
                <span className="inline-flex items-center gap-1">
                  <ShieldCheck size={13} className="text-emerald-700" />
                  256-Bit SSL Encrypted
                </span>
                <span>© Vedant Yogkulam</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </MemberAuthContext.Provider>
  );
}

