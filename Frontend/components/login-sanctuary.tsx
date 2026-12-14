'use client';

import { type CSSProperties, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { signIn, useSession } from 'next-auth/react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { apiRequest, type AuthSessionPayload } from '../lib/backend-api';
import {
  COUNTRY_OPTIONS,
  DialPhoneInput,
  type CountryOption,
} from './country-dial';
import { BrandWordmark } from './brand-wordmark';
import { FooterMandala } from './footer-enquiry-banner';
import { SanctuaryBubbles } from './sanctuary-bubbles';

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px] shrink-0" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

/** Open-canvas split sanctuary login & registration experience (Form Left, Sanctuary Visual Right). */
export function LoginSanctuary({ googleConfigured }: { googleConfigured: boolean }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status, data: existingSession } = useSession();
  const callbackUrl = searchParams.get('callbackUrl') || '/dashboard';
  const authErrorParam = searchParams.get('error');

  useEffect(() => {
    if (status === 'authenticated' && existingSession?.accessToken && !existingSession?.error) {
      router.replace(callbackUrl);
    }
  }, [callbackUrl, existingSession, router, status]);

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [dialCountry, setDialCountry] = useState<CountryOption>(COUNTRY_OPTIONS[0]);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [practiceLevel, setPracticeLevel] = useState<
    'Beginner' | 'Intermediate' | 'Deepening Practice' | 'Teacher Trainee'
  >('Beginner');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState<'idle' | 'credentials' | 'google' | 'demo-student' | 'demo-admin'>('idle');
  const [errorMessage, setErrorMessage] = useState(
    authErrorParam
      ? authErrorParam === 'OAuthAccountNotLinked'
        ? 'That email is linked with another sign-in method.'
        : 'Authentication did not complete. Please verify your credentials or try again.'
      : ''
  );

  const performCredentialsLogin = async (
    targetEmail: string,
    targetPassword: string,
    source: 'credentials' | 'demo-student' | 'demo-admin' = 'credentials'
  ) => {
    setErrorMessage('');
    setSubmitting(source);

    try {
      const result = await signIn('credentials', {
        email: targetEmail.trim().toLowerCase(),
        password: targetPassword,
        redirect: false,
      });

      if (!result || result.error) {
        setErrorMessage(result?.error || 'Invalid email or password.');
        setSubmitting('idle');
        return;
      }

      router.push(callbackUrl);
      router.refresh();
    } catch {
      setErrorMessage('Could not sign in right now. Please confirm the backend API is running.');
      setSubmitting('idle');
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage('');

    if (mode === 'login') {
      await performCredentialsLogin(email, password, 'credentials');
      return;
    }

    const digits = phone.replace(/\D/g, '');
    if (digits.length < 7) {
      setErrorMessage('Please enter a valid mobile number (at least 7 digits).');
      return;
    }

    const formattedPhone = `${dialCountry.dial} ${phone.trim()}`.trim();

    setSubmitting('credentials');
    try {
      await apiRequest<AuthSessionPayload>('/auth/register', {
        method: 'POST',
        body: {
          name: name.trim(),
          email: email.trim().toLowerCase(),
          phone: formattedPhone,
          password,
          practiceLevel,
        },
      });

      await performCredentialsLogin(email, password, 'credentials');
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Unable to create your account right now.'
      );
      setSubmitting('idle');
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    if (!googleConfigured) {
      setErrorMessage(
        'Google OAuth keys in Frontend/.env.local are still placeholders. Add real GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET to enable Google Login, or sign in with email / demo accounts below.'
      );
      return;
    }

    setSubmitting('google');
    await signIn('google', { callbackUrl });
  };

  const handleDemoLogin = async (role: 'student' | 'admin') => {
    const creds =
      role === 'admin'
        ? { email: 'admin@riteshyogaa.com', password: 'RiteshAdmin@2026', tag: 'demo-admin' as const }
        : { email: 'student@riteshyogaa.com', password: 'YogaStudent@2026', tag: 'demo-student' as const };

    setMode('login');
    setEmail(creds.email);
    setPassword(creds.password);
    await performCredentialsLogin(creds.email, creds.password, creds.tag);
  };

  const isBusy = submitting !== 'idle';

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-cream text-ink md:flex-row">
      <section className="relative flex flex-1 flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_12%_12%,rgba(128,155,134,0.18),transparent_42%),radial-gradient(circle_at_88%_88%,rgba(226,200,159,0.24),transparent_44%),linear-gradient(160deg,#f7f5ef_0%,#eef3ee_62%,#e3efe5_100%)] px-5 py-6 sm:px-8 sm:py-7 md:min-h-screen md:w-[50%] lg:px-12 xl:px-16">
        <SanctuaryBubbles surface="cream" />

        <div className="relative z-10 flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center">
            <BrandWordmark />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-sage/25 bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-forest shadow-2xs transition hover:border-forest/35 hover:bg-white"
          >
            <ArrowLeft size={13} />
            Back to site
          </Link>
        </div>

        <div
          style={{ '--hero-delay': '60ms' } as CSSProperties}
          className="hero-enter relative z-10 mx-auto my-auto w-full max-w-[480px] py-5 lg:max-w-[500px]"
        >
          <div className="rounded-[28px] border border-sage/18 bg-white/95 p-6 shadow-[0_24px_70px_rgba(24,43,34,0.1)] sm:p-8">
            <h1 className="font-display text-[28px] font-semibold leading-[1.1] tracking-[-0.04em] text-ink sm:text-[32px]">
              {mode === 'login' ? 'Welcome back' : 'Begin your practice'}
            </h1>
            <p className="mt-1.5 text-sm leading-6 text-ink/65 sm:text-[15px]">
              {mode === 'login'
                ? 'Sign in with Google or your studio credentials.'
                : 'Create your member profile and step into the dashboard.'}
            </p>

            <div className="mt-5 grid grid-cols-2 rounded-2xl border border-sage/15 bg-sage-pale/75 p-1">
            {(['login', 'register'] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => {
                    setMode(tab);
                    setErrorMessage('');
                  }}
                  className={`rounded-xl py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-all duration-200 ${active
                    ? 'bg-forest text-white shadow-[0_6px_18px_rgba(35,59,48,0.22)]'
                    : 'text-ink/65 hover:text-forest'
                    }`}
                >
                  {tab === 'login' ? 'Sign In' : 'Create Account'}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isBusy}
            className="mt-4 flex w-full items-center justify-center gap-3 rounded-2xl border border-sage/25 bg-white px-4 py-3 text-sm font-semibold text-ink shadow-[0_6px_18px_rgba(24,43,34,0.05)] transition duration-200 hover:-translate-y-0.5 hover:border-forest/35 hover:shadow-[0_12px_26px_rgba(24,43,34,0.1)] disabled:cursor-not-allowed disabled:opacity-65"
          >
            <GoogleMark />
            <span>
              {submitting === 'google' ? 'Connecting to Google...' : 'Continue with Google'}
            </span>
          </button>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-sage/25" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-ink/45">
              or continue with email
            </span>
            <span className="h-px flex-1 bg-sage/25" />
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="mb-4 rounded-2xl border border-coral/35 bg-white/90 px-4 py-3 text-xs leading-5 font-medium text-[#98492e] shadow-2xs"
            >
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                    Full Name
                  </span>
                  <div className="relative flex items-center">
                    <User size={16} className="pointer-events-none absolute left-3.5 text-sage" />
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                      placeholder="Your full name"
                      className="w-full rounded-xl border border-sage/25 bg-white py-3 pl-10 pr-4 text-sm text-ink shadow-[0_2px_10px_rgba(24,43,34,0.04)] outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                    />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                    Practice Level
                  </span>
                  <select
                    value={practiceLevel}
                    onChange={(event) =>
                      setPracticeLevel(
                        event.target.value as
                        | 'Beginner'
                        | 'Intermediate'
                        | 'Deepening Practice'
                        | 'Teacher Trainee'
                      )
                    }
                    className="w-full rounded-xl border border-sage/25 bg-white px-3.5 py-3 text-sm text-ink shadow-[0_2px_10px_rgba(24,43,34,0.04)] outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Deepening Practice">Deepening Practice</option>
                    <option value="Teacher Trainee">Teacher Trainee</option>
                  </select>
                </label>

                <div className="block">
                  <label
                    htmlFor="register-phone"
                    className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65"
                  >
                    Mobile Number <span className="text-coral">*</span>
                  </label>
                  <div className="rounded-xl border border-sage/25 bg-white px-3.5 py-2.5 shadow-[0_2px_10px_rgba(24,43,34,0.04)] transition focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/15">
                    <DialPhoneInput
                      id="register-phone"
                      value={phone}
                      dialCountry={dialCountry}
                      placeholder="Phone number"
                      onPhoneChange={setPhone}
                      onDialSelect={setDialCountry}
                    />
                  </div>
                </div>
              </>
            )}

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                Email Address
              </span>
              <div className="relative flex items-center">
                <Mail size={16} className="pointer-events-none absolute left-3.5 text-sage" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-sage/25 bg-white py-3 pl-10 pr-4 text-sm text-ink shadow-[0_2px_10px_rgba(24,43,34,0.04)] outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15 autofill:shadow-[inset_0_0_0_1000px_#ffffff]"
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                Password
              </span>
              <div className="relative flex items-center">
                <Lock size={16} className="pointer-events-none absolute left-3.5 text-sage" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={mode === 'register' ? 8 : 1}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter password'}
                  className="w-full rounded-xl border border-sage/25 bg-white py-3 pl-10 pr-11 text-sm text-ink shadow-[0_2px_10px_rgba(24,43,34,0.04)] outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15 autofill:shadow-[inset_0_0_0_1000px_#ffffff]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 text-ink/45 transition hover:text-forest"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <button
              type="submit"
              disabled={isBusy}
              className="group mt-1 flex w-full items-center justify-center gap-2 rounded-2xl bg-forest px-5 py-3.5 text-sm font-bold text-white shadow-[0_14px_28px_rgba(35,59,48,0.22)] transition duration-200 hover:-translate-y-0.5 hover:bg-[#1b2f26] disabled:cursor-not-allowed disabled:opacity-65"
            >
              <span>
                {submitting === 'credentials'
                  ? mode === 'login'
                    ? 'Entering sanctuary...'
                    : 'Creating profile...'
                  : mode === 'login'
                    ? 'Sign In to Dashboard'
                    : 'Create Account & Enter'}
              </span>
              <ArrowRight
                size={16}
                className="transition-transform duration-200 group-hover:translate-x-0.5"
              />
            </button>
          </form>

            {mode === 'login' && (
              <div className="mt-5 rounded-2xl border border-sage/18 bg-sage-pale/75 p-3.5">
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-forest">
                  <ShieldCheck size={13} className="text-sage" />
                  Quick Demo Role Access
                </p>
                <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDemoLogin('student')}
                    className="rounded-xl border border-sage/25 bg-white px-3 py-2 text-xs font-semibold text-forest transition hover:border-forest hover:bg-forest hover:text-white disabled:opacity-60"
                  >
                    {submitting === 'demo-student' ? 'Signing in...' : 'Demo Student'}
                  </button>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDemoLogin('admin')}
                    className="rounded-xl border border-sage/25 bg-white px-3 py-2 text-xs font-semibold text-forest transition hover:border-coral hover:bg-coral hover:text-white disabled:opacity-60"
                  >
                    {submitting === 'demo-admin' ? 'Signing in...' : 'Demo Admin'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <p className="relative z-10 text-center text-xs text-ink/50 md:text-left">
          © 2026 VEDANTYOGKULAM · Mindful Living
        </p>
      </section>

      <aside className="relative flex flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_15%_25%,rgba(142,211,159,0.2),transparent_45%),radial-gradient(circle_at_85%_85%,rgba(226,200,159,0.16),transparent_48%),linear-gradient(155deg,#12241b_0%,#1c3629_52%,#233b30_100%)] px-6 py-8 text-white sm:px-10 md:min-h-screen md:w-[50%] md:py-7 lg:px-12 xl:px-16 xl:py-9">
        <SanctuaryBubbles surface="emerald" />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-1/2 -translate-y-1/2 text-white/[0.055]"
        >
          <FooterMandala className="h-[460px] w-[460px]" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold text-white/75">
            <span className="h-2 w-2 rounded-full bg-[#8ed39f]" />
            Daily Live Practice
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
            <Sparkles size={12} />
            Rishikesh Sanctuary
          </span>
        </div>

        <div className="hero-enter relative z-10 flex flex-1 flex-col justify-evenly gap-6 py-4">
          <div>
            <h2 className="font-display text-4xl font-semibold leading-[1.04] tracking-[-0.045em] sm:text-[42px] lg:text-[48px] xl:text-[54px]">
              Return to stillness,
              <span className="mt-1.5 block text-sand">one breath at a time.</span>
            </h2>
            <p className="mt-3.5 max-w-xl text-[15px] leading-6 text-white/78 lg:text-base lg:leading-7">
              Access your personal session tracker, live Rishikesh class timings, booking status,
              and role-based studio sanctuary controls.
            </p>
          </div>

          <div className="flex flex-col gap-5 rounded-3xl border border-white/15 bg-white/[0.08] p-4 sm:flex-row sm:items-stretch lg:p-5">
            <img
              src="/images/hero-Ritesh.webp"
              alt="Acharya Tejendra meditating in Rishikesh"
              width={192}
              height={240}
              loading="eager"
              className="aspect-[4/5] w-full shrink-0 rounded-2xl object-cover object-center ring-1 ring-white/25 sm:h-52 sm:w-40 lg:h-60 lg:w-48"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between py-1">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sand">
                  Rishikesh Lineage · Daily Live
                </p>
                <p className="mt-2 font-display text-xl font-semibold tracking-[-0.025em] text-white lg:text-2xl">
                  Guided by Acharya Tejendra
                </p>
                <p className="mt-1.5 text-sm leading-6 text-white/75">
                  Traditional Hatha, Pranayama, and meditative alignment taught directly from the
                  banks of the Ganga.
                </p>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-3 border-t border-white/12 pt-3.5 text-xs text-white/80">
                <div>
                  <p className="font-display text-base font-bold text-white lg:text-lg">10,000+</p>
                  <p className="text-[11px] text-white/60">Students</p>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-white lg:text-lg">15+ yrs</p>
                  <p className="text-[11px] text-white/60">Experience</p>
                </div>
                <div>
                  <p className="font-display text-base font-bold text-sand lg:text-lg">★ 4.9/5</p>
                  <p className="text-[11px] text-white/60">Avg Rating</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-3.5 sm:grid-cols-3">
            {[
              {
                title: 'Google & Email',
                desc: 'Encrypted sign-in & auto token rotation',
              },
              {
                title: 'Role Dashboards',
                desc: 'Student, Instructor & Admin views',
              },
              {
                title: 'Live Sessions',
                desc: 'Rishikesh timings & breath tracker',
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/12 bg-white/[0.06] p-4"
              >
                <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
                  <CheckCircle2 size={15} className="shrink-0 text-[#8ed39f]" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-white/68">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/12 pt-4 text-xs text-white/60">
          <span>“Peace begins the moment you step onto the mat.”</span>
          <span>Rishikesh · Worldwide</span>
        </div>
      </aside>
    </div>
  );
}
