'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Compass,
  FilePlus2,
  FileText,
  Flower2,
  GraduationCap,
  Home,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Pause,
  Play,
  Plus,
  Search,
  Shield,
  Sparkles,
  UserCheck,
  Users,
  Wind,
  X,
} from 'lucide-react';
import {
  apiRequest,
  type BackendUser,
  type DashboardSummaryData,
  type StudioBooking,
} from '../lib/backend-api';
import type { UserRole } from '../types/next-auth';
import {
  COUNTRY_OPTIONS,
  DialPhoneInput,
  type CountryOption,
} from './country-dial';
import { BrandWordmark } from './brand-wordmark';
import { DashboardStatsChart } from './dashboard-charts';
import { FooterMandala } from './footer-enquiry-banner';
import { SanctuaryBubbles } from './sanctuary-bubbles';

type DashboardTab = 'overview' | 'sessions' | 'profile' | 'directory';

const ROLE_BADGE_STYLES: Record<UserRole, string> = {
  admin: 'border-coral/35 bg-coral/15 text-[#98492e]',
  instructor: 'border-amber-500/35 bg-amber-100/80 text-amber-900',
  student: 'border-sage/35 bg-sage/15 text-forest',
};

const BOOKING_STATUS_STYLES: Record<StudioBooking['status'], string> = {
  pending: 'border-amber-500/30 bg-amber-50 text-amber-800',
  confirmed: 'border-emerald-600/25 bg-emerald-50 text-emerald-800',
  completed: 'border-sage/30 bg-sage-pale text-forest',
  cancelled: 'border-rose-500/25 bg-rose-50 text-rose-700',
};

const BREATH_PHASES = ['Inhale calmly', 'Hold stillness', 'Exhale softly', 'Rest empty'] as const;

