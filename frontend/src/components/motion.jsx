// src/components/motion.jsx
//
// Koleksi helper component berbasis Motion (framer-motion) untuk
// scroll-triggered animations yang ringan. Dipakai di berbagai halaman
// untuk fade-in konten saat masuk viewport, stagger animasi kartu produk,
// dan parallax image hero.
//
// Design principle: subtle, premium, tidak berlebihan. Durasi 0.6-0.9s,
// easing cubic-bezier yang smooth (expo out / custom), initial transform
// kecil (20-40px) supaya tidak jerky.

import { motion } from 'motion/react';

// ============================================================
// REVEAL ON SCROLL - fade-in + translate-up saat masuk viewport
// Usage: <RevealOnScroll><div>Konten</div></RevealOnScroll>
// Props optional: delay, y, duration, once
// ============================================================
export function RevealOnScroll({
  children,
  delay = 0,
  y = 32,
  duration = 0.7,
  once = true,
  className = '',
  as = 'div',
}) {
  const MotionComponent = motion[as] || motion.div;

  return (
    <MotionComponent
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once, amount: 0.15 }}
      transition={{
        duration,
        delay,
        ease: [0.2, 0.65, 0.3, 0.9], // custom cubic-bezier (smooth premium)
      }}
      className={className}
    >
      {children}
    </MotionComponent>
  );
}

// ============================================================
// STAGGER CONTAINER + STAGGER ITEM
// Dipakai untuk grid produk: tiap item muncul satu per satu dengan jeda
// Usage:
// <StaggerContainer><StaggerItem>...</StaggerItem><StaggerItem>...</StaggerItem></StaggerContainer>
// ============================================================
export function StaggerContainer({ children, stagger = 0.08, className = '' }) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.1 }}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({ children, y = 24, className = '' }) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.6,
            ease: [0.2, 0.65, 0.3, 0.9],
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================================
// FADE IN - simple fade-in tanpa translate
// Dipakai untuk hero text / badge yang muncul on-mount tanpa scroll
// ============================================================
export function FadeIn({ children, delay = 0, duration = 0.8, className = '' }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay, duration, ease: 'easeOut' }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ============================================================
// SLIDE IN - slide dari kiri/kanan saat masuk viewport
// Dipakai untuk alternating layout (zig-zag editorial)
// ============================================================
export function SlideIn({ children, from = 'left', delay = 0, className = '' }) {
  const x = from === 'left' ? -40 : 40;
  return (
    <motion.div
      initial={{ opacity: 0, x }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: 0.8,
        delay,
        ease: [0.2, 0.65, 0.3, 0.9],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
