'use client';

import { useState, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  ArrowUpRight,
  BookOpen,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  FilePlus2,
  FileText,
  GraduationCap,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { BrandWordmark } from '../brand-wordmark';
import { SidebarHelpCard, SidebarMountainBackdrop } from './sidebar-mountain-backdrop';

interface AdminStudioShellProps {
  title: string;
  subtitle: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

/** Shared Sanctuary Admin workspace shell wrapping Dashboard CMS subroutes with midnight-navy mountain sidebar. */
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
  const [leadsMenuOpen, setLeadsMenuOpen] = useState(true);

  const userName = session?.user?.name || 'VedantYogkulam Admin';
  const userRole = session?.user?.role || 'admin';
  const desktopAsideWidth = collapsed ? 'w-[76px]' : 'w-64';

  const leadSubItems = [
    { href: '/dashboard/leads', label: 'Leads', icon: Users },
    { href: '/dashboard/courses', label: 'Online Courses', icon: GraduationCap },
    { href: '/dashboard/classes', label: 'Studio Classes', icon: Dumbbell },
  ];

  const exploreItems = [
    { href: '/dashboard/blogs', label: 'Yoga Blogs', icon: FileText, color: 'text-sky-400' },
    { href: '/dashboard/blog/create', label: 'Write New Blog', icon: FilePlus2, color: 'text-amber-400' },
    { href: '/dashboard/banners', label: 'Promo Banners', icon: Sparkles, color: 'text-emerald-400' },
    { href: '/dashboard/media', label: 'Media Gallery', icon: Images, color: 'text-violet-400' },
  ];

  const isRouteActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const handleSignOut = async () => {
    await signOut({ callbackUrl: '/login' });
  };

  const renderSidebarBody = (isCompact: boolean) => (
    <div className="relative flex h-full flex-col justify-between overflow-hidden">
      <SidebarMountainBackdrop />

      {/* Top Header + Navigation */}
      <div className="relative z-10 flex-1 overflow-y-auto scrollbar-none">
        <div
          className={`flex items-center border-b border-white/10 py-3.5 transition-all duration-300 ${
            isCompact ? 'justify-center px-2.5' : 'justify-between gap-2 px-4'
          }`}
        >
          <Link
            href="/"
            className="group inline-flex items-center overflow-hidden"
            title="VEDANTYOGKULAM Home"
          >
            {isCompact ? (
              <BrandWordmark markOnly />
            ) : (
              <BrandWordmark light size="xs" className="group-hover:scale-[1.02]" />
            )}
          </Link>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="hidden h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white lg:inline-flex"
            aria-label={isCompact ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {isCompact ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-slate-200 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <div className={isCompact ? 'px-2.5 py-4' : 'px-3.5 py-4'}>
          {/* Studio Identity Card */}
          <div
            className={`rounded-xl border border-white/10 bg-white/[0.04] transition-all duration-200 ${
              isCompact ? 'flex justify-center p-2' : 'flex items-center gap-3 px-3 py-2.5'
            }`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400 ring-1 ring-sky-400/25">
              <Building2 size={17} />
            </span>
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-white">Vedant Yogkulam</p>
                <p className="truncate text-[11px] font-medium text-slate-400">VedantYogkulam Studio</p>
              </div>
            )}
          </div>

          {/* Primary Nav */}
          <nav className="mt-4 space-y-1">
            <Link
              href="/dashboard"
              title={isCompact ? 'Dashboard' : undefined}
              onClick={() => setSidebarOpen(false)}
              className={`group flex items-center rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                isCompact ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
              } ${
                isRouteActive('/dashboard', true)
                  ? 'bg-gradient-to-r from-[#1d8cf8] to-[#2b95ff] text-white shadow-[0_8px_22px_rgba(29,140,248,0.35)]'
                  : 'text-slate-300 hover:translate-x-1 hover:bg-white/[0.06] hover:text-white'
              }`}
            >
              <LayoutDashboard size={17} className="shrink-0" />
              {!isCompact && <span className="truncate">Dashboard</span>}
            </Link>

            {/* Collapsible Lead Management Tree */}
            <div className="pt-0.5">
              <button
                type="button"
                title={isCompact ? 'Lead Management' : undefined}
                onClick={() => {
                  if (isCompact) {
                    setCollapsed(false);
                    setLeadsMenuOpen(true);
                  } else {
                    setLeadsMenuOpen((v) => !v);
                  }
                }}
                className={`group flex w-full items-center rounded-xl text-[13px] font-semibold transition-all duration-200 ${
                  isCompact ? 'justify-center px-2 py-2.5' : 'justify-between px-3.5 py-2.5'
                } ${
                  leadSubItems.some((item) => isRouteActive(item.href))
                    ? 'bg-white/[0.08] text-white'
                    : 'text-slate-300 hover:translate-x-1 hover:bg-white/[0.06] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Users size={17} className="shrink-0 text-sky-400" />
                  {!isCompact && <span className="truncate">Lead Management</span>}
                </span>
                {!isCompact && (
                  <ChevronDown
                    size={14}
                    className={`shrink-0 text-slate-400 transition-transform duration-300 ${
                      leadsMenuOpen ? 'rotate-180' : ''
                    }`}
                  />
                )}
              </button>

              {!isCompact && (
                <div
                  className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                    leadsMenuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="ml-5 mt-1 space-y-1 border-l border-white/15 pl-3">
                      {leadSubItems.map(({ href, label, icon: SubIcon }) => {
                        const active = isRouteActive(href);
                        return (
                          <Link
                            key={href}
                            href={href}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[12.5px] font-medium transition-all duration-200 ${
                              active
                                ? 'bg-gradient-to-r from-[#1d8cf8] to-[#2b95ff] font-semibold text-white shadow-[0_6px_18px_rgba(29,140,248,0.3)]'
                                : 'text-slate-300 hover:translate-x-1 hover:bg-white/[0.06] hover:text-white'
                            }`}
                          >
                            <SubIcon size={14} className="shrink-0" />
                            <span className="truncate">{label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Explore Section */}
          {!isCompact && (
            <p className="mt-5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400/75">
              Explore
            </p>
          )}

          <nav className="mt-2 space-y-1">
            {exploreItems.map(({ href, label, icon: Icon, color }) => {
              const active = isRouteActive(href);
              return (
                <Link
                  key={href}
                  href={href}
                  title={isCompact ? label : undefined}
                  onClick={() => setSidebarOpen(false)}
                  className={`group flex items-center rounded-xl text-[13px] font-medium transition-all duration-200 ${
                    isCompact ? 'justify-center px-2 py-2.5' : 'gap-3 px-3.5 py-2.5'
                  } ${
                    active
                      ? 'bg-gradient-to-r from-[#1d8cf8] to-[#2b95ff] font-semibold text-white shadow-[0_8px_22px_rgba(29,140,248,0.35)]'
                      : 'text-slate-300 hover:translate-x-1 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <Icon size={16} className={`shrink-0 ${active ? 'text-white' : color}`} />
                  {!isCompact && <span className="truncate">{label}</span>}
                </Link>
              );
            })}

            <Link
              href="/blog"
              target="_blank"
              title={isCompact ? 'Public Journal' : undefined}
              className={`group flex items-center rounded-xl text-[13px] font-medium text-slate-300 transition-all duration-200 hover:translate-x-1 hover:bg-white/[0.06] hover:text-white ${
                isCompact ? 'justify-center px-2 py-2.5' : 'justify-between gap-2.5 px-3.5 py-2.5'
              }`}
            >
              <span className="flex items-center gap-3">
                <BookOpen size={16} className="shrink-0 text-cyan-400" />
                {!isCompact && <span>Public Journal</span>}
              </span>
              {!isCompact && <ArrowUpRight size={13} className="text-slate-400" />}
            </Link>
          </nav>
        </div>
      </div>

      {/* Bottom Mountain Glass Help Card + User Card + Sign Out */}
      <div className="relative z-10 space-y-2.5 p-3">
        <SidebarHelpCard compact={isCompact} />

        {!isCompact && (
          <div className="rounded-xl border border-white/10 bg-[#0d172b]/80 px-3.5 py-2.5 backdrop-blur-sm">
            <p className="truncate text-[13px] font-bold text-white">{userName}</p>
            <p className="mt-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-sky-400">
              {userRole}
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={handleSignOut}
          title={isCompact ? 'Sign Out' : undefined}
          className={`flex w-full items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/10 text-xs font-semibold text-rose-300 transition hover:bg-rose-500 hover:text-white ${
            isCompact ? 'p-2.5' : 'gap-2 px-3.5 py-2.5'
          }`}
        >
          <LogOut size={14} />
          {!isCompact && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="dashboard-blue-theme min-h-screen bg-cream text-ink">
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 hidden shrink-0 flex-col justify-between overflow-hidden bg-[linear-gradient(180deg,#0f172a_0%,#111c33_55%,#0b1222_100%)] text-white shadow-[8px_0_32px_rgba(9,14,28,0.28)] transition-[width] duration-300 ease-out lg:flex ${desktopAsideWidth}`}
      >
        {renderSidebarBody(collapsed)}
      </aside>

      {/* Mobile Drawer Backdrop + Sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col justify-between overflow-hidden bg-[linear-gradient(180deg,#0f172a_0%,#111c33_55%,#0b1222_100%)] text-white shadow-2xl transition-transform duration-300 ease-out lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarBody(false)}
      </aside>

      <div
        className={`flex min-h-screen min-w-0 flex-1 flex-col transition-[padding] duration-300 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-64'
        }`}
      >
        <header
          className={`fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-3 border-b border-sage/15 bg-cream/95 px-3 py-2.5 backdrop-blur-md transition-[left] duration-300 sm:px-5 ${
            collapsed ? 'lg:left-[76px]' : 'lg:left-64'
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
