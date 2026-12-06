import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RevealOnScroll } from '../components/motion';
import { PRODUCTS, getProductImagePath } from '../data/products';

const STATS = [
  {
    value: '1997',
    label: 'Rumah Batik Berdiri',
    context: 'Awal Batik Riana Kesuma di kota Solo, Jawa Tengah.',
  },
  {
    value: '2018',
    label: 'Lini Tjah Ayoe Lahir',
    context: 'Peluncuran lini kontemporer untuk perempuan masa kini.',
  },
  {
    value: '33',
    label: 'Produk Katalog Aktif',
    context: 'Terbagi dalam lima koleksi dan lima kategori pakaian.',
  },
  {
    value: '7',
    label: 'Showroom Resmi',
    context: 'Tersebar di Bintaro, Solo, Jakarta, dan Surabaya.',
  },
];

// ============================================================
// PRINSIP KAMI - 3 Tahap Kontrol Kualitas (interaktif tab)
// ============================================================
const PRINSIP_TABS = [
  {
    step: '01',
    title: 'Pre-Washing',
    headline: 'Dicuci awal supaya warna tidak luntur.',
    detail:
      'Setiap helai kain batik direndam dan dicuci awal sebelum masuk ke penjahitan. Proses ini memastikan sisa pewarna lepas dari kain, sehingga ketika sampai di tangan Anda, warna batik tetap stabil pada pencucian pertama di rumah.',
    icon: 'water_drop',
  },
  {
    step: '02',
    title: 'Pengeringan Ulang',
    headline: 'Tekstur dan serat kembali stabil.',
    detail:
      'Setelah pre-washing, kain dikeringkan ulang dengan cara yang tidak merusak serat. Tujuannya menyesuaikan tekstur kain supaya tidak menyusut atau berubah bentuk setelah dijahit. Hasilnya: pakaian jadi sesuai ukuran, bahkan setelah dicuci beberapa kali.',
    icon: 'air',
  },
  {
    step: '03',
    title: 'Inspeksi Akhir',
    headline: 'Kontrol kualitas sesuai SOP Riana Kesuma.',
    detail:
      'Sebelum dikemas, setiap produk melewati inspeksi akhir untuk memeriksa jahitan, warna, dan kerapian motif. Prosedur ini mengikuti SOP yang sama dengan rumah batik induk Batik Riana Kesuma di Solo, yang sudah dipakai sejak 1997.',
    icon: 'verified',
  },
];

// ============================================================
// SHOWROOM & OUTLET RESMI - 7 lokasi
// ============================================================
const SHOWROOM = [
  {
    kota: 'Tangerang Selatan',
    lokasi: 'Showroom Bintaro',
    badge: 'KANTOR PUSAT',
    desc: 'Pusat operasional dan showroom utama Batik Tjah Ayoe untuk wilayah Jabodetabek.',
  },
  {
    kota: 'Solo',
    lokasi: 'Showroom Solo',
    badge: 'KOTA ASAL',
    desc: 'Rumah produksi dan showroom awal Batik Riana Kesuma, berdiri sejak 1997.',
  },
  {
    kota: 'Jakarta Selatan',
    lokasi: 'Metro & SOGO Pondok Indah',
    badge: 'MALL',
    desc: 'Dua gerai di pusat perbelanjaan premium Jakarta Selatan.',
  },
  {
    kota: 'Jakarta Pusat',
    lokasi: 'Plaza Indonesia',
    badge: 'MALL',
    desc: 'Gerai di mall landmark Jakarta Pusat untuk koleksi eksklusif.',
  },
  {
    kota: 'Jakarta Pusat',
    lokasi: 'Grand Indonesia',
    badge: 'MALL',
    desc: 'Gerai di salah satu mall terbesar Indonesia.',
  },
  {
    kota: 'Jakarta Pusat',
    lokasi: 'Sarinah Thamrin',
    badge: 'MALL',
    desc: 'Gerai di pionir mall Indonesia yang fokus pada produk lokal.',
  },
  {
    kota: 'Surabaya',
    lokasi: 'SOGO Tunjungan Plaza',
    badge: 'MALL',
    desc: 'Satu-satunya gerai di luar Jabodetabek dan Solo, untuk wilayah Jawa Timur.',
  },
];