function BreathCompanionWidget() {
  const [running, setRunning] = useState(false);
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIndex((phase) => (phase + 1) % BREATH_PHASES.length);
        return 4;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  return (
    <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-sage/25 bg-[linear-gradient(155deg,#2a5140_0%,#376450_100%)] p-4 text-white shadow-[0_14px_34px_rgba(36,68,53,0.14)]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 text-white/[0.06]"
      >
        <FooterMandala animate={running} className="h-40 w-40" />
      </div>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
          <Wind size={13} />
          4-4-4-4 Sama Vritti
        </span>
        <button
          type="button"
          onClick={() => setRunning((value) => !value)}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-white hover:text-forest"
        >
          {running ? <Pause size={12} /> : <Play size={12} />}
          {running ? 'Pause' : 'Start Breath'}
        </button>
      </div>

      <div className="relative z-10 my-auto flex items-center gap-4 py-3">
        <div
          className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-sand/40 bg-white/10 transition-transform duration-1000 ${
            running && phaseIndex === 0
              ? 'scale-110'
              : running && phaseIndex === 2
                ? 'scale-95'
                : 'scale-100'
          }`}
        >
          <span className="font-display text-xl font-bold tabular-nums text-sand">
            {secondsLeft}s
          </span>
        </div>
        <div>
          <p className="text-[15px] font-semibold tracking-[-0.02em] text-white">
            {running ? BREATH_PHASES[phaseIndex] : 'Paused in awareness'}
          </p>
          <p className="mt-0.5 text-xs leading-5 text-white/72">
            Four slow mindful cycles to center breath &amp; posture.
          </p>
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between border-t border-white/12 pt-2.5 text-[11px] text-white/65">
        <span>Inhale 4s · Hold 4s</span>
        <span>Exhale 4s · Rest 4s</span>
      </div>
    </div>
  );
}

/** Main interactive role-aware Member & Admin Dashboard aligned with VEDANTYOGKULAM's visual identity. */
export function DashboardShell({
  initialSummary,
  initialMembers,
  backendOfflineError,
  sessionError,
}: {
  initialSummary: DashboardSummaryData | null;
  initialMembers: BackendUser[];
  backendOfflineError: string | null;
  sessionError: string | null;
}) {
  const { data: clientSession, update: updateClientSession } = useSession();

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const [summary, setSummary] = useState<DashboardSummaryData | null>(initialSummary);
  const [members, setMembers] = useState<BackendUser[]>(initialMembers);
  const [memberSearch, setMemberSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');

  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    sessionError
      ? { type: 'err', text: sessionError }
      : backendOfflineError
        ? { type: 'err', text: backendOfflineError }
        : null
  );

  const currentUser = summary?.user;
  const userName = currentUser?.name || clientSession?.user?.name || 'Yoga Practitioner';
  const userEmail = currentUser?.email || clientSession?.user?.email || '';
  const userRole = (currentUser?.role || clientSession?.user?.role || 'student') as UserRole;
  const userProvider = currentUser?.provider || clientSession?.user?.provider || 'credentials';
  const userAvatar = currentUser?.avatar || clientSession?.user?.avatar || '';
  const permissions = currentUser?.permissions || clientSession?.user?.permissions || [];
  const effectivePhone = currentUser?.phone || clientSession?.user?.phone || '';
  const accessToken = clientSession?.accessToken;

  const [profileName, setProfileName] = useState(userName);
  const [profilePhone, setProfilePhone] = useState(effectivePhone);
  const [onboardingDial, setOnboardingDial] = useState<CountryOption>(COUNTRY_OPTIONS[0]);
  const [onboardingPhone, setOnboardingPhone] = useState('');
  const [onboardingError, setOnboardingError] = useState('');
  const [savingOnboarding, setSavingOnboarding] = useState(false);
  const [profileLevel, setProfileLevel] = useState<BackendUser['practiceLevel']>(
    currentUser?.practiceLevel || 'Beginner'
  );
  const [profileTimezone, setProfileTimezone] = useState(
    currentUser?.timezone || 'Asia/Kolkata'
  );
  const [weeklyGoal, setWeeklyGoal] = useState(currentUser?.weeklyGoalMinutes || 180);
  const [savingProfile, setSavingProfile] = useState(false);

  const [bookingProgram, setBookingProgram] = useState('1-on-1 Free Trial');
  const [bookingTiming, setBookingTiming] = useState('Morning Batch · 6:30 AM IST');
  const [bookingNote, setBookingNote] = useState('');
  const [submittingBooking, setSubmittingBooking] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const firstName = userName.split(' ')[0] || userName;
  const isStaff = userRole === 'admin' || userRole === 'instructor';
  const isAdmin = userRole === 'admin';

  const navItems = useMemo(
    () => [
      { id: 'overview' as const, label: 'Overview', icon: LayoutDashboard },
      { id: 'sessions' as const, label: 'Sessions & Bookings', icon: CalendarDays },
      { id: 'profile' as const, label: 'Profile & Auth', icon: UserCheck },
      ...(isAdmin
        ? [{ id: 'directory' as const, label: 'Studio RBAC', icon: Shield }]
        : []),
    ],
    [isAdmin]
  );

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return members.filter((member) => {
      const roleMatch = roleFilter === 'all' || member.role === roleFilter;
      const textMatch =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.email.toLowerCase().includes(q);
      return roleMatch && textMatch;
    });
  }, [memberSearch, members, roleFilter]);

  const refreshDashboard = async () => {
    if (!accessToken) return;
    try {
      const res = await apiRequest<DashboardSummaryData>('/users/dashboard-summary', {
        accessToken,
      });
      setSummary(res.data);
      setProfileName(res.data.user.name);
      setProfilePhone(res.data.user.phone || '');
      setProfileLevel(res.data.user.practiceLevel);
      setProfileTimezone(res.data.user.timezone || 'Asia/Kolkata');
      setWeeklyGoal(res.data.user.weeklyGoalMinutes || 180);

      if (isAdmin) {
        const dirRes = await apiRequest<{ members: BackendUser[] }>('/users', {
          accessToken,
        });
        setMembers(dirRes.data.members);
      }
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Unable to refresh dashboard data.',
      });
    }
  };

  const handleReserveQuickBooking = async (
    customProgram?: string,
    customTiming?: string
  ) => {
    setNotice(null);
    setSubmittingBooking(true);
    try {
      const res = await apiRequest<{ booking: StudioBooking }>('/bookings', {
        method: 'POST',
        accessToken,
        body: {
          fullName: userName,
          email: userEmail,
          phone: profilePhone,
          programInterest: customProgram || bookingProgram,
          preferredLocation: 'Live Online (Worldwide)',
          preferredTiming: customTiming || bookingTiming,
          query: bookingNote.trim(),
        },
      });
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              practice: {
                ...prev.practice,
                userBookingsCount: prev.practice.userBookingsCount + 1,
              },
              recentBookings: [res.data.booking, ...prev.recentBookings].slice(0, 10),
            }
          : prev
      );
      setBookingNote('');
      setNotice({
        type: 'ok',
        text: `Reserved "${res.data.booking.programInterest}" — saved in MongoDB.`,
      });
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Failed to create session booking.',
      });
    } finally {
      setSubmittingBooking(false);
    }
  };

  const handleUpdateProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!accessToken) return;
    setNotice(null);
    setSavingProfile(true);
    try {
      const res = await apiRequest<{ user: BackendUser }>('/users/me', {
        method: 'PATCH',
        accessToken,
        body: {
          name: profileName.trim(),
          phone: profilePhone.trim(),
          practiceLevel: profileLevel,
          timezone: profileTimezone.trim(),
          weeklyGoalMinutes: Number(weeklyGoal) || 180,
        },
      });
      setSummary((prev) => (prev ? { ...prev, user: res.data.user } : prev));
      await updateClientSession({
        user: {
          name: res.data.user.name,
          phone: res.data.user.phone || '',
          practiceLevel: res.data.user.practiceLevel,
          timezone: res.data.user.timezone,
        },
      });
      setNotice({ type: 'ok', text: 'Profile and practice goals updated in MongoDB.' });
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Unable to save profile updates.',
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleBookingStatusChange = async (
    bookingId: string,
    status: StudioBooking['status']
  ) => {
    if (!accessToken) return;
    setUpdatingId(bookingId);
    try {
      const res = await apiRequest<{ booking: StudioBooking }>(
        `/bookings/${bookingId}/status`,
        {
          method: 'PATCH',
          accessToken,
          body: { status },
        }
      );
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              recentBookings: prev.recentBookings.map((item) =>
                item.id === bookingId ? res.data.booking : item
              ),
            }
          : prev
      );
      setNotice({ type: 'ok', text: `Booking status changed to ${status}.` });
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Failed to update status.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleMemberRoleUpdate = async (
    memberId: string,
    updates: { role?: UserRole; isActive?: boolean }
  ) => {
    if (!accessToken) return;
    setUpdatingId(memberId);
    try {
      const res = await apiRequest<{ member: BackendUser }>(`/users/${memberId}/role`, {
        method: 'PATCH',
        accessToken,
        body: updates,
      });
      setMembers((prev) =>
        prev.map((member) => (member.id === memberId ? res.data.member : member))
      );
      setNotice({
        type: 'ok',
        text: `Updated ${res.data.member.name} (${res.data.member.role}) authorization.`,
      });
    } catch (error) {
      setNotice({
        type: 'err',
        text: error instanceof Error ? error.message : 'Role update failed.',
      });
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSignOut = async () => {
    if (accessToken) {
      await apiRequest('/auth/logout', { method: 'POST', accessToken }).catch(() => null);
    }
    await signOut({ callbackUrl: '/login' });
  };

  const handleCompleteGooglePhone = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setOnboardingError('');

    const digits = onboardingPhone.replace(/\D/g, '');
    if (digits.length < 7) {
      setOnboardingError('Please enter a valid mobile number (at least 7 digits).');
      return;
    }

    if (!accessToken) {
      setOnboardingError('Your session is not ready yet. Please refresh or sign in again.');
      return;
    }

    const formattedPhone = `${onboardingDial.dial} ${onboardingPhone.trim()}`.trim();
    setSavingOnboarding(true);
    try {
      const res = await apiRequest<{ user: BackendUser }>('/users/me', {
        method: 'PATCH',
        accessToken,
        body: {
          phone: formattedPhone,
          practiceLevel: profileLevel,
        },
      });
      setSummary((prev) => (prev ? { ...prev, user: res.data.user } : prev));
      setProfilePhone(res.data.user.phone || formattedPhone);
      await updateClientSession({
        user: {
          phone: res.data.user.phone || formattedPhone,
          practiceLevel: res.data.user.practiceLevel,
        },
      });
      setNotice({
        type: 'ok',
        text: 'Welcome to VEDANTYOGKULAM! Your mobile number has been saved.',
      });
    } catch (error) {
      setOnboardingError(
        error instanceof Error ? error.message : 'Unable to save your mobile number right now.'
      );
    } finally {
      setSavingOnboarding(false);
    }
  };

  const needsGooglePhoneStep = userProvider === 'google' && !effectivePhone.trim();

  if (needsGooglePhoneStep) {
    return (
      <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-[radial-gradient(circle_at_15%_18%,rgba(128,155,134,0.2),transparent_42%),radial-gradient(circle_at_85%_85%,rgba(226,200,159,0.24),transparent_44%),linear-gradient(160deg,#f7f5ef_0%,#eef3ee_65%,#e2efe4_100%)] px-4 py-6 text-ink sm:px-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 text-forest/[0.045]"
        >
          <FooterMandala className="h-[460px] w-[460px]" />
        </div>

        <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between">
          <Link href="/" className="inline-flex items-center">
            <BrandWordmark size="sm" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 rounded-full border border-sage/25 bg-white px-4 py-2 text-xs font-semibold text-forest shadow-2xs transition hover:border-coral hover:text-coral"
          >
            <LogOut size={14} />
            Switch Account
          </button>
        </header>

        <main className="relative z-10 mx-auto my-auto w-full max-w-[480px] py-8">
          <div className="rounded-[28px] border border-sage/18 bg-white/95 p-6 shadow-[0_24px_70px_rgba(24,43,34,0.1)] sm:p-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-600/20 bg-emerald-50 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-800">
              <CheckCircle2 size={12} />
              Google Account Connected
            </span>

            <h1 className="mt-4 font-display text-2xl font-semibold tracking-[-0.035em] text-ink sm:text-3xl">
              One last step, {firstName}
            </h1>
            <p className="mt-2 text-sm leading-6 text-ink/65">
              Please add your mobile number for <strong className="text-ink">{userEmail}</strong> so
              our Rishikesh teachers can send live session links and trial updates.
            </p>

            {onboardingError && (
              <div
                role="alert"
                className="mt-4 rounded-xl border border-coral/35 bg-coral/10 px-4 py-3 text-xs font-medium text-[#98492e]"
              >
                {onboardingError}
              </div>
            )}

            <form onSubmit={handleCompleteGooglePhone} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="google-complete-phone"
                  className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/68"
                >
                  Mobile Number <span className="text-coral">*</span>
                </label>
                <div className="rounded-xl border border-sage/25 bg-white px-3.5 py-2.5 shadow-[0_2px_10px_rgba(24,43,34,0.04)] transition focus-within:border-forest focus-within:ring-2 focus-within:ring-forest/15">
                  <DialPhoneInput
                    id="google-complete-phone"
                    value={onboardingPhone}
                    dialCountry={onboardingDial}
                    placeholder="Phone number"
                    onPhoneChange={setOnboardingPhone}
                    onDialSelect={setOnboardingDial}
                  />
                </div>
              </div>

              <label className="block">
                <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/68">
                  Practice Level
                </span>
                <select
                  value={profileLevel}
                  onChange={(event) =>
                    setProfileLevel(event.target.value as BackendUser['practiceLevel'])
                  }
                  className="w-full rounded-xl border border-sage/25 bg-white px-3.5 py-3 text-sm text-ink shadow-[0_2px_10px_rgba(24,43,34,0.04)] outline-none transition focus:border-forest focus:ring-2 focus:ring-forest/15"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Deepening Practice">Deepening Practice</option>
                  <option value="Teacher Trainee">Teacher Trainee</option>
                </select>
              </label>

              <button
                type="submit"
                disabled={savingOnboarding}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-forest px-5 py-3.5 text-sm font-bold text-white shadow-[0_12px_26px_rgba(35,59,48,0.22)] transition hover:-translate-y-0.5 hover:bg-[#1b2f26] disabled:opacity-65"
              >
                {savingOnboarding ? 'Saving profile...' : 'Continue to Dashboard'}
              </button>
            </form>
          </div>
        </main>

        <p className="relative z-10 text-center text-xs text-ink/50">
          © 2026 VEDANTYOGKULAM · Rishikesh Sanctuary
        </p>
      </div>
    );
  }

  const weeklyProgressPct = Math.min(
    100,
    Math.round((((summary?.practice.completedSessions ?? 4) * 35) / Math.max(weeklyGoal, 60)) * 100)
  );

  const renderSidebarContent = (collapsed = false) => (
    <div className="relative z-10 flex h-full flex-col justify-between">
      <div>
        <div
          className={`flex items-center border-b border-white/10 py-3.5 transition-all duration-300 ${
            collapsed ? 'justify-center px-2.5' : 'justify-between gap-2 px-4'
          }`}
        >
          <Link
            href="/"
            className="group inline-flex items-center gap-2.5 overflow-hidden"
            title="VEDANTYOGKULAM Home"
          >
            {collapsed ? (
              <BrandWordmark markOnly />
            ) : (
              <BrandWordmark light size="xs" className="group-hover:scale-[1.02]" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setSidebarCollapsed((value) => !value)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-white/75 transition hover:border-white/30 hover:bg-white/15 hover:text-white lg:flex"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/80 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className={collapsed ? 'px-2.5 py-4' : 'px-3.5 py-4'}>
          <div
            className={`relative overflow-hidden rounded-2xl border border-white/12 bg-white/[0.06] transition-all duration-300 ${
              collapsed ? 'flex justify-center p-2' : 'p-3'
            }`}
          >
            <div className={`flex items-center ${collapsed ? 'justify-center' : 'gap-2.5'}`}>
              {userAvatar ? (
                <img
                  src={userAvatar}
                  alt={userName}
                  className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-sand/45"
                />
              ) : (
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-sand/20 font-display text-xs font-bold uppercase text-sand ring-1 ring-sand/35">
                  {userName
                    .split(' ')
                    .map((word) => word[0])
                    .join('')
                    .slice(0, 2)}
                </span>
              )}
              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-white">{userName}</p>
                  <p className="truncate text-[11px] text-white/60">{userEmail}</p>
                </div>
              )}
            </div>

            {!collapsed && (
              <>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-sand">
                    {userRole}
                  </span>
                  <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[9.5px] font-medium text-white/75">
                    {userProvider === 'google' ? 'Google OAuth' : 'Email Auth'}
                  </span>
                </div>

                <div className="mt-3 border-t border-white/10 pt-2.5">
                  <div className="flex items-center justify-between text-[10px] text-white/65">
                    <span>Weekly Rhythm</span>
                    <span className="font-semibold text-sand">{weeklyProgressPct}%</span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      style={{ width: `${weeklyProgressPct}%` }}
                      className="h-full rounded-full bg-gradient-to-r from-[#8ed39f] to-sand transition-[width] duration-700 ease-out"
                    />
                  </div>
                </div>
              </>
            )}
          </div>

          {!collapsed && (
            <p className="mt-4 px-2 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/40">
              Sanctuary Navigation
            </p>
          )}

          <nav className="mt-2 space-y-1">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  title={collapsed ? label : undefined}
                  onClick={() => {
                    setActiveTab(id);
                    setSidebarOpen(false);
                  }}
                  className={`group relative flex w-full items-center rounded-xl text-left text-[13px] font-medium transition-all duration-200 ${
                    collapsed ? 'justify-center p-2.5' : 'justify-between gap-2.5 px-3 py-2.5'
                  } ${
                    active
                      ? 'bg-gradient-to-r from-white to-[#eef5ef] font-semibold text-forest shadow-[0_8px_20px_rgba(0,0,0,0.22)]'
                      : 'text-white/75 hover:translate-x-0.5 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {active && !collapsed && (
                    <span
                      aria-hidden="true"
                      className="absolute left-1 top-1/2 h-5 w-1 -translate-y-1/2 rounded-full bg-coral"
                    />
                  )}
                  <span className={`flex min-w-0 items-center ${collapsed ? '' : 'gap-2.5 pl-1'}`}>
                    <Icon
                      size={16}
                      className={`shrink-0 transition-transform duration-200 group-hover:scale-110 ${
                        active ? 'text-forest' : 'text-sand/85'
                      }`}
                    />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </span>
                  {!collapsed && (
                    <ChevronRight
                      size={13}
                      className={`shrink-0 transition-all duration-200 ${
                        active
                          ? 'translate-x-0 text-forest/60 opacity-100'
                          : '-translate-x-1 opacity-0 group-hover:translate-x-0 group-hover:opacity-70'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {isStaff && (
            <div className="mt-4 border-t border-white/10 pt-3">
              {!collapsed && (
                <p className="mb-1.5 px-2 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/40">
                  Editorial &amp; Media CMS
                </p>
              )}
              <div className="space-y-1">
                {[
                  { href: '/dashboard/blogs', label: 'Yoga Blogs', icon: FileText },
                  { href: '/dashboard/blog/create', label: 'Write New Blog', icon: FilePlus2 },
                  { href: '/dashboard/courses', label: 'Online Courses', icon: GraduationCap },
                  { href: '/dashboard/banners', label: 'Promo Banners', icon: Sparkles },
                  { href: '/dashboard/media', label: 'Media Gallery', icon: Images },
                ].map(({ href, label, icon: CmsIcon }) => (
                  <Link
                    key={href}
                    href={href}
                    title={collapsed ? label : undefined}
                    onClick={() => setSidebarOpen(false)}
                    className={`group flex items-center rounded-xl text-[13px] font-medium text-white/78 transition-all duration-200 hover:translate-x-0.5 hover:bg-white/[0.08] hover:text-white ${
                      collapsed ? 'justify-center p-2.5' : 'justify-between gap-2.5 px-3 py-2.5'
                    }`}
                  >
                    <span className={`flex min-w-0 items-center ${collapsed ? '' : 'gap-2.5 pl-1'}`}>
                      <CmsIcon size={16} className="shrink-0 text-sand/85 group-hover:text-sand" />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </span>
                    {!collapsed && <ArrowUpRight size={13} className="shrink-0 text-white/45" />}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className={`space-y-1.5 border-t border-white/10 py-3.5 ${collapsed ? 'px-2.5' : 'px-3.5'}`}>
        <Link
          href="/"
          title={collapsed ? 'Visit Public Site' : undefined}
          className={`flex w-full items-center rounded-xl border border-white/12 bg-white/[0.05] text-xs font-semibold text-white/85 transition duration-200 hover:border-white/25 hover:bg-white/10 ${
            collapsed ? 'justify-center p-2.5' : 'justify-between px-3 py-2.5'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Home size={15} className="text-sand" />
            {!collapsed && <span>Visit Public Site</span>}
          </span>
          {!collapsed && <ArrowUpRight size={13} />}
        </Link>
        <button
          type="button"
          title={collapsed ? 'Sign Out' : undefined}
          onClick={handleSignOut}
          className={`flex w-full items-center rounded-xl border border-rose-400/25 bg-rose-500/10 text-xs font-semibold text-rose-200 transition duration-200 hover:bg-rose-500/25 ${
            collapsed ? 'justify-center p-2.5' : 'gap-2 px-3 py-2.5'
          }`}
        >
          <LogOut size={15} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream text-ink">
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden overflow-hidden bg-[linear-gradient(170deg,#254838_0%,#2f5845_55%,#396752_100%)] text-white shadow-[12px_0_34px_rgba(28,54,42,0.14)] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:block ${
          sidebarCollapsed ? 'w-[76px]' : 'w-60'
        }`}
      >
        <SanctuaryBubbles surface="sidebar" />
        <div
          aria-hidden="true"
          className="animate-orb-breathe pointer-events-none absolute -left-16 top-16 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(142,211,159,0.22),transparent_68%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 text-white/[0.055]"
        >
          <FooterMandala animate={true} className="h-64 w-64" />
        </div>
        <div className="h-full overflow-y-auto">{renderSidebarContent(sidebarCollapsed)}</div>
      </aside>

      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-forest/45 backdrop-blur-xs lg:hidden"
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 overflow-hidden bg-[linear-gradient(170deg,#254838_0%,#2f5845_55%,#396752_100%)] text-white shadow-2xl transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <SanctuaryBubbles surface="sidebar" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 -left-16 text-white/[0.055]"
        >
          <FooterMandala animate={true} className="h-60 w-60" />
        </div>
        <div className="h-full overflow-y-auto">{renderSidebarContent(false)}</div>
      </aside>

      <div
        className={`flex min-h-screen min-w-0 flex-col transition-[padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          sidebarCollapsed ? 'lg:pl-[76px]' : 'lg:pl-60'
        }`}
      >
        <header
          className={`fixed inset-x-0 top-0 z-30 border-b border-sage/15 bg-cream/95 backdrop-blur-md transition-[left] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            sidebarCollapsed ? 'lg:left-[76px]' : 'lg:left-60'
          }`}
        >
          <div className="flex items-center justify-between gap-3 px-2.5 py-2 sm:px-4 sm:py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                aria-label="Open menu"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-sage/25 bg-white text-forest shadow-2xs lg:hidden"
              >
                <Menu size={17} />
              </button>
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
                  VEDANTYOGKULAM Sanctuary
                </p>
                <h1 className="truncate font-display text-base font-semibold tracking-[-0.02em] text-ink sm:text-lg">
                  {navItems.find((item) => item.id === activeTab)?.label}
                </h1>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={refreshDashboard}
                className="hidden rounded-full border border-sage/25 bg-white px-3 py-1.5 text-xs font-semibold text-forest transition hover:border-forest sm:inline-flex"
              >
                Sync
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('sessions')}
                className="inline-flex items-center gap-1.5 rounded-full bg-forest px-3.5 py-1.5 text-xs font-bold text-white shadow-[0_6px_16px_rgba(35,59,48,0.18)] transition hover:bg-[#1a2c24]"
              >
                <Plus size={13} />
                <span>Book</span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-sage/10 bg-white/75 px-2.5 py-1.5 lg:hidden">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-forest text-white shadow-2xs'
                      : 'border border-sage/20 bg-white text-ink/70 hover:text-forest'
                  }`}
                >
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </header>

        <main className="w-full flex-1 space-y-3 px-2.5 pb-4 pt-[106px] sm:px-4 sm:pb-5 sm:pt-[112px] lg:pt-[70px]">
          {notice && (
            <div
              className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                notice.type === 'ok'
                  ? 'border-emerald-600/25 bg-emerald-50 text-emerald-900'
                  : 'border-coral/35 bg-coral/10 text-[#98492e]'
              }`}
            >
              {notice.type === 'ok' ? (
                <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-emerald-700" />
              ) : (
                <AlertTriangle size={15} className="mt-0.5 shrink-0 text-coral" />
              )}
              <span className="flex-1 leading-5">{notice.text}</span>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Dismiss notice"
                className="text-current opacity-60 hover:opacity-100"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {activeTab === 'overview' && (
            <>
              <section className="relative overflow-hidden rounded-2xl border border-sage/25 bg-[linear-gradient(125deg,#274b3b_0%,#335e4a_64%,#3e6f58_100%)] px-4 py-4 text-white shadow-[0_14px_34px_rgba(36,68,53,0.14)] sm:px-5 sm:py-4">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-12 text-sand/[0.08]"
                >
                  <FooterMandala className="h-52 w-52" />
                </div>
                <div className="relative z-10 flex flex-col justify-between gap-3.5 md:flex-row md:items-center">
                  <div className="min-w-0">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sand">
                      <Flower2 size={11} />
                      {profileLevel} · {userRole}
                    </span>
                    <h2 className="mt-2 font-display text-2xl font-semibold tracking-[-0.035em] sm:text-[26px]">
                      Namaste, <span className="text-sand">{firstName}.</span>
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-white/75 sm:text-[13px]">
                      Track your practice rhythm, reserve Rishikesh live batches, and manage your
                      sanctuary profile.
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('sessions')}
                      className="rounded-full bg-sand px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-forest shadow-sm transition hover:bg-white"
                    >
                      My Bookings
                    </button>
                    <Link
                      href="/courses"
                      className="inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[0.1em] text-white transition hover:bg-white/20"
                    >
                      Courses
                      <ArrowUpRight size={13} />
                    </Link>
                  </div>
                </div>
              </section>

              <section className="grid grid-cols-2 gap-2.5 sm:gap-3 xl:grid-cols-4">
                {[
                  {
                    label: 'Completed',
                    value: `${summary?.practice.completedSessions ?? 4}`,
                    sub: 'Guided sessions',
                    trend: '+12% wk',
                    icon: Sparkles,
                  },
                  {
                    label: 'Weekly Goal',
                    value: `${summary?.practice.weeklyGoalMinutes ?? weeklyGoal}m`,
                    sub: 'Mindful target',
                    trend: 'On pace',
                    icon: Activity,
                  },
                  {
                    label: 'Streak',
                    value: `${summary?.practice.streakDays ?? 6}d`,
                    sub: 'Daily rhythm',
                    trend: 'Active',
                    icon: Clock3,
                  },
                  isStaff && summary?.studioMetrics
                    ? {
                        label: 'Members',
                        value: `${summary.studioMetrics.totalMembers}`,
                        sub: `${summary.studioMetrics.pendingBookings} pending`,
                        trend: `${summary.studioMetrics.activeMembers} active`,
                        icon: Users,
                      }
                    : {
                        label: 'Bookings',
                        value: `${summary?.practice.userBookingsCount ?? 0}`,
                        sub: 'Trials & cohorts',
                        trend: 'Live',
                        icon: CalendarDays,
                      },
                ].map(({ label, value, sub, trend, icon: Icon }) => (
                  <div
                    key={label}
                    className="rounded-2xl border border-sage/15 bg-white p-3.5 shadow-[0_6px_18px_rgba(35,59,48,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-sage/35"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-[10px] font-bold uppercase tracking-[0.14em] text-ink/55 sm:text-[11px]">
                        {label}
                      </span>
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage-pale text-forest sm:h-8 sm:w-8">
                        <Icon size={15} />
                      </span>
                    </div>
                    <div className="mt-2 flex items-baseline justify-between gap-2">
                      <p className="font-display text-2xl font-extrabold tabular-nums tracking-[-0.03em] text-forest sm:text-[28px]">
                        {value}
                      </p>
                      <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        {trend}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11px] text-ink/55">{sub}</p>
                  </div>
                ))}
              </section>

              <section className="grid gap-3.5 lg:grid-cols-12">
                <div className="min-w-0 lg:col-span-8">
                  <DashboardStatsChart
                    completedSessions={summary?.practice.completedSessions ?? 4}
                    weeklyGoalMinutes={summary?.practice.weeklyGoalMinutes ?? weeklyGoal}
                    bookingsCount={summary?.practice.userBookingsCount ?? 0}
                    totalMembers={summary?.studioMetrics?.totalMembers ?? 3}
                    role={userRole}
                  />
                </div>
                <div className="min-w-0 lg:col-span-4">
                  <BreathCompanionWidget />
                </div>
              </section>

              <section className="grid gap-3.5 lg:grid-cols-12">
                <div className="rounded-2xl border border-sage/15 bg-white p-3.5 shadow-[0_8px_24px_rgba(35,59,48,0.04)] sm:p-4 lg:col-span-7">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sage">
                        Today in Rishikesh
                      </p>
                      <h3 className="mt-0.5 font-display text-base font-semibold tracking-[-0.02em] sm:text-lg">
                        Live Class Schedule
                      </h3>
                    </div>
                    <Compass size={18} className="text-sage" />
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {(summary?.upcomingClasses || []).map((session) => (
                      <div
                        key={session.id}
                        className="flex flex-col justify-between gap-2.5 rounded-xl border border-sage/15 bg-sage-pale/45 p-3 transition hover:border-sage/35 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] text-forest shadow-2xs">
                              {session.level}
                            </span>
                            <span className="text-[11px] font-medium text-ink/55">
                              {session.time}
                            </span>
                          </div>
                          <h4 className="mt-1 truncate text-[13px] font-bold text-ink sm:text-sm">
                            {session.title}
                          </h4>
                          <p className="text-[11px] text-ink/60">
                            {session.instructor} · {session.focus}
                          </p>
                        </div>

                        <button
                          type="button"
                          disabled={submittingBooking}
                          onClick={() => handleReserveQuickBooking(session.title, session.time)}
                          className="shrink-0 self-start rounded-full border border-forest/20 bg-white px-3.5 py-1.5 text-[11px] font-bold text-forest transition hover:bg-forest hover:text-white disabled:opacity-60 sm:self-center"
                        >
                          Reserve Spot
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-sage/15 bg-white p-3.5 shadow-[0_8px_24px_rgba(35,59,48,0.04)] sm:p-4 lg:col-span-5">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold">Authorization Summary</h3>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] ${
                        ROLE_BADGE_STYLES[userRole]
                      }`}
                    >
                      {userRole}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-ink/60">
                    Signed in via <strong className="text-ink">{userProvider}</strong>
                    {effectivePhone ? ` · ${effectivePhone}` : ''}. Active RBAC permissions:
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {permissions.map((perm) => (
                      <span
                        key={perm}
                        className="rounded-lg border border-sage/20 bg-sage-pale px-2 py-1 font-mono text-[10px] text-forest"
                      >
                        {perm}
                      </span>
                    ))}
                  </div>
                </div>
              </section>
            </>
          )}

          {activeTab === 'sessions' && (
            <section className="grid gap-3.5 lg:grid-cols-12">
              <div className="rounded-2xl border border-sage/15 bg-white p-4 shadow-[0_8px_24px_rgba(35,59,48,0.04)] sm:p-5 lg:col-span-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
                  New Sanctuary Enquiry
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold">Book a Session or Cohort</h3>
                <p className="mt-1.5 text-xs leading-5 text-ink/60">
                  Saved straight to MongoDB and tracked inside your dashboard.
                </p>

                <form
                  onSubmit={(event) => {
                    event.preventDefault();
                    handleReserveQuickBooking();
                  }}
                  className="mt-5 space-y-4"
                >
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      Program Interest
                    </span>
                    <select
                      value={bookingProgram}
                      onChange={(event) => setBookingProgram(event.target.value)}
                      className="w-full rounded-xl border border-sage/25 bg-cream/60 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                    >
                      <option>1-on-1 Free Trial</option>
                      <option>Beginner Yoga Journey</option>
                      <option>Morning Energy &amp; Flexibility</option>
                      <option>200 Hour Teacher Training</option>
                      <option>VedantYogkulam Retreats</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      Preferred Batch Timing
                    </span>
                    <select
                      value={bookingTiming}
                      onChange={(event) => setBookingTiming(event.target.value)}
                      className="w-full rounded-xl border border-sage/25 bg-cream/60 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                    >
                      <option>Morning Batch · 6:30 AM IST</option>
                      <option>Midday Flow · 11:00 AM IST</option>
                      <option>Evening Pranayama · 6:30 PM IST</option>
                      <option>Weekend Consultation</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      Intentions or Questions
                    </span>
                    <textarea
                      rows={3}
                      value={bookingNote}
                      onChange={(event) => setBookingNote(event.target.value)}
                      placeholder="Share your goals, flexibility concerns, or preferred start date..."
                      className="w-full rounded-xl border border-sage/25 bg-cream/60 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                    />
                  </label>

                  <button
                    type="submit"
                    disabled={submittingBooking}
                    className="w-full rounded-2xl bg-forest py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#1a2c24] disabled:opacity-60"
                  >
                    {submittingBooking ? 'Saving enquiry...' : 'Submit Booking Request'}
                  </button>
                </form>
              </div>

              <div className="rounded-2xl border border-sage/15 bg-white p-4 shadow-[0_8px_24px_rgba(35,59,48,0.04)] sm:p-5 lg:col-span-7">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
                      {isStaff ? 'All Studio Bookings' : 'Your Bookings'}
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold">
                      Recent Session Requests
                    </h3>
                  </div>
                  <span className="rounded-full bg-sage-pale px-3 py-1 text-xs font-bold text-forest">
                    {summary?.recentBookings.length ?? 0} shown
                  </span>
                </div>

                <div className="mt-5 space-y-3">
                  {(summary?.recentBookings || []).length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-sage/30 p-8 text-center text-sm text-ink/55">
                      No session requests yet. Reserve your free session on the left.
                    </div>
                  ) : (
                    (summary?.recentBookings || []).map((booking) => (
                      <div
                        key={booking.id}
                        className="flex flex-col justify-between gap-3 rounded-2xl border border-sage/15 bg-cream/45 p-4 sm:flex-row sm:items-center"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <h4 className="text-sm font-bold text-ink">
                              {booking.programInterest}
                            </h4>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em] ${
                                BOOKING_STATUS_STYLES[booking.status]
                              }`}
                            >
                              {booking.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-ink/65">
                            {booking.fullName} ({booking.email}) · {booking.preferredTiming}
                          </p>
                          {booking.query && (
                            <p className="mt-1.5 text-xs italic text-ink/55">“{booking.query}”</p>
                          )}
                        </div>

                        {isStaff && (
                          <select
                            disabled={updatingId === booking.id}
                            value={booking.status}
                            onChange={(event) =>
                              handleBookingStatusChange(
                                booking.id,
                                event.target.value as StudioBooking['status']
                              )
                            }
                            aria-label="Booking status"
                            className="shrink-0 rounded-xl border border-sage/25 bg-white px-3 py-2 text-xs font-semibold text-forest outline-none focus:border-forest"
                          >
                            <option value="pending">Pending</option>
                            <option value="confirmed">Confirmed</option>
                            <option value="completed">Completed</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </section>
          )}

          {activeTab === 'profile' && (
            <section className="grid gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleUpdateProfile}
                className="space-y-4 rounded-2xl border border-sage/15 bg-white p-6 shadow-[0_12px_34px_rgba(35,59,48,0.05)] lg:col-span-7"
              >
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
                  Personal Preferences
                </p>
                <h3 className="font-display text-xl font-semibold">Edit Practitioner Profile</h3>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      Full Name
                    </span>
                    <input
                      type="text"
                      required
                      value={profileName}
                      onChange={(event) => setProfileName(event.target.value)}
                      className="w-full rounded-xl border border-sage/25 bg-cream/55 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      Phone Number
                    </span>
                    <input
                      type="text"
                      value={profilePhone}
                      onChange={(event) => setProfilePhone(event.target.value)}
                      placeholder="+91 98..."
                      className="w-full rounded-xl border border-sage/25 bg-cream/55 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                    />
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      Practice Level
                    </span>
                    <select
                      value={profileLevel}
                      onChange={(event) =>
                        setProfileLevel(event.target.value as BackendUser['practiceLevel'])
                      }
                      className="w-full rounded-xl border border-sage/25 bg-cream/55 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Deepening Practice">Deepening Practice</option>
                      <option value="Teacher Trainee">Teacher Trainee</option>
                    </select>
                  </label>

                  <label className="block">
                    <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                      Weekly Goal (Minutes)
                    </span>
                    <input
                      type="number"
                      min={30}
                      max={1200}
                      value={weeklyGoal}
                      onChange={(event) => setWeeklyGoal(Number(event.target.value))}
                      className="w-full rounded-xl border border-sage/25 bg-cream/55 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                    />
                  </label>
                </div>

                <label className="block">
                  <span className="mb-1.5 block text-[11px] font-bold uppercase tracking-[0.14em] text-ink/65">
                    Time Zone
                  </span>
                  <input
                    type="text"
                    value={profileTimezone}
                    onChange={(event) => setProfileTimezone(event.target.value)}
                    className="w-full rounded-xl border border-sage/25 bg-cream/55 px-3.5 py-2.5 text-sm outline-none focus:border-forest"
                  />
                </label>

                <button
                  type="submit"
                  disabled={savingProfile}
                  className="rounded-full bg-forest px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white transition hover:bg-[#1a2c24] disabled:opacity-60"
                >
                  {savingProfile ? 'Saving...' : 'Save Preferences'}
                </button>
              </form>

              <div className="rounded-2xl border border-sage/15 bg-white p-4 shadow-[0_8px_24px_rgba(35,59,48,0.04)] sm:p-5 lg:col-span-5">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
                  NextAuth + MongoDB Claims
                </p>
                <h3 className="mt-1 font-display text-xl font-semibold">Identity &amp; Role</h3>

                <dl className="mt-5 space-y-3 text-sm">
                  <div className="flex items-center justify-between border-b border-sage/12 pb-2.5">
                    <dt className="text-ink/55">Auth Provider</dt>
                    <dd className="font-semibold capitalize text-forest">{userProvider}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-sage/12 pb-2.5">
                    <dt className="text-ink/55">Verified Email</dt>
                    <dd className="font-semibold text-ink">{userEmail}</dd>
                  </div>
                  <div className="flex items-center justify-between border-b border-sage/12 pb-2.5">
                    <dt className="text-ink/55">Assigned Role</dt>
                    <dd>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em] ${
                          ROLE_BADGE_STYLES[userRole]
                        }`}
                      >
                        {userRole}
                      </span>
                    </dd>
                  </div>
                </dl>

                <p className="mt-5 text-xs leading-5 text-ink/60">
                  Access tokens are rotated automatically by NextAuth with your Express backend
                  refresh tokens.
                </p>
              </div>
            </section>
          )}

          {activeTab === 'directory' && isAdmin && (
            <section className="rounded-2xl border border-sage/15 bg-white p-4 shadow-[0_8px_24px_rgba(35,59,48,0.04)] sm:p-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
                    Admin Role-Based Authorization
                  </p>
                  <h3 className="mt-1 font-display text-xl font-semibold">
                    Studio Member Directory
                  </h3>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative flex items-center">
                    <Search size={15} className="pointer-events-none absolute left-3 text-sage" />
                    <input
                      type="search"
                      value={memberSearch}
                      onChange={(event) => setMemberSearch(event.target.value)}
                      placeholder="Search name or email..."
                      className="rounded-xl border border-sage/25 bg-cream/55 py-2 pl-9 pr-3.5 text-xs outline-none focus:border-forest"
                    />
                  </div>
                  <select
                    value={roleFilter}
                    onChange={(event) => setRoleFilter(event.target.value as 'all' | UserRole)}
                    className="rounded-xl border border-sage/25 bg-cream/55 px-3 py-2 text-xs font-semibold outline-none focus:border-forest"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="instructor">Instructors</option>
                    <option value="admin">Admins</option>
                  </select>
                </div>
              </div>

              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-sage/15 text-[10px] font-bold uppercase tracking-[0.16em] text-ink/55">
                      <th className="py-3 pr-4">Member</th>
                      <th className="px-4 py-3">Provider</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Account State</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sage/10">
                    {filteredMembers.map((member) => {
                      const isSelf = member.id === currentUser?.id;
                      return (
                        <tr key={member.id} className="hover:bg-sage-pale/35">
                          <td className="py-3.5 pr-4">
                            <p className="font-semibold text-ink">{member.name}</p>
                            <p className="text-xs text-ink/55">{member.email}</p>
                          </td>
                          <td className="px-4 py-3.5 text-xs capitalize text-ink/70">
                            {member.provider}
                          </td>
                          <td className="px-4 py-3.5">
                            <select
                              disabled={isSelf || updatingId === member.id}
                              value={member.role}
                              onChange={(event) =>
                                handleMemberRoleUpdate(member.id, {
                                  role: event.target.value as UserRole,
                                })
                              }
                              className="rounded-lg border border-sage/25 bg-white px-2.5 py-1.5 text-xs font-semibold text-forest outline-none focus:border-forest disabled:opacity-55"
                            >
                              <option value="student">Student</option>
                              <option value="instructor">Instructor</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              disabled={isSelf || updatingId === member.id}
                              onClick={() =>
                                handleMemberRoleUpdate(member.id, { isActive: !member.isActive })
                              }
                              className={`rounded-full border px-3 py-1 text-[11px] font-bold transition disabled:opacity-55 ${
                                member.isActive
                                  ? 'border-emerald-600/25 bg-emerald-50 text-emerald-800 hover:bg-rose-50 hover:text-rose-700'
                                  : 'border-rose-500/25 bg-rose-50 text-rose-700 hover:bg-emerald-50 hover:text-emerald-800'
                              }`}
                            >
                              {member.isActive ? 'Active' : 'Paused'}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}
