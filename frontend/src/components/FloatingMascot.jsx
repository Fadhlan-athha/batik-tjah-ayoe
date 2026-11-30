// src/components/FloatingMascot.jsx
//
// Floating mascot widget untuk Asisten AI - muncul di pojok bawah kanan
// di semua halaman kecuali /asisten itu sendiri (biar ga self-reference).
//
// REVISI v2 - DESIGN DECISIONS:
// - PURE MASCOT, tanpa background circle/border/shape apapun
// - Size diperbesar: 128px desktop, 104px mobile (significant lebih terlihat)
// - Drop-shadow filter di image untuk depth feeling (bukan box shadow)
//
// ANIMATION SYSTEM (multi-layer interaktif):
// 1. Idle breathing: scale 1 ↔ 1.03 (4.2s loop, organic rhythm)
// 2. Floating: Y translate ±8px (3.5s loop, asymmetric untuk tidak kaku)
// 3. Subtle tilt: rotate -1.5° ↔ 1.5° (6s loop, slow sway)
// 4. Periodic WAVE: setiap 8 detik maskot ngayun hello (3 cycles rotate, say hi)
// 5. Entrance: bounce in dari bawah dengan spring physics
// 6. Hover: scale up 110% + wiggle random tilt
// 7. Press: scale down 95% (tactile feedback)
// 8. Sparkle particles: 3 titik emas muncul random di sekitar maskot (12s cycle)

import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';

// Rotating messages - konteks spesifik produk BTA
const MASCOT_MESSAGES = [
  'Halo! Butuh rekomendasi outfit batik?',
  'Cari produk sesuai budget? Tanya aku',
  'Mau cek stok ready atau PO 21 hari?',
  'Bingung pilih motif? Aku bantuin!',
  '33 produk siap dicari sesuai kebutuhanmu',
  'Mau tahu size chart dalam cm? Chat aku',
];

// Whitelist halaman yang menampilkan mascot — hanya 5 halaman di navbar:
// Beranda, Katalog, Koleksi, Cerita, Tentang.
// Halaman lain (DetailProduk, Keranjang, Asisten, Checkout, Sukses) TIDAK menampilkan
// supaya mascot tidak muncul di flow transactional atau self-reference di /asisten.
const NAVBAR_PATHS = ['/', '/katalog', '/koleksi', '/cerita', '/tentang'];

