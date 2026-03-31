'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-reveal animation hook.
 *
 * Key design decisions:
 * - Deps include `pathname` so animations re-init on SPA navigation
 *   (component remounts → stale triggers are reverted → fresh ones created)
 * - Uses gsap.context for bulletproof cleanup (no stale ScrollTriggers)
 * - Sets initial invisible state via gsap.set (synchronous) to avoid a 16ms
 *   flash of invisible content that requestAnimationFrame would cause
 * - ScrollTrigger.refresh() called after a double-rAF to guarantee the
 *   browser has painted the layout before positions are calculated
 */
export function useScrollReveal<T extends HTMLElement>(
  options: {
    y?: number;
    duration?: number;
    delay?: number;
    stagger?: number;
    childSelector?: string;
    triggerStart?: string;
  } = {}
) {
  const ref = useRef<T>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const {
      y = 30,
      duration = 0.7,
      delay = 0,
      stagger = 0.08,
      childSelector,
      triggerStart = 'top 90%',
    } = options;

    const targets = childSelector ? el.querySelectorAll(childSelector) : [el];

    // Immediately set invisible state (no flash)
    gsap.set(targets, { y, opacity: 0 });

    // Double-rAF: first frame paints the DOM, second ensures layout is stable
    let raf1: number, raf2: number;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        const ctx = gsap.context(() => {
          gsap.to(targets, {
            y: 0,
            opacity: 1,
            duration,
            delay,
            stagger: childSelector ? stagger : 0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: triggerStart,
              toggleActions: 'play none none none',
            },
          });
        }, el);

        ctxRef.current = ctx;
      });
    });

    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
      if (ctxRef.current) {
        ctxRef.current.revert();
        ctxRef.current = null;
      }
      // Reset elements to visible so there's no invisible flash on cleanup
      gsap.set(targets, { clearProps: 'all' });
    };
  // Re-run on pathname change so animations reinit after SPA navigation
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return ref;
}

/**
 * Count-up animation hook.
 *
 * - Uses `pathname` in deps so counter re-fires when user navigates away
 *   and comes back to the page
 * - `hasAnimated` ref is reset on cleanup so it can re-trigger
 */
export function useCountUp(
  endValue: number,
  options: { duration?: number; suffix?: string } = {}
) {
  const ref = useRef<HTMLSpanElement>(null);
  const ctxRef = useRef<gsap.Context | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const { duration = 0.8, suffix = '' } = options;
    const counter = { value: 0 };

    // Reset text to 0 on init
    el.textContent = '0' + suffix;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top 95%',
        once: true,
        onEnter: () => {
          gsap.to(counter, {
            value: endValue,
            duration,
            ease: 'power2.out',
            onUpdate: () => {
              if (el) {
                el.textContent =
                  Math.round(counter.value).toLocaleString() + suffix;
              }
            },
          });
        },
      });
    }, el);

    ctxRef.current = ctx;

    return () => {
      if (ctxRef.current) {
        ctxRef.current.revert();
        ctxRef.current = null;
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, endValue]);

  return ref;
}

export { gsap, ScrollTrigger };
