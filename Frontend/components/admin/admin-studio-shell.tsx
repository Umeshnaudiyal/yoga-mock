'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  FilePlus2,
  FileText,
  GraduationCap,
  Home,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import { BrandWordmark } from '../brand-wordmark';
import { SanctuaryBubbles } from '../sanctuary-bubbles';

interface AdminStudioShellProps {
  title: string;
  subtitle: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

/** Shared Sanctuary Admin workspace shell wrapping Blogs, Blog Editor, and Media Gallery subroutes. */
export function AdminStudioShell({
  title,
  subtitle,
  headerActions,
  children,
}: AdminStudioShellProps) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const userName = session?.user?.name || 'VedantYogkulam Admin';
  const userEmail = session?.user?.email || '';
  const userRole = session?.user?.role || 'admin';
  const desktopAsideWidth = collapsed ? 'w-[76px]' : 'w-60';
  const navItems = [
    { href: '/dashboard', label: 'Dashboard Overview', icon: LayoutDashboard, exact: true },
    { href: '/dashboard/blogs', label: 'Yoga Blogs', icon: FileText, exact: false },
    { href: '/dashboard/blog/create', label: 'Write New Blog', icon: FilePlus2, exact: false },
    { href: '/dashboard/courses', label: 'Online Courses', icon: GraduationCap, exact: false },
    { href: '/dashboard/classes', label: 'Studio Classes', icon: Dumbbell, exact: false },
    { href: '/dashboard/banners', label: 'Promo Banners', icon: Sparkles, exact: false },
    { href: '/dashboard/media', label: 'Media Gallery', icon: Images, exact: false },
  ];

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  const renderSidebarBody = (isCompact: boolean) => (
    <>
      <SanctuaryBubbles surface="sidebar" />

      <div className="relative z-10 flex-1 overflow-y-auto">
        <div
          className={`flex items-center border-b border-white/10 py-3.5 transition-all duration-300 ${
            isCompact ? 'justify-center px-2.5' : 'justify-between gap-2 px-4'
          }`}
        >
          <Link href="/" className="group inline-flex items-center overflow-hidden" title="VEDANTYOGKULAM Home">
            {isCompact ? (
              <BrandWordmark markOnly />
            ) : (
              <BrandWordmark light size="xs" className="group-hover:scale-[1.02]" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/75 transition hover:bg-white/15 hover:text-white lg:inline-flex"
            aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCompact ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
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

        <div className={isCompact ? 'px-2.5 py-4' : 'px-3.5 py-4'}>
          <div
            className={`rounded-2xl border border-white/12 bg-white/[0.06] ${
              isCompact ? 'flex justify-center p-2' : 'p-3'
            }`}
          >
            <div className={`flex items-center ${isCompact ? 'justify-center' : 'gap-2.5'}`}>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand/20 font-display text-xs font-bold uppercase text-sand ring-1 ring-sand/35">
                {userName
                  .split(' ')
                  .map((w) => w[0])
                  .join('')
                  .slice(0, 2)}
              </span>
              {!isCompact && (
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold text-white">{userName}</p>
                  <p className="truncate text-[11px] text-white/60">{userEmail}</p>
                </div>
              )}
            </div>
            {!isCompact && (
              <div className="mt-2 flex items-center gap-1.5">
                <span className="rounded-full border border-white/20 bg-white/10 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-sand">
                  {userRole}
                </span>
                <span className="rounded-full border border-white/10 bg-black/20 px-2 py-0.5 text-[9.5px] text-white/75">
                  Editorial CMS
                </span>
              </div>
            )}
          </div>

          {!isCompact && (
            <p className="mt-4 px-2 text-[9.5px] font-bold uppercase tracking-[0.2em] text-white/40">
              Editorial Sanctuary
            </p>
          )}

          <nav className="mt-2 space-y-1">
            {navItems.map(({ href, label, icon: Icon, exact }) => {
              const active = exact
                ? pathname === href
                : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  title={isCompact ? label : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={`group relative flex items-center overflow-hidden rounded-xl text-[13px] transition-all duration-200 ${
                    isCompact ? 'justify-center px-2 py-2.5' : 'justify-between gap-2.5 px-3 py-2.5'
                  } ${
                    active
                      ? 'bg-gradient-to-r from-white to-[#eef5ef] font-semibold text-forest shadow-[0_8px_22px_rgba(12,26,19,0.2)]'
                      : 'text-white/80 hover:translate-x-0.5 hover:bg-white/[0.08] hover:text-white'
                  }`}
                >
                  {active && !isCompact && (
                    <span className="absolute inset-y-2 left-1 w-1 rounded-full bg-coral" />
                  )}
                  <span className={`flex items-center ${isCompact ? '' : 'gap-2.5 pl-1'}`}>
                    <Icon
                      size={16}
                      className={active ? 'text-forest' : 'text-sand/85 group-hover:text-sand'}
                    />
                    {!isCompact && <span className="truncate">{label}</span>}
                  </span>
                  {active && !isCompact && <ChevronRight size={13} className="text-forest/50" />}
                </Link>
              );
            })}

            <Link
              href="/blog"
              target="_blank"
              title={isCompact ? 'Public Journal' : undefined}
              className={`group flex items-center rounded-xl text-[13px] text-white/78 transition-all duration-200 hover:bg-white/[0.08] hover:text-white ${
                isCompact ? 'justify-center px-2 py-2.5' : 'justify-between gap-2.5 px-3 py-2.5'
              }`}
            >
              <span className={`flex items-center ${isCompact ? '' : 'gap-2.5 pl-1'}`}>
                <ArrowUpRight size={16} className="text-sand/85" />
                {!isCompact && <span>View Public Journal</span>}
              </span>
            </Link>
          </nav>
        </div>
      </div>

      <div className="relative z-10 space-y-2 border-t border-white/10 p-3">
        <Link
          href="/"
          title={isCompact ? 'Visit Public Site' : undefined}
          className={`flex items-center rounded-xl border border-white/15 bg-white/[0.05] text-xs font-semibold text-white/85 transition hover:bg-white/15 hover:text-white ${
            isCompact ? 'justify-center p-2.5' : 'justify-between px-3.5 py-2.5'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            <Home size={14} className="text-sand" />
            {!isCompact && 'Visit Public Site'}
          </span>
          {!isCompact && <ArrowUpRight size={13} className="text-white/55" />}
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          title={isCompact ? 'Sign Out' : undefined}
          className={`flex w-full items-center rounded-xl border border-coral/35 bg-coral/15 text-xs font-semibold text-[#ffd7cb] transition hover:bg-coral hover:text-white ${
            isCompact ? 'justify-center p-2.5' : 'gap-2 px-3.5 py-2.5'
          }`}
        >
          <LogOut size={14} />
          {!isCompact && 'Sign Out'}
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#f5f3ec] text-ink">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden shrink-0 flex-col justify-between overflow-hidden bg-[linear-gradient(178deg,#254838_0%,#2e5644_56%,#214132_100%)] text-white shadow-[8px_0_32px_rgba(24,48,37,0.16)] transition-[width] duration-300 ease-out lg:flex ${desktopAsideWidth}`}
      >
        {renderSidebarBody(collapsed)}
      </aside>

      {/* Mobile Drawer Backdrop + Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between overflow-hidden bg-[linear-gradient(178deg,#254838_0%,#2e5644_56%,#214132_100%)] text-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      <div
        className={`flex min-h-screen min-w-0 flex-1 flex-col transition-[padding] duration-300 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-60'
        }`}
      >
        <header
          className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-sage/15 bg-[#f5f3ec]/95 px-3 py-2.5 backdrop-blur-md transition-[left] duration-300 sm:px-5 ${
            collapsed ? 'lg:left-[76px]' : 'lg:left-60'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-sage/25 bg-white text-forest shadow-2xs lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={17} />
            </button>
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sage">
                VEDANTYOGKULAM Studio CMS
              </p>
              <h1 className="truncate font-display text-base font-bold tracking-[-0.025em] text-ink sm:text-lg">
                {title}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <p className="hidden text-xs text-ink/55 xl:block">{subtitle}</p>
            {headerActions}
          </div>
        </header>

        <main className="w-full flex-1 px-3 pb-8 pt-[68px] sm:px-5 sm:pt-[72px]">
          {children}
        </main>
      </div>
    </div>
  );
}