export default function FloatingMascot() {
  const location = useLocation();
  const [showBubble, setShowBubble] = useState(false);
  const [currentMsg, setCurrentMsg] = useState(0);
  const [bubbleDismissed, setBubbleDismissed] = useState(false);
  const [isWaving, setIsWaving] = useState(false);

  // Hanya render mascot di 5 halaman yang ada di navbar
  const isOnNavbarPage = NAVBAR_PATHS.includes(location.pathname);

  // Rotate message setiap kali path berubah
  useEffect(() => {
    const randomIdx = Math.floor(Math.random() * MASCOT_MESSAGES.length);
    setCurrentMsg(randomIdx);
    setBubbleDismissed(false);
  }, [location.pathname]);

  // Delay munculin bubble 3s setelah mount/navigate
  useEffect(() => {
    if (!isOnNavbarPage || bubbleDismissed) {
      setShowBubble(false);
      return;
    }
    const timer = setTimeout(() => setShowBubble(true), 3000);
    return () => clearTimeout(timer);
  }, [location.pathname, isOnNavbarPage, bubbleDismissed]);

  // Auto-hide bubble setelah 10 detik
  useEffect(() => {
    if (!showBubble) return;
    const timer = setTimeout(() => setShowBubble(false), 10000);
    return () => clearTimeout(timer);
  }, [showBubble]);

  // Periodic WAVE: tiap 8 detik maskot melakukan gesture menyapa (3s animasi)
  // Ini attention-getter paling natural tanpa visual addition seperti ring/dot
  useEffect(() => {
    if (!isOnNavbarPage) return;
    const interval = setInterval(() => {
      setIsWaving(true);
      setTimeout(() => setIsWaving(false), 2800);
    }, 8000);
    return () => clearInterval(interval);
  }, [isOnNavbarPage]);

  // Early return: jangan render mascot kalau bukan di halaman navbar
  // (Asisten/DetailProduk/Keranjang dll → return null, mascot tidak muncul)
  if (!isOnNavbarPage) return null;

  const handleDismissBubble = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setShowBubble(false);
    setBubbleDismissed(true);
  };

  return (
    <div
      className="fixed bottom-3 right-0 md:bottom-4 md:right-1 z-50 flex flex-col items-end gap-2 pointer-events-none"
      aria-live="polite"
    >
      {/* ============================================================
          SPEECH BUBBLE - rounded speech card dengan tail ke mascot
          ============================================================ */}
      <AnimatePresence>
        {showBubble && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.4, ease: [0.2, 0.65, 0.3, 0.9] }}
            className="pointer-events-auto relative max-w-[240px] rounded-2xl rounded-br-sm bg-paper-white shadow-[0_12px_32px_rgba(26,34,56,0.18)] border border-warm-stone-1 px-4 py-3 pr-8 mr-4"
          >
            <button
              type="button"
              onClick={handleDismissBubble}
              aria-label="Tutup pesan asisten"
              className="absolute top-1.5 right-1.5 h-5 w-5 rounded-full flex items-center justify-center text-ink-muted hover:text-indigo-ink hover:bg-warm-stone-1 transition-colors"
            >
              <svg viewBox="0 0 12 12" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="M3 3L9 9M9 3L3 9" strokeLinecap="round" />
              </svg>
            </button>

            <Link to="/asisten" className="block">
              <span className="font-label text-[10px] text-sogan-clay-text tracking-wider font-medium block mb-1">
                ASISTEN AYOE
              </span>
              <p className="font-body text-caption text-indigo-ink leading-snug">
                {MASCOT_MESSAGES[currentMsg]}
              </p>
              <span className="inline-flex items-center gap-1 mt-2 font-body text-[11px] text-biru-pesisir font-medium">
                Chat sekarang <span aria-hidden="true">→</span>
              </span>
            </Link>

            {/* Speech bubble tail pointing to mascot (positioned for larger mascot h-36→h-52) */}
            <div className="absolute -bottom-2 right-16 md:right-20 w-4 h-4 bg-paper-white border-r border-b border-warm-stone-1 transform rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============================================================
          MASCOT BUTTON - pure image dengan multi-layer animation
          Tidak ada background circle/border, pakai filter drop-shadow
          untuk depth feeling.
          ============================================================ */}
      <motion.div
        initial={{ opacity: 0, y: 60, scale: 0.5 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          type: 'spring',
          stiffness: 260,
          damping: 18,
          delay: 0.8,
        }}
        className="pointer-events-auto"
      >
        <Link
          to="/asisten"
          aria-label="Buka Asisten AI Batik Tjah Ayoe"
          className="group relative block"
        >
          {/* Sparkle particles - small dots yang muncul random di sekitar maskot */}
          {/* Posisi relatif ke container mascot, animasi via CSS keyframes */}
          <span
            className="absolute -top-2 -left-2 w-2 h-2 rounded-full bg-sogan-clay animate-mascot-sparkle-1 pointer-events-none"
            aria-hidden="true"
          />
          <span
            className="absolute top-4 -right-3 w-1.5 h-1.5 rounded-full bg-nyonya-rose animate-mascot-sparkle-2 pointer-events-none"
            aria-hidden="true"
          />
          <span
            className="absolute -bottom-1 left-2 w-1.5 h-1.5 rounded-full bg-biru-pesisir animate-mascot-sparkle-3 pointer-events-none"
            aria-hidden="true"
          />

          {/* Main mascot - animasi di-combine via class + inline framer motion */}
          <motion.div
            className="animate-mascot-breathe"
            whileHover={{
              scale: 1.12,
              rotate: [0, -6, 6, -4, 4, 0], // wiggle on hover
              transition: { duration: 0.6, ease: 'easeInOut' },
            }}
            whileTap={{ scale: 0.95 }}
            animate={
              isWaving
                ? {
                    // WAVE gesture: say hi animation
                    rotate: [0, -12, 10, -8, 6, -4, 2, 0],
                    y: [0, -4, -2, -3, -1, 0],
                    transition: { duration: 2.8, ease: 'easeInOut' },
                  }
                : {}
            }
          >
            <img
              src="/images/maskot/maskot.png"
              alt="Asisten Ayoe"
              className="h-36 w-36 md:h-44 md:w-44 lg:h-52 lg:w-52 object-contain animate-mascot-float select-none"
              style={{
                filter: 'drop-shadow(0 10px 20px rgba(26, 34, 56, 0.28))',
              }}
              loading="eager"
              draggable="false"
            />
          </motion.div>
        </Link>
      </motion.div>
    </div>
  );
}
