import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  ExternalLink,
  FileCode2,
  GraduationCap,
  HeartHandshake,
  Home,
  Images,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Sparkles,
  User,
} from 'lucide-react';
import { SiteFooter } from '../../components/site-footer';
import { SiteHeader } from '../../components/site-header';
import { BACKEND_API_URL } from '../../lib/constants';

export const metadata: Metadata = {
  title: 'Sitemap | VEDANTYOGKULAM',
  description:
    'Explore all pages, yoga programs, Rishikesh offline courses, retreats, articles, and resources on VEDANTYOGKULAM.',
};

interface DynamicItem {
  slug: string;
  title?: string;
}

async function fetchDynamicList(endpoint: string, key: string): Promise<DynamicItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3000);
    const res = await fetch(`${BACKEND_API_URL}${endpoint}`, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Record<string, unknown> };
    const list = json?.data?.[key];
    return Array.isArray(list) ? (list as DynamicItem[]).filter((i) => Boolean(i.slug)) : [];
  } catch {
    return [];
  }
}

export default async function SitemapPage() {
  const [courses, blogs] = await Promise.all([
    fetchDynamicList('/courses?status=published', 'courses'),
    fetchDynamicList('/blogs?limit=12', 'blogs'),
  ]);

  const sections = [
    {
      title: 'Sanctuary & Core Pages',
      subtitle: 'Main studio pages & visitor essentials',
      icon: Compass,
      accent: 'bg-forest text-sand',
      links: [
        { href: '/', label: 'Home — Live Online & Rishikesh Yoga', icon: Home },
        { href: '/about', label: 'About Acharya Tejendra & Lineage', icon: User },
        { href: '/gallery', label: 'Sanctuary Photo Gallery', icon: Images },
        { href: '/resources', label: 'Free Yoga Resources & Guides', icon: Sparkles },
        { href: '/contact', label: 'Contact & Enquiry', icon: Mail },
      ],
    },
    {
      title: 'Yoga Programs & Immersions',
      subtitle: 'Guided online batches & offline Rishikesh training',
      icon: GraduationCap,
      accent: 'bg-coral/15 text-coral',
      links: [
        { href: '/online-courses', label: 'Live Online Yoga Programs', icon: Layers },
        { href: '/courses', label: 'Offline Rishikesh Yoga Courses', icon: MapPin },
        { href: '/retreats', label: 'Rishikesh Retreats & Ashram Stay', icon: HeartHandshake },
        ...courses.slice(0, 6).map((c) => ({
          href: `/online-courses/${c.slug}`,
          label: c.title || c.slug,
          icon: GraduationCap,
        })),
      ],
    },
    {
      title: 'Yoga Journal & Technical',
      subtitle: 'Practice wisdom, member portal & XML index',
      icon: BookOpen,
      accent: 'bg-sage-pale text-forest',
      links: [
        { href: '/blog', label: 'Yoga Blogs & Articles', icon: BookOpen },
        ...blogs.slice(0, 5).map((b) => ({
          href: `/blog/${b.slug}`,
          label: b.title || b.slug,
          icon: BookOpen,
        })),
        { href: '/login', label: 'Member & Admin Sign In', icon: User },
        { href: '/sitemap.xml', label: 'XML Sitemap (Search Engines)', icon: FileCode2 },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <SiteHeader />

      {/* Editorial Header */}
      <section className="relative overflow-hidden border-b border-sage/20 bg-[linear-gradient(155deg,#12291e_0%,#1c3b2c_58%,#234736_100%)] px-4 pb-12 pt-28 text-white sm:px-8 sm:pb-16 sm:pt-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-sand/10 blur-3xl"
        />
        <div className="relative mx-auto w-full max-w-[1920px] lg:w-[92%] 2xl:w-[88%]">
          <span className="inline-flex items-center gap-2 rounded-full border border-sand/30 bg-white/10 px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-sand">
            <Compass size={12} />
            Site Navigation &amp; Index
          </span>
          <h1 className="mt-4 font-display text-3xl font-bold tracking-[-0.03em] sm:text-4xl lg:text-5xl">
            VedantYogkulam Sitemap
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75 sm:text-base">
            A complete directory of our live online yoga programs, Rishikesh offline courses,
            retreats, practice articles, and sanctuary resources.
          </p>
        </div>
      </section>

      {/* Directory Grid */}
      <main className="mx-auto w-full max-w-[1920px] px-4 py-10 sm:px-8 sm:py-14 lg:w-[92%] lg:px-0 2xl:w-[88%]">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {sections.map((section) => {
            const HeaderIcon = section.icon;
            return (
              <section
                key={section.title}
                className="flex flex-col rounded-2xl border border-sage/20 bg-white p-5 shadow-[0_12px_32px_rgba(24,49,38,0.06)] sm:p-6"
              >
                <div className="flex items-start gap-3 border-b border-sage/15 pb-4">
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${section.accent}`}
                  >
                    <HeaderIcon size={18} />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold text-ink">{section.title}</h2>
                    <p className="mt-0.5 text-xs text-ink/55">{section.subtitle}</p>
                  </div>
                </div>

                <ul className="mt-4 flex-1 space-y-1.5">
                  {section.links.map((item) => {
                    const ItemIcon = item.icon;
                    return (
                      <li key={item.href}>
                        <Link
                          href={item.href}
                          className="group flex items-center justify-between gap-2 rounded-xl px-3 py-2 text-[13px] font-medium text-ink/80 transition hover:bg-sage-pale/60 hover:text-forest"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <ItemIcon size={14} className="shrink-0 text-sage group-hover:text-forest" />
                            <span className="truncate">{item.label}</span>
                          </span>
                          <ArrowRight
                            size={13}
                            className="shrink-0 text-ink/30 transition-transform group-hover:translate-x-0.5 group-hover:text-forest"
                          />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>

        {/* Designed & Developed By Card */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-forest/20 bg-gradient-to-r from-[#13291e] via-[#1a3729] to-[#13291e] p-6 text-white shadow-[0_18px_46px_rgba(24,49,38,0.16)] sm:p-8">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-sand/30 bg-white/10 text-sand">
                <Code2 size={22} />
              </span>
              <div>
                <p className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-sand">
                  Craftsmanship &amp; Engineering
                </p>
                <h2 className="mt-1 font-display text-xl font-bold sm:text-2xl">
                  Designed and Developed by{' '}
                  <a
                    href="https://www.linkedin.com/in/umesh-naudiyal-44b06b34b"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#e6c47a] underline decoration-[#e6c47a]/50 underline-offset-4 transition hover:text-[#f5dca0]"
                  >
                    Umesh Naudiyal
                  </a>
                </h2>
                <p className="mt-1.5 max-w-xl text-xs leading-relaxed text-white/75 sm:text-sm">
                  Full-stack web design, custom CMS, CRM lead management, and performance
                  engineering. Need a similar high-converting platform? Reach out directly.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://wa.me/918445817527"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-2.5 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-[#1fb857]"
              >
                <MessageCircle size={15} />
                <span>WhatsApp: +91 84458 17527</span>
              </a>

              <a
                href="https://www.linkedin.com/in/umesh-naudiyal-44b06b34b"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/20"
              >
                <span>LinkedIn Profile</span>
                <ExternalLink size={13} />
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

