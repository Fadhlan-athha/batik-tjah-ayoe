// src/components/SmoothScroll.jsx
//
// Wrapper komponen global untuk smooth scrolling via Lenis.
// Dipakai di App.jsx untuk membungkus seluruh route tree.
//
// Lenis menggantikan native browser scroll dengan easing yang lebih
// premium (smooth momentum-based scroll). Juga integrasi dengan GSAP
// ScrollTrigger supaya animasi scroll-based tetap fire di posisi yang benar.
//
// Config: duration 1.2s, easing exponential (ketat di awal, lembut di akhir)
// Opsi reduced-motion: Lenis auto-respect prefers-reduced-motion user.

import { useEffect } from 'react';
import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export default function SmoothScroll({ children }) {
  useEffect(() => {
    // Respect user preference untuk reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Init Lenis dengan config smooth yang premium (feels seperti Awwwards sites)
    const lenis = new Lenis({
      duration: 1.2, // Durasi animasi scroll (detik)
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), // Expo out
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true, // Smooth untuk mouse wheel
      touchMultiplier: 2, // Touch scroll lebih responsif
    });

    // Integrasi Lenis dengan GSAP ScrollTrigger supaya trigger fire di posisi benar
    lenis.on('scroll', ScrollTrigger.update);

    // Sinkronkan Lenis RAF loop dengan GSAP ticker
    const raf = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Cleanup saat component unmount
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
    };
  }, []);

  return <>{children}</>;
}
