'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { type MouseEvent, useEffect, useState } from 'react';
import { signOut, useSession } from 'next-auth/react';
import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Clock3,
  Flame,
  Flower2,
  GraduationCap,
  Home,
  Laptop,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  MessageCircle,
  Mountain,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { ActionLink } from './action-link';
import { BrandWordmark } from './brand-wordmark';
import { useMemberAuthModal } from './member-auth-modal';

const links = [
  { label: 'About', href: '/about', icon: Sparkles },
  { label: 'Courses', href: '/courses', icon: GraduationCap },
  { label: 'Blogs', href: '/blog', icon: BookOpen },
  { label: 'Resources', href: '/resources', icon: BookOpen },
  { label: 'Contact', href: '/contact', icon: MessageCircle },
] as const;

/** Site-wide fixed header with scroll-expanding bar and translucent glass mobile sidebar drawer. */
export function SiteHeader({ solid = false }: { solid?: boolean } = {}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { openMemberAuth } = useMemberAuthModal();
  const [menuOpen, setMenuOpen] = useState(false);
  const [coursesMenuOpen, setCoursesMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const useSolidHeader = solid || isScrolled;
  const userName = session?.user?.name || '';
  const userEmail = session?.user?.email || '';
  const userRole = session?.user?.role || 'student';
  const isStaff = userRole === 'admin' || userRole === 'instructor';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 24);
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, [menuOpen]);

  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    setMenuOpen(false);
    if (pathname === '/') {
      event.preventDefault();
      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, left: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 w-full border-b transition-all duration-500 ease-out ${useSolidHeader
            ? 'border-sage/15 bg-white/97 text-ink shadow-[0_8px_28px_rgba(24,43,34,0.08)] lg:bg-white/95 lg:backdrop-blur-md'
            : 'border-transparent bg-transparent text-white'
          }`}
      >
        <div
          className={`mx-auto flex max-w-[1920px] items-center justify-between transition-all duration-500 ease-out ${useSolidHeader
              ? 'w-full px-4 py-2 sm:px-6 sm:py-2.5 lg:w-[96%] lg:px-0 2xl:w-[92%]'
              : 'w-full px-5 py-3.5 sm:px-8 sm:py-4 lg:w-[92%] lg:px-0 2xl:w-[86%]'
            }`}
        >
          <Link
            href="/"
            className="group flex shrink-0 items-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sand/60"
            onClick={handleLogoClick}
          >
            <BrandWordmark
              light={!useSolidHeader}
              size={useSolidHeader ? 'sm' : 'md'}
              className="group-hover:scale-[1.02]"
            />
          </Link>

          <nav className="hidden items-center lg:flex">
            <ul
              className={`flex items-center font-medium transition-all duration-500 ease-out ${useSolidHeader
                  ? 'gap-5 text-[13px] xl:gap-6 xl:text-sm'
                  : 'gap-6 text-[13px] xl:gap-8 xl:text-[15px]'
                }`}
            >
              {pathname !== '/' && (
                <li className="animate-fade-up">
                  <Link
                    href="/"
                    aria-label="Home"
                    title="Back to Home"
                    className={`group relative inline-flex items-center gap-1.5 py-1.5 transition-colors duration-200 ${
                      useSolidHeader
                        ? 'text-ink/75 hover:text-sage'
                        : 'text-white/90 hover:text-white'
                    }`}
                  >
                    <Home
                      size={14}
                      className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-110"
                    />
                    <span>Home</span>
                  </Link>
                </li>
              )}
              {links.map(({ label, href }) => {
                if (href === '/courses') {
                  const coursesActive =
                    pathname.startsWith('/courses') ||
                    pathname.startsWith('/online-courses') ||
                    pathname.startsWith('/retreats');
                  return (
                    <li
                      key={href}
                      className="relative"
                      onMouseEnter={() => setCoursesMenuOpen(true)}
                      onMouseLeave={() => setCoursesMenuOpen(false)}
                    >
                      <button
                        type="button"
                        onClick={() => setCoursesMenuOpen((v) => !v)}
                        aria-expanded={coursesMenuOpen}
                        className={`relative inline-flex items-center gap-1 py-1.5 transition-colors duration-200 ${
                          useSolidHeader
                            ? coursesActive
                              ? 'font-semibold text-forest'
                              : 'text-ink/75 hover:text-sage'
                            : coursesActive
                              ? 'font-semibold text-white'
                              : 'text-white/90 hover:text-white'
                        }`}
                      >
                        <span>Courses</span>
                        <ChevronDown
                          size={13}
                          className={`transition-transform duration-200 ${
                            coursesMenuOpen ? 'rotate-180' : ''
                          }`}
                        />
                        {coursesActive && (
                          <span
                            className={`absolute bottom-0 left-0 h-[2px] w-full rounded-full ${
                              useSolidHeader ? 'bg-sage' : 'bg-white'
                            }`}
                          />
                        )}
                      </button>

                      {/* Professional Three-Item Courses Dropdown */}
                      <div
                        className={`absolute left-1/2 top-full z-50 w-[360px] -translate-x-1/2 pt-3 transition-all duration-200 ${
                          coursesMenuOpen
                            ? 'pointer-events-auto translate-y-0 opacity-100'
                            : 'pointer-events-none -translate-y-1.5 opacity-0'
                        }`}
                      >
                        <div className="overflow-hidden rounded-xl border border-sage/20 bg-white p-2 text-ink shadow-[0_24px_60px_rgba(24,43,34,0.18)] ring-1 ring-black/5">
                          <Link
                            href="/online-courses"
                            onClick={() => setCoursesMenuOpen(false)}
                            className="group flex items-start gap-3 rounded-lg bg-[#f6f9f6] p-3 transition hover:bg-forest hover:text-white"
                          >
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest text-sand transition group-hover:bg-white/15">
                              <Laptop size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2">
                                <span className="font-display text-sm font-bold">
                                  Online Courses
                                </span>
                                <span className="inline-flex items-center gap-1 rounded bg-coral px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-white">
                                  <Flame size={9} />
                                  Trending
                                </span>
                              </span>
                              <span className="mt-1 block text-[11.5px] leading-snug text-ink/65 group-hover:text-white/80">
                                Monthly packs, 3-month immersion &amp; 3/5/7-day live workshops
                              </span>
                            </span>
                          </Link>

                          <Link
                            href="/retreats"
                            onClick={() => setCoursesMenuOpen(false)}
                            className="group mt-1.5 flex items-start gap-3 rounded-lg p-3 transition hover:bg-sage-pale/70"
                          >
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sage/20 bg-white text-forest">
                              <Sparkles size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-sm font-bold text-ink">
                                Retreats
                              </span>
                              <span className="mt-0.5 block text-[11.5px] leading-snug text-ink/60">
                                Himalayan sanctuary immersions, pranayama &amp; silent living
                              </span>
                            </span>
                          </Link>

                          <Link
                            href="/courses"
                            onClick={() => setCoursesMenuOpen(false)}
                            className="group mt-1.5 flex items-start gap-3 rounded-lg p-3 transition hover:bg-sage-pale/70"
                          >
                            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-sage/20 bg-white text-forest">
                              <Mountain size={17} />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block font-display text-sm font-bold text-ink">
                                Offline Courses
                              </span>
                              <span className="mt-0.5 block text-[11.5px] leading-snug text-ink/60">
                                Rishikesh residential ashram YTT (100H, 200H, 300H &amp; 500H)
                              </span>
                            </span>
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                }

                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={`relative py-1.5 transition-colors duration-200 ${useSolidHeader
                          ? active
                            ? 'font-semibold text-forest'
                            : 'text-ink/75 hover:text-sage'
                          : active
                            ? 'font-semibold text-white'
                            : 'text-white/90 hover:text-white'
                        }`}
                    >
                      {label}
                      {active && (
                        <span
                          className={`absolute bottom-0 left-0 h-[2px] w-full rounded-full ${useSolidHeader ? 'bg-sage' : 'bg-white'
                            }`}
                        />
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div
            className={`hidden origin-right items-center transition-all duration-500 ease-out lg:flex ${useSolidHeader ? 'scale-95' : 'scale-100'
              }`}
          >
            <ActionLink modal href="/contact" size="sm">
              Book your free session
            </ActionLink>
          </div>

          <div className="flex items-center gap-2 lg:hidden">
            {pathname !== '/' && (
              <Link
                href="/"
                aria-label="Back to Home"
                title="Back to Home"
                className={`flex h-10 w-10 items-center justify-center rounded-full border transition-all duration-300 ease-out ${
                  useSolidHeader
                    ? 'border-sage/20 bg-sage/10 text-forest hover:bg-sage/20'
                    : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                }`}
              >
                <Home size={18} strokeWidth={1.9} />
              </Link>
            )}

            <button
              type="button"
              className={`flex h-10 w-10 origin-right items-center justify-center rounded-full border transition-all duration-500 ease-out ${useSolidHeader
                  ? 'scale-100 border-sage/20 bg-sage/10 text-forest'
                  : 'scale-105 border-white/25 bg-white/10 text-white'
                }`}
              onClick={() => setMenuOpen((value) => !value)}
              aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </header>

      <div
        aria-hidden={!menuOpen}
        onClick={() => setMenuOpen(false)}
        className={`fixed inset-0 z-[60] touch-none bg-forest/30 transition-opacity duration-[260ms] ease-out will-change-[opacity] lg:hidden ${menuOpen ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
      />

      <aside
        id="mobile-nav-drawer"
        aria-label="Mobile navigation"
        aria-hidden={!menuOpen}
        inert={!menuOpen}
        className={`fixed inset-y-0 right-0 z-[70] flex w-[84vw] max-w-[340px] flex-col overflow-hidden overscroll-contain border-l border-sage/20 bg-gradient-to-b from-white via-[#fafcf9] to-[#eff5f0] shadow-[-18px_0_48px_rgba(24,43,34,0.18)] transition-transform duration-[260ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform [backface-visibility:hidden] lg:hidden ${menuOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 bottom-20 text-sage/10 select-none"
        >
          <Flower2 size={180} strokeWidth={0.85} />
        </div>

        {/* Drawer Top Bar */}
        <div className="relative z-10 flex items-center justify-between border-b border-sage/15 bg-white/80 px-4 py-3.5">
          <Link
            href="/"
            className="flex shrink-0 items-center"
            onClick={handleLogoClick}
          >
            <BrandWordmark size="sm" />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen(false)}
            aria-label="Close navigation"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-sage/20 bg-cream text-ink/75 shadow-2xs transition hover:border-forest hover:bg-forest hover:text-white"
          >
            <X size={17} />
          </button>
        </div>

        <nav className="relative z-10 flex-1 overflow-y-auto px-3.5 py-4">
          {/* Mobile Member Profile / Login Card */}
          <div className="mb-4">
            {session?.user ? (
              <div className="rounded-2xl border border-sage/20 bg-white p-3 shadow-[0_8px_22px_rgba(24,49,38,0.06)]">
                <div className="flex items-center gap-2.5">
                  {session.user.avatar ? (
                    <img
                      src={session.user.avatar}
                      alt={userName || 'Member'}
                      className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-sage/25"
                    />
                  ) : (
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest font-display text-xs font-bold uppercase text-sand">
                      {(userName || userEmail || 'VY')
                        .split(/\s+/)
                        .map((w) => w[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="truncate text-[13px] font-bold text-ink">
                        {userName || 'Yoga Member'}
                      </p>
                      <span className="shrink-0 rounded-full bg-sage-pale px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-forest">
                        {userRole}
                      </span>
                    </div>
                    <p className="truncate text-[11px] text-ink/55">{userEmail}</p>
                  </div>
                </div>

                <div className="mt-2.5 flex items-center gap-2 border-t border-sage/12 pt-2.5">
                  {isStaff ? (
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-forest px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#193326]"
                    >
                      <LayoutDashboard size={13} className="text-sand" />
                      <span>Dashboard</span>
                    </Link>
                  ) : (
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-pale px-3 py-1.5 text-[11px] font-bold text-forest transition hover:bg-forest hover:text-white"
                    >
                      <User size={13} />
                      <span>My Profile</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      void signOut({ callbackUrl: pathname || '/' });
                    }}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-700 transition hover:bg-rose-600 hover:text-white"
                  >
                    <LogOut size={12} />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-sage/20 bg-white/90 p-3 shadow-[0_8px_22px_rgba(24,49,38,0.05)]">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sage-pale text-forest">
                    <User size={16} />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-ink">Member Sign In</p>
                    <p className="truncate text-[10.5px] text-ink/55">
                      Save practice &amp; write reviews
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    openMemberAuth({ mode: 'login' });
                  }}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-forest px-3 py-2 text-[11px] font-bold text-white shadow-2xs transition hover:bg-[#193326]"
                >
                  <LogIn size={13} className="text-sand" />
                  <span>Login</span>
                </button>
              </div>
            )}
          </div>

          {/* Explore / Core Pages */}
          <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
            Explore
          </p>
          <ul className="space-y-1">
            {pathname !== '/' && (
              <li>
                <Link
                  href="/"
                  onClick={() => setMenuOpen(false)}
                  className="group flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-[14.5px] font-medium text-ink/85 transition-colors hover:bg-white hover:text-forest"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-forest shadow-2xs ring-1 ring-sage/15">
                    <Home size={15} strokeWidth={2} />
                  </span>
                  <span className="flex-1 truncate font-semibold">Home</span>
                  <ChevronRight size={14} className="shrink-0 text-ink/30 group-hover:translate-x-0.5 group-hover:text-forest" />
                </Link>
              </li>
            )}

            {links
              .filter((item) => item.href !== '/courses')
              .map(({ label, href, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setMenuOpen(false)}
                      className={`group flex items-center gap-3 rounded-xl px-2.5 py-2.5 text-[14.5px] transition-all duration-150 ${
                        active
                          ? 'bg-white font-bold text-forest shadow-[0_6px_18px_rgba(24,49,38,0.07)] ring-1 ring-sage/20'
                          : 'font-medium text-ink/80 hover:bg-white/80 hover:text-forest'
                      }`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                          active
                            ? 'bg-forest text-sand shadow-2xs'
                            : 'bg-white text-sage shadow-2xs ring-1 ring-sage/15 group-hover:text-forest'
                        }`}
                      >
                        <Icon size={15} strokeWidth={1.9} />
                      </span>
                      <span className="flex-1 truncate">{label}</span>
                      <ChevronRight
                        size={14}
                        className={`shrink-0 transition-transform duration-150 ${
                          active
                            ? 'text-forest'
                            : 'text-ink/30 group-hover:translate-x-0.5 group-hover:text-forest'
                        }`}
                      />
                    </Link>
                  </li>
                );
              })}
          </ul>

          {/* Grouped Yoga Programs Card */}
          <div className="mt-5">
            <p className="mb-2 px-2 text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
              Programs &amp; Courses
            </p>
            <div className="space-y-1 rounded-2xl border border-sage/20 bg-white/85 p-1.5 shadow-[0_8px_24px_rgba(24,49,38,0.05)]">
              <Link
                href="/online-courses"
                onClick={() => setMenuOpen(false)}
                className={`group flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-[14px] transition-colors ${
                  pathname.startsWith('/online-courses')
                    ? 'bg-sage-pale/75 font-bold text-forest'
                    : 'font-semibold text-ink/85 hover:bg-cream'
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-forest text-sand">
                  <Laptop size={15} strokeWidth={1.9} />
                </span>
                <span className="flex-1 truncate">Online Courses</span>
                <span className="rounded-md bg-coral px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white">
                  Trending
                </span>
              </Link>

              <Link
                href="/retreats"
                onClick={() => setMenuOpen(false)}
                className={`group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition-colors ${
                  pathname.startsWith('/retreats')
                    ? 'bg-sage-pale/75 font-bold text-forest'
                    : 'font-medium text-ink/75 hover:bg-cream hover:text-forest'
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage-pale text-forest">
                  <Sparkles size={14} strokeWidth={1.9} />
                </span>
                <span className="flex-1 truncate">Retreats</span>
                <ChevronRight size={13} className="shrink-0 text-ink/30 group-hover:text-forest" />
              </Link>

              <Link
                href="/courses"
                onClick={() => setMenuOpen(false)}
                className={`group flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-[13.5px] transition-colors ${
                  pathname === '/courses'
                    ? 'bg-sage-pale/75 font-bold text-forest'
                    : 'font-medium text-ink/75 hover:bg-cream hover:text-forest'
                }`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sage-pale text-forest">
                  <Mountain size={14} strokeWidth={1.9} />
                </span>
                <span className="flex-1 truncate">Offline Courses (Ashram)</span>
                <ChevronRight size={13} className="shrink-0 text-ink/30 group-hover:text-forest" />
              </Link>
            </div>
          </div>
        </nav>

        <div className="relative z-10 border-t border-sage/15 bg-white/85 px-4 py-3.5">
          <p className="mb-2.5 flex items-center justify-center gap-1.5 text-[11px] font-medium text-ink/60">
            <Clock3 size={12} className="text-forest" />
            <span>Mon – Sat · Live worldwide</span>
          </p>
          <ActionLink
            modal
            href="/contact"
            size="sm"
            className="w-full justify-between py-2.5 pl-5 pr-2.5"
            onClick={() => setMenuOpen(false)}
          >
            Book your free session
          </ActionLink>
        </div>
      </aside>
    </>
  );
}
