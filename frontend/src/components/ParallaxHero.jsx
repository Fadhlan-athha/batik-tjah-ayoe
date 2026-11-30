// src/components/ParallaxHero.jsx
//
// Komponen wrapper untuk efek parallax scroll pada hero image/section.
// Menggunakan GSAP + ScrollTrigger (sudah diregister global di SmoothScroll).
// Elemen bergerak lebih lambat dari scroll = ilusi depth/kedalaman.
//
// Usage:
// <ParallaxHero speed={0.3}>
//   <img src="hero.jpg" />
// </ParallaxHero>
//
// Props:
// - speed: 0.1 (subtle) sampai 0.8 (dramatic). Default 0.3
// - scale: zoom-in effect saat scroll (optional). Default 1 (tanpa zoom)

import { useEffect, useRef } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export default function ParallaxHero({ children, speed = 0.3, scale = 1, className = '' }) {
  const containerRef = useRef(null);
  const innerRef = useRef(null);

  useEffect(() => {
    // Respect reduced-motion user preference
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const inner = innerRef.current;
    if (!inner) return;

    // Animate: child element bergerak -translate speed*distance saat section discroll
    // start: ketika top section masuk viewport bottom
    // end: ketika bottom section keluar viewport top
    const ctx = gsap.context(() => {
      const anim = gsap.to(inner, {
        yPercent: -speed * 100,
        scale,
        ease: 'none',
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true, // bind ke scroll position, bukan auto-play
        },
      });

      return () => {
        if (anim.scrollTrigger) anim.scrollTrigger.kill();
        anim.kill();
      };
    }, containerRef);

    return () => ctx.revert();
  }, [speed, scale]);

  return (
    <div ref={containerRef} className={`overflow-hidden ${className}`}>
      <div ref={innerRef} className="will-change-transform">
        {children}
      </div>
    </div>
  );
}
