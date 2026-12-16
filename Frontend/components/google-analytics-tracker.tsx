'use client';

import { Suspense, useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { trackPageView } from '../lib/analytics';

function PageViewObserver() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);

  useEffect(() => {
    const query = searchParams?.toString();
    const url = query ? `${pathname}?${query}` : pathname;

    // Initial page view is already sent by gtag('config', GA_MEASUREMENT_ID)
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    trackPageView(url);
  }, [pathname, searchParams]);

  return null;
}

export function GoogleAnalyticsTracker() {
  return (
    <Suspense fallback={null}>
      <PageViewObserver />
    </Suspense>
  );
}