export default function About() {
  const [prinsipIndex, setPrinsipIndex] = useState(0);
  const activePrinsip = PRINSIP_TABS[prinsipIndex];

  // State & ref untuk carousel showroom interaktif (desktop drag + mobile swipe + dot indicator)
  const showroomRef = useRef(null);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollLeftRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);
  const [activeShowroom, setActiveShowroom] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateShowroomScrollState = useCallback(() => {
    const el = showroomRef.current;
    if (!el) return;

    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 8);
    setCanScrollRight(el.scrollLeft < maxScroll - 8);

    if (el.scrollLeft >= maxScroll - 12) {
      setActiveShowroom(SHOWROOM.length - 1);
      return;
    }

    const paddingLeft = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    const currentPos = el.scrollLeft + paddingLeft;
    let closestIdx = 0;
    let minDistance = Infinity;

    Array.from(el.children).forEach((child, idx) => {
      const distance = Math.abs(child.offsetLeft - currentPos);
      if (distance < minDistance) {
        minDistance = distance;
        closestIdx = idx;
      }
    });

    setActiveShowroom(closestIdx);
  }, []);

  useEffect(() => {
    updateShowroomScrollState();
    window.addEventListener('resize', updateShowroomScrollState);
    return () => window.removeEventListener('resize', updateShowroomScrollState);
  }, [updateShowroomScrollState]);

  const scrollToShowroom = (index) => {
    const el = showroomRef.current;
    if (!el) return;
    const targetIdx = Math.max(0, Math.min(SHOWROOM.length - 1, index));
    const card = el.children[targetIdx];
    if (!card) return;

    const paddingLeft = parseFloat(getComputedStyle(el).paddingLeft) || 0;
    el.scrollTo({
      left: card.offsetLeft - paddingLeft,
      behavior: 'smooth',
    });
    setActiveShowroom(targetIdx);
  };

  const handleMouseDown = (e) => {
    if (e.button !== 0 || !showroomRef.current) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    setIsDragging(true);
    dragStartXRef.current = e.pageX - showroomRef.current.offsetLeft;
    dragStartScrollLeftRef.current = showroomRef.current.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || !showroomRef.current) return;
    e.preventDefault();
    const x = e.pageX - showroomRef.current.offsetLeft;
    const delta = x - dragStartXRef.current;
    if (Math.abs(delta) > 4) {
      hasDraggedRef.current = true;
    }
    showroomRef.current.scrollLeft = dragStartScrollLeftRef.current - delta * 1.25;
  };

  const handleMouseUpOrLeave = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);
    updateShowroomScrollState();
  };

  const workshopImageProduct = PRODUCTS.find((p) => p.id === 'ID017');
  const workshopImage = workshopImageProduct ? getProductImagePath(workshopImageProduct) : null;

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md">
      {/* ===== Breadcrumb ===== */}
      <nav aria-label="Breadcrumb" className="pt-gutter-xl">
        <span className="font-label text-label-md text-ink-muted">
          <Link to="/" className="hover:text-indigo-ink">
            Beranda
          </Link>{' '}
          /{' '}
          <span className="text-indigo-ink">Tentang Kami</span>
        </span>
      </nav>

      {/* ===== HERO SECTION ===== */}
      <RevealOnScroll>
        <section className="pt-gutter-xl pb-section-md">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-end">
            <div className="lg:col-span-8 flex flex-col gap-gutter-md">
              <span className="font-label text-label-md text-sogan-clay-text">
                TENTANG BATIK TJAH AYOE
              </span>
              <h1 className="font-display text-display-md-mobile md:text-display-lg text-indigo-ink text-balance leading-[1.05]">
                Kami percaya batik <em className="italic text-biru-pesisir">terlalu hidup</em> untuk
                hanya tergantung di lemari.
              </h1>
            </div>
            <p className="lg:col-span-4 font-body text-body-md md:text-body-lg text-ink-muted max-w-md text-pretty">
              Batik Tjah Ayoe adalah lini kontemporer dari rumah batik Riana Kesuma yang berdiri di
              Solo sejak 1997. Dirancang untuk perempuan usia 28 sampai 40 tahun yang memakai
              warisan Solo di meja kerja, acara keluarga, dan hari-hari biasa.
            </p>
          </div>
        </section>
      </RevealOnScroll>

      {/* ===== TIMELINE PERJALANAN ===== */}
      <section className="pb-section-md lg:pb-section-lg">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md border-t border-warm-stone-1 pt-section-md">
            <div className="flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-label text-label-md text-sogan-clay-text">
                PERJALANAN KAMI
              </span>
              <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink text-balance leading-tight">
                Dari rumah batik <em className="italic text-biru-pesisir">Solo</em> sampai layar Anda.
              </h2>
            </div>
            <p className="font-body text-body-sm text-ink-muted max-w-sm italic">
              Empat tonggak Batik Tjah Ayoe, semua angka terverifikasi dari sumber resmi.
            </p>
          </div>

          {/* DESKTOP: Horizontal Curved Timeline */}
          <div className="relative hidden md:block">
            <svg
              viewBox="0 0 1200 120"
              className="absolute left-0 right-0 top-1/2 -translate-y-1/2 w-full h-32 pointer-events-none z-0"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 80 60 C 260 20, 440 100, 600 60 S 940 20, 1120 60"
                fill="none"
                stroke="#B86A4E"
                strokeWidth="2.5"
                strokeDasharray="6 10"
                strokeLinecap="round"
              />
              <path
                d="M 80 60 C 260 20, 440 100, 600 60 S 940 20, 1120 60"
                fill="none"
                stroke="#B86A4E"
                strokeWidth="1"
                strokeDasharray="2 6"
                opacity="0.35"
                transform="translate(0, 5)"
              />
            </svg>

            <div className="relative grid grid-cols-4 min-h-[560px]">
              {STATS.map((stat, idx) => {
                const textAbove = idx % 2 === 0;
                return (
                  <div
                    key={stat.label}
                    className="relative flex flex-col items-center"
                  >
                    <div className="h-[220px] w-full flex items-end justify-center pb-gutter-lg">
                      {textAbove && (
                        <div className="flex flex-col items-center text-center gap-gutter-xs max-w-[200px] px-gutter-sm">
                          <span className="font-label text-label-md text-sogan-clay-text tracking-wider">
                            0{idx + 1}
                          </span>
                          <h3 className="font-headline text-title-sm text-indigo-ink text-balance">
                            {stat.label}
                          </h3>
                          <p className="font-body text-label-md text-ink-muted italic leading-snug">
                            {stat.context}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="relative z-20 group flex items-center justify-center h-24">
                      <div className="absolute inset-[-10px] rounded-full border border-sogan-clay opacity-40 group-hover:opacity-70 transition-opacity" />
                      <div className="relative w-20 h-20 lg:w-24 lg:h-24 rounded-full bg-indigo-ink text-paper-white flex items-center justify-center shadow-[0_12px_32px_rgba(26,34,56,0.25)] group-hover:scale-105 transition-transform duration-300">
                        <span className="font-display text-title-md lg:text-title-lg tabular-nums leading-none">
                          {stat.value}
                        </span>
                      </div>
                      {textAbove ? (
                        <div className="absolute left-1/2 -translate-x-1/2 -top-2 w-2 h-2 rounded-full bg-sogan-clay" aria-hidden="true" />
                      ) : (
                        <div className="absolute left-1/2 -translate-x-1/2 -bottom-2 w-2 h-2 rounded-full bg-sogan-clay" aria-hidden="true" />
                      )}
                    </div>

                    <div className="h-[220px] w-full flex items-start justify-center pt-gutter-lg">
                      {!textAbove && (
                        <div className="flex flex-col items-center text-center gap-gutter-xs max-w-[200px] px-gutter-sm">
                          <span className="font-label text-label-md text-sogan-clay-text tracking-wider">
                            0{idx + 1}
                          </span>
                          <h3 className="font-headline text-title-sm text-indigo-ink text-balance">
                            {stat.label}
                          </h3>
                          <p className="font-body text-label-md text-ink-muted italic leading-snug">
                            {stat.context}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* MOBILE: Vertical Timeline */}
          <div className="md:hidden relative pl-14 flex flex-col gap-gutter-xl">
            <div className="absolute left-7 top-8 bottom-8 border-l-2 border-dashed border-sogan-clay opacity-60" aria-hidden="true" />

            {STATS.map((stat, idx) => (
              <div key={stat.label} className="relative flex flex-col gap-gutter-xs">
                <div className="absolute -left-14 top-0 z-10 flex items-center justify-center">
                  <div className="absolute inset-[-4px] rounded-full border border-sogan-clay opacity-50" />
                  <div className="relative w-14 h-14 rounded-full bg-indigo-ink text-paper-white flex items-center justify-center shadow-[0_8px_20px_rgba(26,34,56,0.2)]">
                    <span className="font-display text-body-md tabular-nums leading-none">
                      {stat.value}
                    </span>
                  </div>
                </div>

                <span className="font-label text-label-md text-sogan-clay-text tracking-wider">
                  0{idx + 1}
                </span>
                <h3 className="font-headline text-title-sm text-indigo-ink">{stat.label}</h3>
                <p className="font-body text-body-sm text-ink-muted italic leading-snug">
                  {stat.context}
                </p>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-center gap-gutter-md font-label text-label-md text-ink-muted tracking-wider">
            <span className="h-px w-8 bg-warm-stone-2" aria-hidden="true" />
            <span>SUMBER · RUMAH BATIK RIANA KESUMA · SOLO</span>
            <span className="h-px w-8 bg-warm-stone-2" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* ===== NARRATIVE STORY SECTION ===== */}
      <RevealOnScroll>
        <section className="py-section-md border-t border-warm-stone-1">
          <div className="max-w-3xl mx-auto flex flex-col gap-gutter-xl">
            <div className="flex flex-col gap-gutter-sm text-center">
              <span className="font-label text-label-md text-sogan-clay-text">
                BAGAIMANA KAMI MULAI
              </span>
              <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink text-balance leading-tight">
                Dari rumah batik Solo, untuk perempuan <em className="italic text-biru-pesisir">masa kini.</em>
              </h2>
            </div>

            <div className="flex flex-col gap-gutter-lg font-body text-body-md md:text-body-lg text-indigo-ink/90 leading-relaxed">
              <p>
                Rumah Batik Riana Kesuma berdiri di Solo sejak 1997. Hampir tiga dekade terakhir,
                workshop kami mengerjakan batik untuk perempuan Jawa dalam acara-acara besar.
                Kebaya pengantin, kain kondangan, kemben adat Solo. Semua dikerjakan dengan tiga
                tahap kontrol kualitas internal yang jarang terlihat di balik hasil akhir.
              </p>

              <p>
                Pada 2018, kami meluncurkan <strong>Batik Tjah Ayoe</strong> sebagai lini kontemporer.
                Target kami adalah perempuan usia 28 sampai 40 tahun yang sudah mapan secara karier
                dan selera. Mereka punya pekerjaan, acara keluarga yang terus bergilir, dan waktu
                untuk weekend yang tenang. Batik yang kami buat di lini ini harus bisa masuk ke tiga
                momen itu.
              </p>

              <p>
                Nama <em>Tjah Ayoe</em> dalam ejaan lama bahasa Jawa berarti &ldquo;perempuan ayu&rdquo;
                atau &ldquo;perempuan baik&rdquo;. Kami pilih nama ini karena yang kami bayangkan
                bukan model di panggung, tapi perempuan yang bekerja, berpikir, dan hidup di kota-kota
                Indonesia hari ini.
              </p>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* ===== PRINSIP KAMI (Interactive Tab) ===== */}
      <RevealOnScroll>
        <section className="py-section-md lg:py-section-lg bg-warm-stone-1 -mx-gutter-md sm:-mx-gutter-lg lg:-mx-section-md px-gutter-md sm:px-gutter-lg lg:px-section-md">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-start">
              <div className="lg:col-span-5 flex flex-col gap-gutter-md lg:sticky lg:top-24">
                <span className="font-label text-label-md text-sogan-clay-text">
                  PRINSIP KAMI
                </span>
                <h2 className="font-headline text-headline-md-mobile md:text-headline-md lg:text-headline-lg text-indigo-ink text-balance leading-tight">
                  Tiga tahap sebelum sampai di <em className="italic text-biru-pesisir">tangan Anda.</em>
                </h2>
                <p className="font-body text-body-md text-ink-muted max-w-md">
                  Setiap produk Batik Tjah Ayoe melewati proses kurasi dan pembatikan ketat sesuai SOP
                  Batik Riana Kesuma. Klik tiap tahap untuk membaca detailnya.
                </p>
              </div>

              <div className="lg:col-span-7 flex flex-col gap-gutter-md">
                <div className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-md">
                  {PRINSIP_TABS.map((prinsip, idx) => {
                    const isActive = idx === prinsipIndex;
                    return (
                      <button
                        key={prinsip.step}
                        type="button"
                        onClick={() => setPrinsipIndex(idx)}
                        aria-pressed={isActive}
                        className={`text-left rounded-sm border px-gutter-md py-gutter-md flex flex-col gap-gutter-xs transition-all duration-state-change ${
                          isActive
                            ? 'bg-indigo-ink border-indigo-ink text-paper-white shadow-[0_16px_32px_rgba(26,34,56,0.18)]'
                            : 'bg-paper-white border-warm-stone-2/40 text-indigo-ink hover:border-indigo-ink'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span
                            className={`font-display text-title-md tabular-nums ${
                              isActive ? 'text-nyonya-rose' : 'text-sogan-clay-text'
                            }`}
                          >
                            {prinsip.step}
                          </span>
                          <span
                            className={`material-symbols-outlined text-body-md ${
                              isActive ? 'text-paper-white' : 'text-ink-muted'
                            }`}
                            aria-hidden="true"
                          >
                            {prinsip.icon}
                          </span>
                        </div>
                        <span className="font-headline text-body-md md:text-title-sm">
                          {prinsip.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  key={activePrinsip.step}
                  className="rounded-sm bg-paper-white p-gutter-xl flex flex-col gap-gutter-md"
                  style={{ animation: 'fadeInMotif 450ms ease-out' }}
                >
                  <h3 className="font-headline text-title-lg md:text-headline-sm text-indigo-ink text-balance leading-tight">
                    {activePrinsip.headline}
                  </h3>
                  <p className="font-body text-body-md text-ink-muted leading-relaxed">
                    {activePrinsip.detail}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* ===== RUMAH PRODUKSI SOLO ===== */}
      <RevealOnScroll>
        <section className="py-section-md lg:py-section-lg">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-center">
            <div className="lg:col-span-5 relative">
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-warm-stone-1 shadow-[0_30px_60px_rgba(26,34,56,0.18)]">
                {workshopImage && (
                  <img
                    src={workshopImage}
                    alt="Produk batik dari workshop Solo"
                    loading="lazy"
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </div>
              <div className="absolute -bottom-4 left-4 right-4 md:left-6 md:right-auto md:max-w-[80%] bg-indigo-ink text-paper-white rounded-sm p-gutter-md shadow-[0_16px_32px_rgba(26,34,56,0.25)]">
                <span className="font-label text-label-md text-nyonya-rose">WORKSHOP</span>
                <h3 className="font-headline text-title-sm mt-gutter-xs">Rumah Batik Riana Kesuma</h3>
                <p className="font-body text-label-md text-warm-stone-2 mt-gutter-xs">
                  Solo, est. 1997
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-gutter-md">
              <span className="font-label text-label-md text-sogan-clay-text">RUMAH PRODUKSI</span>
              <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink text-balance leading-tight">
                Semua helai, lahir dari <em className="italic text-biru-pesisir">workshop Solo.</em>
              </h2>
              <p className="font-body text-body-md text-ink-muted leading-relaxed max-w-xl">
                Seluruh produk Batik Tjah Ayoe diproduksi di workshop Batik Riana Kesuma yang
                berlokasi di Solo, Jawa Tengah. Kami memilih tetap memproduksi di kota asal karena
                di sinilah akar tradisi batik klasik yang kami warisi berada. Perajin kami adalah
                orang-orang yang tumbuh dengan batik sejak kecil.
              </p>
              <p className="font-body text-body-md text-ink-muted leading-relaxed max-w-xl">
                Dari workshop ini, produk dikirim ke tujuh showroom resmi di Bintaro, Solo, Jakarta,
                dan Surabaya. Atau langsung ke customer online yang memesan melalui website atau
                WhatsApp resmi kami.
              </p>
              <div className="pt-gutter-sm flex flex-wrap gap-gutter-md">
                <Link
                  to="/koleksi"
                  className="inline-flex items-center justify-center rounded-full bg-indigo-ink text-paper-white px-gutter-lg py-gutter-md font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors"
                >
                  Jelajahi 5 koleksi
                </Link>
                <Link
                  to="/cerita"
                  className="font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors self-center"
                >
                  Baca cerita lengkap
                </Link>
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* ===== JARINGAN SHOWROOM (Interaktif Desktop Drag + Mobile Swipe + Dot Indicator) ===== */}
      <RevealOnScroll>
        <section className="py-section-md lg:py-section-lg border-t border-warm-stone-1">
          <div className="flex flex-col gap-gutter-xl">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-sm max-w-xl">
                <span className="font-label text-label-md text-sogan-clay-text">JARINGAN TOKO FISIK</span>
                <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink text-balance leading-tight">
                  Tujuh showroom di tiga kota.
                </h2>
              </div>
              <p className="font-body text-body-md text-ink-muted max-w-sm">
                Kunjungi langsung untuk mencoba koleksi, meraba tekstur kain, atau konsultasi
                ukuran dengan tim di tempat.
              </p>
            </div>

            {/* Track Showroom: mendukung touch swipe di mobile + click-and-drag mouse di laptop */}
            <div className="relative -mx-gutter-md sm:-mx-gutter-lg lg:-mx-section-md">
              <div
                ref={showroomRef}
                onScroll={updateShowroomScrollState}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUpOrLeave}
                onMouseLeave={handleMouseUpOrLeave}
                role="region"
                aria-label="Daftar 7 lokasi showroom Batik Tjah Ayoe"
                className={`flex gap-gutter-md overflow-x-auto scrollbar-hide px-gutter-md sm:px-gutter-lg lg:px-section-md pb-4 ${
                  isDragging
                    ? 'snap-none scroll-auto cursor-grabbing select-none'
                    : 'snap-x snap-mandatory scroll-smooth cursor-grab'
                }`}
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {SHOWROOM.map((outlet, idx) => {
                  const isActive = idx === activeShowroom;
                  return (
                    <article
                      key={outlet.lokasi}
                      onClick={() => {
                        if (!hasDraggedRef.current) {
                          scrollToShowroom(idx);
                        }
                      }}
                      className={`group snap-start shrink-0 w-[280px] sm:w-[320px] lg:w-[340px] rounded-sm border bg-paper-white p-gutter-lg flex flex-col gap-gutter-sm transition-all ${
                        isActive
                          ? 'border-indigo-ink/60 shadow-[0_10px_30px_rgba(26,34,56,0.08)]'
                          : 'border-warm-stone-1 hover:border-indigo-ink hover:shadow-[0_10px_30px_rgba(26,34,56,0.08)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-gutter-md">
                        <span
                          className={`font-label text-label-md ${
                            outlet.badge === 'KANTOR PUSAT'
                              ? 'text-biru-pesisir'
                              : outlet.badge === 'KOTA ASAL'
                                ? 'text-sogan-clay-text'
                                : 'text-ink-muted'
                          }`}
                        >
                          {outlet.badge}
                        </span>
                        <span className="font-label text-[10px] text-ink-muted tracking-wider tabular-nums">
                          {String(idx + 1).padStart(2, '0')} / {String(SHOWROOM.length).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="flex items-center gap-gutter-xs mt-gutter-xs">
                        <span
                          className="material-symbols-outlined text-body-md text-sogan-clay-text"
                          aria-hidden="true"
                        >
                          place
                        </span>
                        <h3 className="font-headline text-title-sm text-indigo-ink">{outlet.lokasi}</h3>
                      </div>
                      <span className="font-body text-body-sm text-ink-muted">{outlet.kota}</span>
                      <p className="font-body text-label-md text-ink-muted/80 leading-relaxed pt-gutter-xs border-t border-warm-stone-1 min-h-[80px]">
                        {outlet.desc}
                      </p>
                    </article>
                  );
                })}
              </div>

              {/* Fade edge kiri & kanan otomatis menyesuaikan posisi scroll */}
              {canScrollLeft && (
                <div
                  className="pointer-events-none absolute left-0 top-0 bottom-4 w-12 bg-gradient-to-r from-paper-white to-transparent hidden md:block"
                  aria-hidden="true"
                />
              )}
              {canScrollRight && (
                <div
                  className="pointer-events-none absolute right-0 top-0 bottom-4 w-16 bg-gradient-to-l from-paper-white to-transparent hidden md:block"
                  aria-hidden="true"
                />
              )}
            </div>

            {/* Kontrol interaktif bawah: dot indikator + petunjuk geser/seret */}
            <div className="flex flex-col items-center gap-gutter-md mt-gutter-xs">
              <div className="flex items-center gap-2" role="tablist" aria-label="Pilih lokasi showroom">
                {SHOWROOM.map((outlet, idx) => {
                  const isActive = idx === activeShowroom;
                  return (
                    <button
                      key={outlet.lokasi}
                      type="button"
                      onClick={() => scrollToShowroom(idx)}
                      aria-label={`Lihat ${outlet.lokasi}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`h-2 rounded-full transition-all duration-300 ${
                        isActive
                          ? 'w-7 bg-indigo-ink'
                          : 'w-2 bg-warm-stone-2 hover:bg-sogan-clay'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="flex items-center justify-center gap-gutter-sm font-label text-label-md text-ink-muted tracking-wider">
                <span className="h-px w-8 bg-warm-stone-1" aria-hidden="true" />
                <span className="text-center">
                  <span className="md:hidden">GESER UNTUK JELAJAHI 7 LOKASI</span>
                  <span className="hidden md:inline">SERET ATAU GESER UNTUK JELAJAHI 7 LOKASI</span>
                </span>
                <span className="h-px w-8 bg-warm-stone-1" aria-hidden="true" />
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>

      {/* ===== KONTAK & CTA ===== */}
      <RevealOnScroll>
        <section className="py-section-md lg:py-section-lg">
          <div className="rounded-lg bg-indigo-ink text-paper-white p-gutter-lg md:p-gutter-xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-xl items-center">
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-nyonya-rose">HUBUNGI KAMI</span>
                <h2 className="font-headline text-title-lg md:text-headline-sm text-paper-white text-balance">
                  Punya pertanyaan atau mau konsultasi ukuran?
                </h2>
                <p className="font-body text-body-md text-warm-stone-2 max-w-md">
                  Tim kami siap membantu via WhatsApp. Respon rata-rata dalam 30 menit di jam kerja.
                </p>
              </div>
              <div className="flex flex-col gap-gutter-md">
                <a
                  href="https://wa.me/6287809500700"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-paper-white text-indigo-ink px-gutter-xl py-gutter-md font-body text-body-sm font-medium hover:bg-nyonya-rose transition-colors"
                >
                  <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                    chat
                  </span>
                  <span>Chat WhatsApp</span>
                </a>
                <div className="flex items-center justify-center gap-gutter-md font-label text-label-md text-warm-stone-2">
                  <span>WA: 0878 0950 0700</span>
                  <span className="h-1 w-1 rounded-full bg-warm-stone-2" aria-hidden="true" />
                  <span>IG: @batik.tjahayoe</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </RevealOnScroll>
    </div>
  );
}