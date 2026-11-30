import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { RevealOnScroll, StaggerContainer, StaggerItem } from '../components/motion';
import ProductCard from '../components/ProductCard';
import { PRODUCTS, formatRupiah, getProductImagePath } from '../data/products';

// ============================================================
// HERO CAROUSEL: 1 produk representatif per kategori (5 slides)
// Format stacked cards: prev - center - next (visual coverflow)
// ============================================================
const HERO_SLIDES = [
  { productId: 'ID003', categoryLabel: 'ATASAN BATIK' },
  { productId: 'ID013', categoryLabel: 'ATASAN' },
  { productId: 'ID025', categoryLabel: 'SET TRADISIONAL' },
  { productId: 'ID031', categoryLabel: 'OUTER BATIK' },
  { productId: 'ID032', categoryLabel: 'BAWAHAN' },
];

// ============================================================
// SECTION "EMPAT MOTIF HIDUP"
// ============================================================
const MOTIF_TABS = [
  {
    key: 'sido-mukti',
    label: '01 · WARISAN SOLO',
    name: 'Sido Mukti',
    story:
      'Motif klasik Solo yang membawa harapan kebahagiaan dan kemakmuran. Pola geometris berulang menjadi penanda kehormatan dalam upacara pernikahan Jawa.',
    technique: 'Batik Cap',
    waktu: '21 Hari Pre-Order',
    material: 'Katun Premium',
    pairProductId: 'ID001',
  },
  {
    key: 'parang',
    label: '02 · KEBESARAN KERATON',
    name: 'Parang',
    story:
      'Garis diagonal yang tak pernah terputus melambangkan keteguhan langkah dan pantang menyerah. Dahulu dipakai para raja Mataram, kini hadir dalam siluet modern.',
    technique: 'Batik Cap',
    waktu: '21 Hari Pre-Order',
    material: 'Katun',
    pairProductId: 'ID011',
  },
  {
    key: 'buketan',
    label: '03 · BUKETAN PESISIR',
    name: 'Buketan Bunga',
    story:
      'Rangkaian bunga kontemporer dengan sentuhan warna pastel, cocok untuk acara kasual sampai jam kerja. Ringan dipakai dan mudah dipadu dengan atasan polos.',
    technique: 'Batik Cap',
    waktu: '21 Hari Pre-Order',
    material: 'Katun',
    pairProductId: 'ID003',
  },
  {
    key: 'encim',
    label: '04 · AKULTURASI ENCIM',
    name: 'Batik Encim',
    story:
      'Perpaduan budaya Tionghoa-Jawa dengan rangkaian bunga berwarna cerah. Ringan dan feminin, pas untuk rangkaian acara santai sampai pertemuan keluarga.',
    technique: 'Batik Printing',
    waktu: '21 Hari Pre-Order',
    material: 'Katun',
    pairProductId: 'ID031',
  },
];

// ============================================================
// KATEGORI UTAMA untuk section "Jelajahi Kategori"
// Pakai CATEGORY real dari data (bukan collection yang bhs Inggris)
// ============================================================
const KATEGORI_FEATURED = [
  {
    key: 'Atasan Batik',
    label: 'JELAJAHI KATEGORI',
    title: 'Atasan Batik',
    desc: 'Vest, blus aplikasi, dan outerwear ringan untuk ritme meja kerja hingga pertemuan santai.',
    bg: 'bg-warm-stone-1',
    pickId: 'ID007',
  },
  {
    key: 'Set Pakaian Tradisional',
    label: 'JELAJAHI KATEGORI',
    title: 'Set Tradisional',
    desc: 'Set kebaya dan rok untuk acara formal, kondangan, maupun pertemuan keluarga.',
    bg: 'bg-nyonya-rose',
    pickId: 'ID025',
  },
  {
    key: 'Outer Batik',
    label: 'JELAJAHI KATEGORI',
    title: 'Outer Batik',
    desc: 'Long vest dan outer panjang untuk layering elegant sehari-hari.',
    bg: 'bg-indigo-ink',
    pickId: 'ID031',
  },
];

