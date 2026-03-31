'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

// Singleton — one Lenis instance for the entire app
let lenis: Lenis | null = null;

export default function SmoothScroll({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const tickerCb = useRef<((time: number) => void) | null>(null);

  // Init Lenis once
  useEffect(() => {
    if (lenis) return;

    const instance = new Lenis({
      lerp: 0.1,            // 10% per frame — smooth but responsive
      touchMultiplier: 1.5,
      infinite: false,
    });

    lenis = instance;

    // Drive Lenis from GSAP ticker (single rAF loop)
    const cb = (time: number) => instance.raf(time * 1000);
    tickerCb.current = cb;
    gsap.ticker.add(cb);
    gsap.ticker.lagSmoothing(0);

    // Keep ScrollTrigger in sync with Lenis scroll position
    instance.on('scroll', ScrollTrigger.update);

    return () => {
      if (tickerCb.current) gsap.ticker.remove(tickerCb.current);
      instance.off('scroll', ScrollTrigger.update);
      instance.destroy();
      lenis = null;
      tickerCb.current = null;
    };
  }, []);

  // Scroll-to-top on route change
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      requestAnimationFrame(() => ScrollTrigger.refresh());
      return;
    }

    // Stop Lenis interpolation so reset is instant
    if (lenis) {
      lenis.stop();
      lenis.scrollTo(0, { immediate: true });
    }
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;

    const raf = requestAnimationFrame(() => {
      // Re-enable after paint
      if (lenis) lenis.start();
      ScrollTrigger.refresh();
    });

    return () => cancelAnimationFrame(raf);
  }, [pathname]);

  return <>{children}</>;
}
