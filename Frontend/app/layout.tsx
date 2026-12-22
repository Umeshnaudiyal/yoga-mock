import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import Script from 'next/script';
import { AuthProvider } from '../components/auth-provider';
import { BookingModalProvider } from '../components/booking-modal';
import { GoogleAnalyticsTracker } from '../components/google-analytics-tracker';
import { MemberAuthModalProvider } from '../components/member-auth-modal';
import { SiteLoader } from '../components/site-loader';
import { SmoothScrollProvider } from '../components/smooth-scroll-provider';
import { StickyContactDock } from '../components/sticky-contact-dock';
import { GA_MEASUREMENT_ID } from '../lib/analytics';

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700', '800'],
  display: 'swap',
  variable: '--font-inter',
  fallback: [
    'system-ui',
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI',
    'Roboto',
    'Helvetica Neue',
    'Arial',
    'sans-serif',
  ],
  adjustFontFallback: true,
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://vedantyogkulam.com';
const defaultOgImage = {
  url: '/images/strength-ganga-bg.jpg',
  width: 1200,
  height: 800,
  alt: 'Acharya Tejendra meditating by the Ganga in Rishikesh — VEDANTYOGKULAM',
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: 'VEDANTYOGKULAM | Find Your Way Back to Yourself',
  description:
    'Live online yoga sessions with expert guidance, real-time support, and a practice that meets you where you are.',
  openGraph: {
    title: 'VEDANTYOGKULAM | Find Your Way Back to Yourself',
    description:
      'Live online yoga sessions with expert guidance, real-time support, and a practice that meets you where you are.',
    type: 'website',
    siteName: 'VEDANTYOGKULAM',
    images: [defaultOgImage],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'VEDANTYOGKULAM | Find Your Way Back to Yourself',
    description:
      'Live online yoga sessions with expert guidance, real-time support, and a practice that meets you where you are.',
    images: ['/images/strength-ganga-bg.jpg'],
  },
  verification: {
    google: 'bNhmbBsYI9yopSyNNB8UnkDuWvWMGpXrJ4MVvYqWmRw',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-site-loading="true"
      suppressHydrationWarning
      className={`h-full antialiased ${inter.className} ${inter.variable}`}
    >
      <body className="min-h-full font-sans antialiased">
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if('scrollRestoration'in history){history.scrollRestoration='manual';}if(!location.hash){window.scrollTo(0,0);}",
          }}
        />
        <noscript>
          <style>
            {'html[data-site-loading="true"] .hero-enter{opacity:1!important;transform:none!important;}'}
          </style>
        </noscript>
        <SiteLoader />
        <SmoothScrollProvider />
        <AuthProvider>
          <MemberAuthModalProvider>
            <BookingModalProvider>
              {children}
              <StickyContactDock />
            </BookingModalProvider>
          </MemberAuthModalProvider>
        </AuthProvider>
        <GoogleAnalyticsTracker />
        <Script
          src={`https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`}
          strategy="afterInteractive"
        />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', '${GA_MEASUREMENT_ID}');
          `}
        </Script>
      </body>
    </html>
  );
}