const FEATURE_STRIP = [
  { icon: 'verified', title: 'Tiga tahap kontrol kualitas', sub: 'Pre-washing, re-drying, inspeksi SOP' },
  { icon: 'spa', title: 'Katun premium bernapas', sub: 'Nyaman untuk harian hingga acara panjang' },
  { icon: 'storefront', title: 'Tujuh showroom resmi', sub: 'Bintaro, Solo, Jakarta, Surabaya' },
  { icon: 'support_agent', title: 'Konsultasi via WhatsApp', sub: 'Terhubung langsung dengan tim BTA' },
];

const SHOWROOM_LIST = [
  { kota: 'Tangerang Selatan', lokasi: 'Showroom Bintaro', badge: 'KANTOR PUSAT' },
  { kota: 'Solo', lokasi: 'Showroom Solo', badge: 'KOTA ASAL' },
  { kota: 'Jakarta Selatan', lokasi: 'Metro & SOGO Pondok Indah', badge: 'MALL' },
  { kota: 'Jakarta Pusat', lokasi: 'Plaza Indonesia', badge: 'MALL' },
  { kota: 'Jakarta Pusat', lokasi: 'Grand Indonesia', badge: 'MALL' },
  { kota: 'Jakarta Pusat', lokasi: 'Sarinah Thamrin', badge: 'MALL' },
  { kota: 'Surabaya', lokasi: 'SOGO Tunjungan Plaza', badge: 'MALL' },
];

