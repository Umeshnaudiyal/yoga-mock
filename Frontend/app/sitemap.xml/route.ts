import { type NextRequest } from 'next/server';
import { BACKEND_API_URL } from '../../lib/constants';

const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://vedantyogkulam.com').replace(
  /\/+$/,
  ''
);

interface SlugItem {
  slug?: string;
  updatedAt?: string;
}

interface SitemapEntry {
  url: string;
  lastModified: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly';
  priority: string;
}

const BOT_UA_RE =
  /googlebot|bingbot|slurp|duckduckbot|baiduspider|yandex|applebot|semrush|ahrefs|mj12bot|rogerbot|screaming frog|curl|wget|python-requests/i;

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

async function fetchSlugs(endpoint: string, key: string): Promise<SlugItem[]> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(`${BACKEND_API_URL}${endpoint}`, {
      signal: controller.signal,
      next: { revalidate: 3600 },
    });
    clearTimeout(timer);
    if (!res.ok) return [];
    const json = (await res.json()) as { data?: Record<string, unknown> };
    const list = json?.data?.[key];
    return Array.isArray(list) ? (list as SlugItem[]) : [];
  } catch {
    return [];
  }
}

function renderHtmlSitemap(entries: SitemapEntry[]) {
  const rows = entries
    .map(
      (entry, idx) => `
      <tr>
        <td class="num">${idx + 1}</td>
        <td><a class="loc-link" href="${escapeXml(entry.url)}">${escapeXml(entry.url)}</a></td>
        <td><span class="prio">${escapeXml(entry.priority)}</span></td>
        <td class="freq">${escapeXml(entry.changeFrequency)}</td>
        <td class="lastmod">${escapeXml(entry.lastModified.slice(0, 10))}</td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>XML Sitemap | VEDANTYOGKULAM</title>
  <style>
    :root {
      --forest: #173528;
      --sage-pale: #eef3ee;
      --cream: #f7f5ef;
      --sand: #e2c89f;
      --ink: #1d2822;
      --muted: #5a6b62;
      --border: #dce5de;
    }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      background: var(--cream);
      color: var(--ink);
      line-height: 1.5;
    }
    .hero {
      background: linear-gradient(145deg, #12291e 0%, #1d3d2e 60%, #234736 100%);
      color: #ffffff;
      padding: 36px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    .container { max-width: 1140px; margin: 0 auto; }
    .badge {
      display: inline-block;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--sand);
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(226, 200, 159, 0.35);
      padding: 5px 12px;
      border-radius: 999px;
      margin-bottom: 14px;
    }
    h1 { font-size: 28px; font-weight: 800; letter-spacing: -0.02em; margin-bottom: 8px; }
    .subtitle { font-size: 14px; color: rgba(255, 255, 255, 0.78); max-width: 680px; }
    .stats { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 18px; }
    .stat-pill {
      background: rgba(255, 255, 255, 0.1);
      border: 1px solid rgba(255, 255, 255, 0.16);
      border-radius: 10px;
      padding: 8px 14px;
      font-size: 12px;
      font-weight: 600;
    }
    .stat-pill strong { color: var(--sand); margin-right: 4px; }
    .stat-pill a { color: #ffffff; text-decoration: none; }
    .stat-pill a:hover { text-decoration: underline; }
    main { padding: 28px 24px 48px; }
    .card {
      background: #ffffff;
      border: 1px solid var(--border);
      border-radius: 16px;
      overflow: hidden;
      box-shadow: 0 12px 32px rgba(23, 53, 40, 0.06);
    }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; text-align: left; font-size: 13px; }
    thead th {
      background: var(--sage-pale);
      color: var(--forest);
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 13px 16px;
      border-bottom: 1px solid var(--border);
      border-right: 1px solid var(--border);
    }
    thead th:last-child { border-right: none; }
    tbody tr { border-bottom: 1px solid #edf2ee; transition: background 0.15s ease; }
    tbody tr:nth-child(even) { background: #fbfcf9; }
    tbody tr:hover { background: #f1f6f2; }
    tbody td { padding: 12px 16px; border-right: 1px solid #edf2ee; vertical-align: middle; }
    tbody td:last-child { border-right: none; }
    .num { width: 52px; color: var(--muted); font-weight: 600; font-size: 12px; }
    .loc-link { color: var(--forest); font-weight: 600; text-decoration: none; word-break: break-all; }
    .loc-link:hover { text-decoration: underline; color: #c9785d; }
    .prio {
      display: inline-block;
      background: var(--sage-pale);
      color: var(--forest);
      font-weight: 700;
      font-size: 11px;
      padding: 3px 9px;
      border-radius: 999px;
    }
    .freq { text-transform: capitalize; color: var(--muted); font-weight: 500; }
    .lastmod { color: var(--muted); font-size: 12px; white-space: nowrap; }
    .dev-card {
      margin-top: 24px;
      background: linear-gradient(135deg, #12291e 0%, #1d3d2e 100%);
      color: #ffffff;
      border-radius: 16px;
      padding: 22px 24px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      box-shadow: 0 14px 34px rgba(23, 53, 40, 0.14);
    }
    .dev-eyebrow {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--sand);
      margin-bottom: 4px;
    }
    .dev-title { font-size: 16px; font-weight: 700; }
    .dev-title a { color: #e6c47a; text-decoration: underline; text-underline-offset: 4px; }
    .dev-actions { display: flex; flex-wrap: wrap; gap: 10px; }
    .btn-wa {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: #25D366;
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      padding: 9px 16px;
      border-radius: 999px;
      text-decoration: none;
    }
    .btn-wa:hover { background: #1fb857; }
    .btn-li {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      background: rgba(255, 255, 255, 0.12);
      border: 1px solid rgba(255, 255, 255, 0.25);
      color: #ffffff;
      font-size: 12px;
      font-weight: 700;
      padding: 9px 16px;
      border-radius: 999px;
      text-decoration: none;
    }
    .btn-li:hover { background: rgba(255, 255, 255, 0.2); }
  </style>
</head>
<body>
  <header class="hero">
    <div class="container">
      <span class="badge">VEDANTYOGKULAM · SITEMAP</span>
      <h1>XML Sitemap Index</h1>
      <p class="subtitle">
        Structured search-engine index for VEDANTYOGKULAM — Live Online Yoga Classes,
        Rishikesh Offline Courses, Retreats, and Practice Journal.
      </p>
      <div class="stats">
        <div class="stat-pill"><strong>${entries.length}</strong> Indexed URLs</div>
        <div class="stat-pill"><a href="/sitemap.xml?raw=1">View Raw XML</a></div>
        <div class="stat-pill"><a href="/sitemap">Visual Sitemap →</a></div>
      </div>
    </div>
  </header>

  <main class="container">
    <div class="card">
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>#</th>
              <th>URL Location</th>
              <th>Priority</th>
              <th>Change Freq</th>
              <th>Last Modified</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </div>

    <section class="dev-card">
      <div>
        <p class="dev-eyebrow">Craftsmanship &amp; Engineering</p>
        <p class="dev-title">
          Designed and Developed by
          <a href="https://www.linkedin.com/in/umesh-naudiyal-44b06b34b" target="_blank" rel="noopener noreferrer">
            Umesh Naudiyal
          </a>
        </p>
      </div>
      <div class="dev-actions">
        <a class="btn-wa" href="https://wa.me/918445817527" target="_blank" rel="noopener noreferrer">
          WhatsApp: +91 84458 17527
        </a>
        <a class="btn-li" href="https://www.linkedin.com/in/umesh-naudiyal-44b06b34b" target="_blank" rel="noopener noreferrer">
          LinkedIn Profile ↗
        </a>
      </div>
    </section>
  </main>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  const nowIso = new Date().toISOString();

  const staticEntries: SitemapEntry[] = [
    { url: `${siteUrl}/`, lastModified: nowIso, changeFrequency: 'weekly', priority: '1.0' },
    { url: `${siteUrl}/online-courses`, lastModified: nowIso, changeFrequency: 'weekly', priority: '0.9' },
    { url: `${siteUrl}/courses`, lastModified: nowIso, changeFrequency: 'weekly', priority: '0.9' },
    { url: `${siteUrl}/retreats`, lastModified: nowIso, changeFrequency: 'weekly', priority: '0.85' },
    { url: `${siteUrl}/about`, lastModified: nowIso, changeFrequency: 'monthly', priority: '0.8' },
    { url: `${siteUrl}/blog`, lastModified: nowIso, changeFrequency: 'daily', priority: '0.85' },
    { url: `${siteUrl}/gallery`, lastModified: nowIso, changeFrequency: 'weekly', priority: '0.75' },
    { url: `${siteUrl}/resources`, lastModified: nowIso, changeFrequency: 'monthly', priority: '0.75' },
    { url: `${siteUrl}/contact`, lastModified: nowIso, changeFrequency: 'monthly', priority: '0.8' },
    { url: `${siteUrl}/sitemap`, lastModified: nowIso, changeFrequency: 'weekly', priority: '0.5' },
  ];

  const [blogs, courses] = await Promise.all([
    fetchSlugs('/blogs?limit=100', 'blogs'),
    fetchSlugs('/courses?status=published', 'courses'),
  ]);

  const courseEntries: SitemapEntry[] = courses
    .filter((c) => Boolean(c.slug))
    .map((c) => ({
      url: `${siteUrl}/online-courses/${c.slug}`,
      lastModified: c.updatedAt ? new Date(c.updatedAt).toISOString() : nowIso,
      changeFrequency: 'weekly',
      priority: '0.8',
    }));

  const blogEntries: SitemapEntry[] = blogs
    .filter((b) => Boolean(b.slug))
    .map((b) => ({
      url: `${siteUrl}/blog/${b.slug}`,
      lastModified: b.updatedAt ? new Date(b.updatedAt).toISOString() : nowIso,
      changeFrequency: 'weekly',
      priority: '0.7',
    }));

  const allEntries = [...staticEntries, ...courseEntries, ...blogEntries];

  const rawRequested = request.nextUrl.searchParams.get('raw') === '1';
  const acceptHeader = request.headers.get('accept') || '';
  const userAgent = request.headers.get('user-agent') || '';
  const isBrowserView =
    !rawRequested && acceptHeader.includes('text/html') && !BOT_UA_RE.test(userAgent);

  if (isBrowserView) {
    return new Response(renderHtmlSitemap(allEntries), {
      status: 200,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  }

  const urlsXml = allEntries
    .map(
      (entry) => `  <url>
    <loc>${escapeXml(entry.url)}</loc>
    <lastmod>${escapeXml(entry.lastModified)}</lastmod>
    <changefreq>${entry.changeFrequency}</changefreq>
    <priority>${entry.priority}</priority>
  </url>`
    )
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