export default function Landing() {
  const newArrivals = PRODUCTS.slice(0, 4);

  // ============================================================
  // HERO CAROUSEL STATE
  // heroSlides = daftar 5 produk representatif (1 per kategori)
  //   dilengkapi image path dan data produk lengkap
  // ============================================================
  const heroSlides = HERO_SLIDES.map((slide) => {
    const product = PRODUCTS.find((p) => p.id === slide.productId);
    return {
      ...slide,
      product,
      image: product ? getProductImagePath(product) : null,
    };
  }).filter((slide) => slide.product);

  const [heroIndex, setHeroIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const total = heroSlides.length;

  const goToSlide = useCallback((idx) => {
    setHeroIndex(((idx % total) + total) % total);
  }, [total]);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % total);
    }, 4500);
    return () => clearInterval(timer);
  }, [total, isPaused]);

  // ===== MOTIF TAB =====
  const [motifIndex, setMotifIndex] = useState(0);
  const activeMotif = MOTIF_TABS[motifIndex];
  const motifProduct = PRODUCTS.find((p) => p.id === activeMotif.pairProductId);
  const motifImage = motifProduct ? getProductImagePath(motifProduct) : null;

  // ===== KATEGORI =====
  const kategoriWithImage = KATEGORI_FEATURED.map((kat) => {
    const pickProduct = PRODUCTS.find((p) => p.id === kat.pickId) ||
                        PRODUCTS.find((p) => p.category === kat.key);
    return {
      ...kat,
      image: pickProduct ? getProductImagePath(pickProduct) : null,
      count: PRODUCTS.filter((p) => p.category === kat.key).length,
      price: pickProduct ? pickProduct.price : null,
    };
  });

  return (
    <>
      {/* ========== HERO SECTION ========== */}
      <RevealOnScroll>
      <section className="relative overflow-hidden">
        <svg
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -right-20 top-6 h-64 w-64 lg:h-80 lg:w-80 text-indigo-ink opacity-5"
          aria-hidden="true"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <circle cx="200" cy="200" r="180" />
            <circle cx="200" cy="200" r="140" />
            <circle cx="200" cy="200" r="100" />
            <circle cx="200" cy="200" r="60" />
          </g>
        </svg>

        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md py-gutter-xl md:py-section-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-center">
            {/* KIRI: Text 7/12 */}
            <div className="lg:col-span-7 flex flex-col gap-gutter-md md:gap-gutter-lg order-2 lg:order-1">
              <span className="inline-flex self-start items-center gap-gutter-sm rounded-full bg-warm-stone-1 text-indigo-ink px-gutter-md py-gutter-xs font-label text-label-md">
                <span className="h-2 w-2 rounded-full bg-sogan-clay" aria-hidden="true" />
                <span>LINI KONTEMPORER · BATIK RIANA KESUMA</span>
              </span>

              <h1 className="font-display text-display-md-mobile md:text-display-md text-indigo-ink text-balance leading-[1.05]">
                Warisan Solo untuk perempuan <em className="italic text-biru-pesisir">modern Indonesia.</em>
              </h1>

              <p className="font-body text-body-md md:text-body-lg text-ink-muted max-w-xl text-pretty">
                Koleksi kebaya, outer, dan atasan batik kontemporer dari rumah batik Riana Kesuma Solo.
                Dibuat dengan tiga tahap kontrol kualitas sejak 1997 untuk perempuan usia 28 sampai 40 tahun.
              </p>

              <div className="flex flex-wrap items-center gap-gutter-md md:gap-gutter-lg pt-gutter-xs">
                <Link
                  to="/katalog"
                  className="inline-flex items-center justify-center rounded-full bg-indigo-ink text-paper-white px-gutter-lg md:px-gutter-xl py-gutter-md font-body text-body-sm font-medium transition-colors duration-state-change hover:bg-biru-pesisir"
                >
                  Jelajahi 33 koleksi
                </Link>
                <Link
                  to="/asisten"
                  className="font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
                >
                  Tanya asisten kurasi
                </Link>
              </div>

              <div className="w-full pt-gutter-lg mt-gutter-sm border-t border-warm-stone-1 grid grid-cols-3 gap-gutter-md md:gap-gutter-lg">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-display text-title-lg md:text-headline-sm text-indigo-ink tabular-nums">1997</span>
                  <span className="font-label text-label-md text-ink-muted">TAHUN BERDIRI</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-display text-title-lg md:text-headline-sm text-indigo-ink tabular-nums">33</span>
                  <span className="font-label text-label-md text-ink-muted">PRODUK EKSKLUSIF</span>
                </div>
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-display text-title-lg md:text-headline-sm text-indigo-ink tabular-nums">7</span>
                  <span className="font-label text-label-md text-ink-muted">SHOWROOM</span>
                </div>
              </div>
            </div>

            {/* KANAN: Stacked Cards Carousel 5/12 - UKURAN DIKECILIN */}
            <div
              className="lg:col-span-5 relative w-full order-1 lg:order-2 flex flex-col items-center gap-gutter-md"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <div
                className="relative w-full h-[420px] md:h-[460px] flex items-center justify-center"
                style={{ perspective: '1400px' }}
              >
                {/* Render SEMUA 5 slides - posisi berubah smooth via transform */}
                {heroSlides.map((slide, idx) => {
                  let diff = idx - heroIndex;
                  if (diff > total / 2) diff -= total;
                  if (diff < -total / 2) diff += total;

                  const isCenter = diff === 0;
                  const isPrev = diff === -1;
                  const isNext = diff === 1;
                  const isFar = Math.abs(diff) >= 2;

                  let tx = 0, ry = 0, scale = 1, opacity = 1, zIndex = 30;
                  if (isPrev) { tx = -72; ry = 16; scale = 0.72; opacity = 0.55; zIndex = 20; }
                  else if (isNext) { tx = 72; ry = -16; scale = 0.72; opacity = 0.55; zIndex = 20; }
                  else if (isFar) {
                    tx = diff > 0 ? 140 : -140;
                    ry = diff > 0 ? -28 : 28;
                    scale = 0.55;
                    opacity = 0;
                    zIndex = 10;
                  }

                  const baseStyle = {
                    width: 'min(240px, 80%)',
                    height: '400px',
                    transform: `translateX(${tx}%) rotateY(${ry}deg) scale(${scale})`,
                    opacity,
                    zIndex,
                    transition: 'transform 900ms cubic-bezier(0.25, 0.1, 0.25, 1), opacity 900ms ease-out',
                    transformStyle: 'preserve-3d',
                    willChange: 'transform',
                    animation: isCenter ? 'heroFloatY 6s ease-in-out infinite' : (isPrev || isNext) ? 'heroFloatY 7s ease-in-out infinite 0.4s' : 'none',
                  };

                  const className = `absolute rounded-md overflow-hidden shadow-[0_30px_60px_rgba(26,34,56,0.22)] ${isFar ? 'pointer-events-none' : ''} ${(isPrev || isNext) ? 'hidden sm:block cursor-pointer' : ''}`;

                  const cardInner = (
                    <>
                      <img
                        src={slide.image}
                        alt={slide.product.name}
                        className="h-full w-full object-cover object-top"
                        loading={isCenter ? 'eager' : 'lazy'}
                      />
                      {isCenter && (
                        <>
                          <div className="absolute top-4 left-4 inline-flex items-center gap-gutter-xs rounded-full bg-paper-white px-gutter-md py-gutter-xs shadow-md">
                            <span className="h-2 w-2 rounded-full bg-sogan-clay" aria-hidden="true" />
                            <span className="font-label text-label-md text-indigo-ink">{slide.categoryLabel}</span>
                          </div>
                          <div className="absolute inset-x-0 bottom-0 bg-indigo-ink/95 backdrop-blur-sm px-gutter-md py-gutter-sm md:py-gutter-md">
                            <div className="flex items-end justify-between gap-gutter-sm">
                              <div className="flex flex-col gap-[2px] min-w-0">
                                <span className="font-body text-body-sm font-medium text-paper-white line-clamp-1">
                                  {slide.product.name}
                                </span>
                                <span className="font-label text-label-md text-warm-stone-2 line-clamp-1">
                                  MOTIF {slide.product.motif.toUpperCase()}
                                </span>
                              </div>
                              <div className="flex flex-col items-end gap-[2px] shrink-0">
                                <span className="font-label text-label-md text-warm-stone-2">MULAI</span>
                                <span className="font-headline text-title-sm text-paper-white tabular-nums">
                                  {formatRupiah(slide.product.price)}
                                </span>
                              </div>
                            </div>
                          </div>
                        </>
                      )}
                    </>
                  );

                  if (isCenter) {
                    return (
                      <Link
                        key={slide.productId}
                        to={`/produk/${slide.product.slug}`}
                        className={className}
                        style={baseStyle}
                      >
                        {cardInner}
                      </Link>
                    );
                  }

                  return (
                    <button
                      key={slide.productId}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      aria-label={`Lihat ${slide.categoryLabel}`}
                      aria-hidden={isFar}
                      tabIndex={isFar ? -1 : 0}
                      className={className}
                      style={baseStyle}
                    >
                      {cardInner}
                    </button>
                  );
                })}
              </div>

              {/* Dots navigation (selalu clickable) */}
              <div className="flex items-center gap-gutter-md pt-gutter-xs">
                <div className="flex items-center gap-gutter-sm">
                  {heroSlides.map((slide, idx) => (
                    <button
                      key={slide.productId}
                      type="button"
                      onClick={() => goToSlide(idx)}
                      aria-label={`Lihat ${slide.categoryLabel}`}
                      aria-current={idx === heroIndex}
                      className={`h-2 rounded-full transition-all duration-state-change ${
                        idx === heroIndex ? 'w-7 bg-indigo-ink' : 'w-2 bg-warm-stone-2 hover:bg-indigo-ink/60'
                      }`}
                    />
                  ))}
                </div>
                <span className="font-label text-label-md text-ink-muted tabular-nums">
                  {String(heroIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* ========== FEATURE STRIP ========== */}
      <RevealOnScroll>
      <section className="bg-warm-stone-1 py-gutter-lg md:py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg">
          {FEATURE_STRIP.map((feat) => (
            <div key={feat.title} className="flex items-start gap-gutter-md">
              <span className="material-symbols-outlined text-title-md text-indigo-ink shrink-0" aria-hidden="true">
                {feat.icon}
              </span>
              <div className="flex flex-col min-w-0">
                <span className="font-body text-caption font-medium text-indigo-ink">{feat.title}</span>
                <span className="font-body text-label-md text-ink-muted">{feat.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
      </RevealOnScroll>

      {/* ========== JELAJAHI KATEGORI (ex-Padu Padan Harian) ========== */}
      <RevealOnScroll>
      <section className="py-section-md lg:py-section-lg">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-md text-sogan-clay-text">JELAJAHI KATEGORI</span>
              <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink text-balance">
                Dari atasan harian, kebaya acara, sampai outer layer.
              </h2>
            </div>
            <Link
              to="/katalog"
              className="self-start md:self-auto shrink-0 font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
            >
              Lihat semua kategori
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch">
            {kategoriWithImage.map((col) => (
              <Link
                key={col.key}
                to={`/katalog?kategori=${encodeURIComponent(col.key)}`}
                className="group flex flex-col rounded-sm border border-warm-stone-1 bg-paper-white overflow-hidden transition-shadow duration-state-change hover:shadow-[0_10px_30px_rgba(26,34,56,0.08)]"
              >
                <div className={`relative aspect-[4/5] ${col.bg} overflow-hidden`}>
                  {col.image && (
                    <img
                      src={col.image}
                      alt={`Kategori ${col.title}`}
                      loading="lazy"
                      className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-surface-enter"
                    />
                  )}
                  <span className="absolute top-4 left-4 rounded-full bg-paper-white px-gutter-md py-gutter-xs font-label text-label-md text-indigo-ink">
                    {col.count} PRODUK
                  </span>
                </div>
                <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-sogan-clay-text">{col.label}</span>
                    <h3 className="font-headline text-title-md text-indigo-ink">{col.title}</h3>
                    <p className="font-body text-body-sm text-ink-muted">{col.desc}</p>
                  </div>
                  {col.price && (
                    <span className="font-label text-label-md text-sogan-clay-text tabular-nums">
                      Mulai {formatRupiah(col.price)}
                    </span>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* ========== PRODUK PILIHAN MINGGU INI ========== */}
      <RevealOnScroll>
      <section className="pb-section-md lg:pb-section-lg">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex items-end justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-sm-mobile md:text-headline-md text-indigo-ink">
              Produk <em className="italic text-biru-pesisir">pilihan</em> minggu ini
            </h2>
            <Link
              to="/katalog"
              className="shrink-0 font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
            >
              Lihat 33 produk
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} showFavorite imageHeight="h-72 md:h-80" />
            ))}
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* ========== EMPAT MOTIF HIDUP ========== */}
      {/* Subtle fade-in saat section masuk viewport via Motion library */}
      <section className="bg-warm-stone-1 py-section-md lg:py-section-lg">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-start">
            <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-sogan-clay-text">ARSIP MOTIF · WARISAN JAWA</span>
                <h2 className="font-headline text-headline-md-mobile md:text-headline-md lg:text-headline-lg text-indigo-ink text-balance">
                  Empat motif hidup yang bernapas di <em className="italic text-biru-pesisir">kain kami.</em>
                </h2>
                <p className="font-body text-body-md text-ink-muted max-w-xl">
                  Setiap motif punya cerita, teknik, dan siluet pasangannya sendiri. Pilih salah satu untuk menyelami
                  filosofi di balik cap tangan perajin Solo.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm md:gap-gutter-md">
                {MOTIF_TABS.map((motif, idx) => {
                  const isActive = idx === motifIndex;
                  return (
                    <button
                      key={motif.key}
                      type="button"
                      onClick={() => setMotifIndex(idx)}
                      aria-pressed={isActive}
                      className={`text-left rounded-sm border px-gutter-md md:px-gutter-lg py-gutter-md flex flex-col gap-gutter-xs transition-all duration-state-change ${
                        isActive
                          ? 'bg-indigo-ink border-indigo-ink text-paper-white shadow-[0_16px_32px_rgba(26,34,56,0.18)]'
                          : 'bg-paper-white border-warm-stone-2/40 text-indigo-ink hover:border-indigo-ink'
                      }`}
                    >
                      <span
                        className={`font-label text-label-md ${
                          isActive ? 'text-nyonya-rose' : 'text-sogan-clay-text'
                        }`}
                      >
                        {motif.label}
                      </span>
                      <span className="font-headline text-title-sm md:text-title-md">{motif.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-gutter-md">
                <p
                  key={activeMotif.key}
                  className="font-body text-body-md text-ink-muted"
                  style={{ animation: 'fadeInMotif 450ms ease-out' }}
                >
                  {activeMotif.story}
                </p>

                <div className="pt-gutter-md border-t border-warm-stone-2/50 grid grid-cols-3 gap-gutter-sm md:gap-gutter-md">
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-sogan-clay-text">TEKNIK</span>
                    <span className="font-body text-body-sm text-indigo-ink">{activeMotif.technique}</span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-sogan-clay-text">WAKTU BUAT</span>
                    <span className="font-body text-body-sm text-indigo-ink">{activeMotif.waktu}</span>
                  </div>
                  <div className="flex flex-col gap-gutter-xs">
                    <span className="font-label text-label-md text-sogan-clay-text">MATERIAL</span>
                    <span className="font-body text-body-sm text-indigo-ink">{activeMotif.material}</span>
                  </div>
                </div>

                <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md md:gap-gutter-lg">
                  {motifProduct && (
                    <Link
                      to={`/produk/${motifProduct.slug}`}
                      className="inline-flex items-center justify-center rounded-full bg-indigo-ink text-paper-white px-gutter-lg md:px-gutter-xl py-gutter-md font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors"
                    >
                      Jelajahi {motifProduct.name}
                    </Link>
                  )}
                  <Link
                    to="/cerita"
                    className="font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
                  >
                    Baca jurnal motif
                  </Link>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 relative w-full">
              <div className="relative w-full max-w-sm mx-auto aspect-[3/4]">
                {motifImage && motifProduct && (
                  <div
                    key={activeMotif.key}
                    className="absolute inset-0 rounded-md overflow-hidden shadow-[0_30px_60px_rgba(26,34,56,0.22)]"
                    style={{ animation: 'fadeInMotif 500ms ease-out' }}
                  >
                    <img
                      src={motifImage}
                      alt={motifProduct.name}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                )}

                <div className="absolute -top-3 -right-3 md:-top-5 md:-right-5 z-10 h-14 w-14 md:h-16 md:w-16 rounded-md bg-paper-white shadow-md flex items-center justify-center">
                  <svg viewBox="0 0 48 48" className="h-7 w-7 md:h-8 md:w-8 text-indigo-ink" fill="none" stroke="currentColor" strokeWidth="1.2">
                    <circle cx="24" cy="24" r="20" />
                    <circle cx="24" cy="24" r="14" />
                    <circle cx="24" cy="24" r="8" />
                  </svg>
                </div>

                {motifProduct && (
                  <div
                    key={`card-${activeMotif.key}`}
                    className="absolute -bottom-5 left-4 right-4 md:left-6 md:right-auto md:max-w-[85%] z-20 bg-paper-white rounded-sm p-gutter-md shadow-[0_16px_32px_rgba(26,34,56,0.2)]"
                    style={{ animation: 'fadeInMotif 500ms ease-out' }}
                  >
                    <span className="font-label text-label-md text-sogan-clay-text">KOLEKSI PASANGAN</span>
                    <h3 className="font-headline text-title-sm text-indigo-ink mt-gutter-xs line-clamp-1">
                      {motifProduct.name}
                    </h3>
                    <div className="flex items-center gap-gutter-sm mt-gutter-xs">
                      <span className="font-headline text-body-md font-medium text-biru-pesisir tabular-nums">
                        {formatRupiah(motifProduct.price)}
                      </span>
                      <span className="font-body text-label-md text-ink-muted line-clamp-1">Motif {activeMotif.name}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ========== FILOSOFI ========== */}
      <RevealOnScroll>
      <section className="py-section-md lg:py-section-lg">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-center">
            <div className="lg:col-span-7 flex flex-col gap-gutter-md md:gap-gutter-lg">
              <span className="font-label text-label-md text-sogan-clay-text">FILOSOFI</span>
              <h2 className="font-headline text-headline-md-mobile md:text-headline-md lg:text-headline-lg text-indigo-ink text-balance">
                Batik untuk hari ini, bukan hanya untuk <em className="italic text-biru-pesisir">kondangan.</em>
              </h2>
              <p className="font-body text-body-md md:text-body-lg text-ink-muted max-w-prose text-pretty">
                Batik Tjah Ayoe hadir sebagai lini kontemporer dari Batik Riana Kesuma yang berdiri di Solo sejak 1997.
                Kami mengerjakan motif Parang, Buketan, Sido Mukti, dan Encim dengan teknik batik cap serta kombinasi,
                kemudian menyulamnya menjadi pakaian yang relevan untuk perempuan usia 28 sampai 40 tahun di kota.
              </p>
              <p className="font-body text-body-md text-ink-muted max-w-prose">
                Kami percaya batik berhak hidup di lemari sehari-hari, bukan hanya tergantung menunggu undangan.
              </p>
              <Link
                to="/tentang"
                className="self-start font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
              >
                Baca cerita Batik Riana Kesuma
              </Link>
            </div>

            <div className="lg:col-span-5 relative rounded-sm bg-warm-stone-1 p-gutter-lg md:p-gutter-xl">
              <span className="material-symbols-outlined text-headline-md text-sogan-clay-text opacity-60 mb-gutter-sm" aria-hidden="true">
                format_quote
              </span>
              <blockquote className="font-display italic text-title-md md:text-title-lg text-indigo-ink leading-snug mb-gutter-lg">
                &ldquo;Setiap helai batik yang kami buat harus bisa masuk ke ruang kerja, pertemuan santai, maupun momen keluarga.&rdquo;
              </blockquote>
              <div className="flex items-center gap-gutter-md">
                <div className="h-10 w-10 md:h-12 md:w-12 rounded-full bg-nyonya-rose flex items-center justify-center font-display text-body-md text-indigo-ink">
                  RK
                </div>
                <div className="flex flex-col">
                  <span className="font-body text-body-sm font-medium text-indigo-ink">Rumah Batik Riana Kesuma</span>
                  <span className="font-body text-label-md text-ink-muted">Solo, est. 1997</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* ========== SHOWROOM & OUTLET ========== */}
      <RevealOnScroll>
      <section className="bg-indigo-ink py-section-md lg:py-section-lg text-paper-white">
        <div className="max-w-7xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-2xl">
              <span className="font-label text-label-md text-nyonya-rose">SHOWROOM & OUTLET RESMI</span>
              <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-paper-white text-balance">
                Hadir di tujuh titik, dari Bintaro sampai Surabaya.
              </h2>
            </div>
            <a
              href="https://wa.me/6287809500700"
              target="_blank"
              rel="noreferrer"
              className="self-start md:self-auto shrink-0 inline-flex items-center gap-gutter-sm rounded-full bg-paper-white text-indigo-ink px-gutter-lg py-gutter-sm font-body text-body-sm font-medium hover:bg-nyonya-rose transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                chat
              </span>
              <span>Hubungi via WhatsApp</span>
            </a>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
            {SHOWROOM_LIST.map((outlet) => (
              <div
                key={outlet.lokasi}
                className="rounded-sm border border-ink-muted bg-indigo-ink p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-xs hover:border-nyonya-rose transition-colors"
              >
                <span className="font-label text-label-md text-nyonya-rose">{outlet.badge}</span>
                <h3 className="font-headline text-title-sm text-paper-white">{outlet.lokasi}</h3>
                <span className="font-body text-body-sm text-warm-stone-2">{outlet.kota}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* ========== CTA ASISTEN AI ========== */}
      <RevealOnScroll>
      <section className="py-section-md lg:py-section-lg">
        <div className="max-w-6xl mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md">
          <div className="rounded-lg bg-warm-stone-1 p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
            <div className="flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-label text-label-md text-sogan-clay-text">ASISTEN KURASI</span>
              <h2 className="font-headline text-title-lg md:text-headline-sm text-indigo-ink text-balance">
                Bingung memilih? Tanya asisten AI kami.
              </h2>
              <p className="font-body text-body-sm md:text-body-md text-ink-muted">
                Cari produk berdasarkan budget, acara, bahan, atau rekomendasi alternatif ketika stok sedang kosong.
              </p>
            </div>
            <Link
              to="/asisten"
              className="self-start md:self-auto shrink-0 inline-flex items-center gap-gutter-sm rounded-full bg-indigo-ink text-paper-white px-gutter-lg md:px-gutter-xl py-gutter-md font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors"
            >
              <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                auto_awesome
              </span>
              <span>Mulai konsultasi</span>
            </Link>
          </div>
        </div>
      </section>
      </RevealOnScroll>
    </>
  );
}
