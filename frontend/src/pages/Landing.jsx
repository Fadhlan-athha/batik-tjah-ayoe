import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { PRODUCTS } from '../data/products';

const DAILY_RHYTHMS = [
  {
    title: 'Office Chic',
    count: '24 ITEMS',
    desc: 'Blazer, vest bordir, tunik yang bergerak dari meja ke meeting.',
    price: 'Mulai Rp 540.000',
    image: PRODUCTS[5].image,
    bg: 'bg-warm-stone-1',
  },
  {
    title: 'Urban Living',
    count: '18 ITEMS',
    desc: 'Kebaya set modern untuk makan malam, pameran, pesta kecil.',
    price: 'Mulai Rp 723.500',
    image: PRODUCTS[6].image,
    bg: 'bg-indigo-ink',
  },
  {
    title: 'Weekend Away',
    count: '31 ITEMS',
    desc: 'Long outer, kain encim longgar, untuk jalan sore dan jalan pulang.',
    price: 'Mulai Rp 620.000',
    image: PRODUCTS[8].image,
    bg: 'bg-nyonya-rose',
  },
];

export default function Landing() {
  const newArrivals = PRODUCTS.slice(0, 4);

  return (
    <>
      {/* HERO */}
      <section className="relative overflow-hidden py-section-md md:py-section-lg">
        <svg
          viewBox="0 0 400 400"
          className="pointer-events-none absolute -right-24 top-8 h-96 w-96 text-indigo-ink opacity-5"
          aria-hidden="true"
        >
          <g fill="none" stroke="currentColor" strokeWidth="1.2">
            <circle cx="200" cy="200" r="180" />
            <circle cx="200" cy="200" r="140" />
            <circle cx="200" cy="200" r="100" />
            <circle cx="200" cy="200" r="60" />
            <path d="M200 20 L220 100 L300 100 L240 150 L270 240 L200 190 L130 240 L160 150 L100 100 L180 100 Z" />
          </g>
        </svg>

        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl items-center">
          <div className="flex flex-col items-start gap-gutter-lg">
            <span className="inline-flex items-center gap-gutter-sm rounded-full bg-warm-stone-1 text-indigo-ink px-gutter-md py-gutter-xs font-label text-label-md">
              <span className="h-2 w-2 rounded-full bg-sogan-clay" aria-hidden="true" />
              <span>KOLEKSI MUSIM TANAM · 2026</span>
            </span>

            <h1 className="font-display text-display-xl-mobile md:text-display-xl text-indigo-ink text-balance">
              Warisan pesisir untuk perempuan <em className="italic text-biru-pesisir">hari ini.</em>
            </h1>

            <p className="font-body text-body-lg text-ink-muted max-w-md text-pretty">
              Batik Pekalongan tulis dan bordir, disulam untuk ritme kerja, hangout, dan hari tenang di rumah. Katun premium yang bernapas.
            </p>

            <div className="flex flex-wrap items-center gap-gutter-lg pt-gutter-xs">
              <Link
                to="/katalog"
                className="inline-flex items-center justify-center rounded-full bg-indigo-ink text-paper-white px-gutter-xl py-gutter-md font-body text-body-sm font-medium transition-colors duration-state-change hover:bg-biru-pesisir"
              >
                Jelajahi katalog
              </Link>
              <Link
                to="/asisten"
                className="font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
              >
                Tanya asisten motif
              </Link>
            </div>

            <div className="w-full pt-gutter-xl mt-gutter-md border-t border-warm-stone-1 grid grid-cols-3 gap-gutter-lg">
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-display text-headline-sm-mobile md:text-headline-sm text-indigo-ink tabular-nums">8</span>
                <span className="font-label text-label-md text-ink-muted">TAHUN DI PEKALONGAN</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-display text-headline-sm-mobile md:text-headline-sm text-indigo-ink tabular-nums">120+</span>
                <span className="font-label text-label-md text-ink-muted">PERAJIN MITRA</span>
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <span className="font-display text-headline-sm-mobile md:text-headline-sm text-indigo-ink tabular-nums">100%</span>
                <span className="font-label text-label-md text-ink-muted">KATUN JAWA</span>
              </div>
            </div>
          </div>

          {/* 3D Stack Cards */}
          <div className="relative flex items-center justify-center min-h-[460px] md:min-h-[520px]" style={{ perspective: '1400px' }}>
            <div className="absolute top-6 left-2 md:left-6 z-30 inline-flex items-center gap-gutter-sm rounded-full bg-paper-white px-gutter-md py-gutter-sm shadow-[0_10px_30px_rgba(26,34,56,0.12)]">
              <span className="h-2 w-2 rounded-full bg-hijau-daun" aria-hidden="true" />
              <span className="font-label text-label-md text-indigo-ink">Motif Sekar Jagad</span>
            </div>

            <div className="hidden sm:flex animate-hero-left absolute left-4 md:left-6 z-10 h-[360px] w-[240px] rounded-md bg-warm-stone-1 overflow-hidden shadow-[0_30px_60px_rgba(26,34,56,0.15)]">
              <img src={PRODUCTS[0].image} alt={PRODUCTS[0].name} className="h-full w-full object-cover" />
            </div>

            <Link
              to={`/produk/${PRODUCTS[1].slug}`}
              className="animate-hero-center relative z-20 h-[400px] w-[280px] md:w-[290px] rounded-md bg-indigo-ink overflow-hidden shadow-[0_40px_70px_rgba(26,34,56,0.25)]"
            >
              <img src={PRODUCTS[1].image} alt={PRODUCTS[1].name} className="h-full w-full object-cover" />
              <div className="absolute inset-x-0 bottom-0 bg-indigo-ink/90 px-gutter-lg py-gutter-md flex items-center justify-between">
                <span className="font-label text-label-md text-paper-white">KEBAYA JANGGAN SET</span>
                <span className="font-label text-label-md text-warm-stone-2 tabular-nums">01 / 03</span>
              </div>
            </Link>

            <div className="hidden sm:flex animate-hero-right absolute right-4 md:right-6 z-10 h-[340px] w-[230px] rounded-md bg-nyonya-rose overflow-hidden shadow-[0_30px_60px_rgba(26,34,56,0.15)]">
              <img src={PRODUCTS[3].image} alt={PRODUCTS[3].name} className="h-full w-full object-cover" />
            </div>

            <div className="absolute bottom-6 right-2 md:right-6 z-30 rounded-lg bg-indigo-ink text-paper-white px-gutter-lg py-gutter-md shadow-[0_10px_30px_rgba(26,34,56,0.2)] flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-warm-stone-2">MULAI DARI</span>
              <span className="font-display text-title-sm text-paper-white tabular-nums">Rp 540.000</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE STRIP */}
      <section className="bg-warm-stone-1 py-gutter-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-xl">
          {[
            { icon: 'check_circle', title: 'Tulis & cap asli', sub: 'Dari pengrajin Pekalongan' },
            { icon: 'spa', title: 'Katun bernapas', sub: 'Nyaman untuk harian' },
            { icon: 'local_shipping', title: 'Gratis ongkir Rp 500K+', sub: 'Jabodetabek & Jawa' },
            { icon: 'autorenew', title: 'Tukar 14 hari', sub: 'Bebas biaya' },
          ].map((feat) => (
            <div key={feat.title} className="flex items-start gap-gutter-md">
              <span className="material-symbols-outlined text-title-md text-indigo-ink" aria-hidden="true">
                {feat.icon}
              </span>
              <div className="flex flex-col">
                <span className="font-body text-caption font-medium text-indigo-ink">{feat.title}</span>
                <span className="font-body text-label-md text-ink-muted">{feat.sub}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* DAILY RHYTHM */}
      <section className="py-section-md md:py-section-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-label text-label-md text-sogan-clay-text">RITME HARIAN</span>
              <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-indigo-ink text-balance">
                Untuk pagi yang rapi, dan sore yang tenang.
              </h2>
            </div>
            <Link
              to="/katalog"
              className="self-start md:self-auto font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
            >
              Lihat semua
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {DAILY_RHYTHMS.map((col) => (
              <Link
                key={col.title}
                to={`/katalog?koleksi=${encodeURIComponent(col.title)}`}
                className="group flex flex-col rounded-sm border border-warm-stone-1 bg-paper-white overflow-hidden transition-shadow duration-state-change hover:shadow-[0_10px_30px_rgba(26,34,56,0.08)]"
              >
                <div className={`relative h-96 ${col.bg} overflow-hidden`}>
                  <img
                    src={col.image}
                    alt={`Koleksi ${col.title}`}
                    className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-surface-enter"
                  />
                  <span className="absolute top-5 left-5 rounded-full bg-paper-white px-gutter-md py-gutter-xs font-label text-label-md text-indigo-ink">
                    {col.count}
                  </span>
                </div>
                <div className="p-gutter-lg flex flex-col gap-gutter-sm flex-1 justify-between">
                  <div className="flex flex-col gap-gutter-xs">
                    <h3 className="font-headline text-title-lg text-indigo-ink">{col.title}</h3>
                    <p className="font-body text-body-sm text-ink-muted">{col.desc}</p>
                  </div>
                  <span className="font-label text-label-md text-sogan-clay-text tabular-nums">{col.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="pb-section-md md:pb-section-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex items-end justify-between gap-gutter-md">
            <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink">
              <em className="italic text-biru-pesisir">Baru</em> sampai minggu ini
            </h2>
            <Link
              to="/katalog"
              className="font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
            >
              Semua produk
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} showFavorite imageHeight="h-80" />
            ))}
          </div>
        </div>
      </section>

      {/* PHILOSOPHY */}
      <section className="relative overflow-hidden bg-warm-stone-1 py-section-md md:py-section-xl">
        <div className="relative max-w-7xl mx-auto px-gutter-lg md:px-section-md grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl lg:gap-section-md items-center">
          <div className="flex flex-col items-start gap-gutter-lg">
            <span className="font-label text-label-md text-sogan-clay-text">FILOSOFI</span>
            <h2 className="font-headline text-headline-lg-mobile md:text-headline-lg text-indigo-ink text-balance">
              Batik tidak harus <em className="italic text-biru-pesisir">menunggu kondangan.</em>
            </h2>
            <p className="font-body text-body-lg text-ink-muted max-w-prose text-pretty">
              Setiap helai kami dikerjakan empat sampai delapan minggu oleh perajin Pekalongan. Motif Parang dan Sekar Jagad bukan dekorasi — mereka adalah bahasa yang lama tidak terdengar di meja kerja perempuan muda.
            </p>
            <Link
              to="/tentang"
              className="font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
            >
              Baca cerita Riana Kusuma
            </Link>
          </div>

          <div className="relative rounded-sm bg-paper-white p-gutter-xl md:p-section-md">
            <span className="material-symbols-outlined text-headline-md text-sogan-clay-text opacity-60 mb-gutter-md" aria-hidden="true">
              format_quote
            </span>
            <blockquote className="font-display italic text-title-lg text-indigo-ink leading-snug mb-gutter-xl">
              &ldquo;Saya mau anak perempuan saya pakai batik ke kampus seperti dia pakai kaus. Kain ini terlalu hidup untuk hanya tergantung di lemari.&rdquo;
            </blockquote>
            <div className="flex items-center gap-gutter-md">
              <div className="h-12 w-12 rounded-full bg-nyonya-rose flex items-center justify-center font-display text-title-sm text-indigo-ink">
                R
              </div>
              <div className="flex flex-col">
                <span className="font-body text-body-sm font-medium text-indigo-ink">Riana Kusuma</span>
                <span className="font-body text-label-md text-ink-muted">Pendiri Batik Tjah Ayoe</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-section-md md:py-section-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <span className="font-label text-label-md text-sogan-clay-text">KATA MEREKA</span>
            <h2 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink">
              Dari perempuan yang memakai kami ke tempat kerja.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg items-stretch">
            <article className="rounded-sm bg-paper-white border border-warm-stone-1 p-gutter-xl flex flex-col justify-between gap-gutter-xl">
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex items-center gap-1 text-sogan-clay" aria-label="Rating 5 dari 5">
                  {[...Array(5)].map((_, idx) => (
                    <span key={idx} className="material-symbols-outlined text-body-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                      star
                    </span>
                  ))}
                </div>
                <blockquote className="font-display italic text-title-sm text-indigo-ink">
                  &ldquo;Vest bordir ini jadi seragam saya ke klien. Rapi tapi ada cerita — klien saya malah yang nanya motifnya.&rdquo;
                </blockquote>
              </div>
              <div className="flex items-end justify-between">
                <div className="flex flex-col">
                  <span className="font-body text-body-sm font-medium text-indigo-ink">Dewi A.</span>
                  <span className="font-body text-label-md text-ink-muted">Konsultan, Jakarta</span>
                </div>
                <span className="font-label text-label-md text-ink-muted tabular-nums">3 pcs dibeli</span>
              </div>
            </article>

            <article className="rounded-sm bg-indigo-ink text-paper-white p-gutter-xl flex flex-col justify-between gap-gutter-xl">
              <div className="flex flex-col gap-gutter-lg">
                <div className="flex items-center gap-1 text-nyonya-rose" aria-label="Rating 5 dari 5">
                  {[...Array(5)].map((_, idx) => (
                    <span key={idx} className="material-symbols-outlined text-body-md" style={{ fontVariationSettings: "'FILL' 1" }} aria-hidden="true">
                      star
                    </span>
                  ))}
                </div>
                <blockquote className="font-display italic text-title-sm text-paper-white">
                  &ldquo;Saya pertama kali beli batik di umur 27 karena BTA. Sekarang saya punya tujuh helai di lemari.&rdquo;
                </blockquote>
              </div>
              <div className="flex items-end justify-between">
                <div className="flex flex-col">
                  <span className="font-body text-body-sm font-medium text-paper-white">Ratna S.</span>
                  <span className="font-body text-label-md text-warm-stone-2">Product Designer, Bandung</span>
                </div>
                <span className="font-label text-label-md text-warm-stone-2 tabular-nums">7 pcs dibeli</span>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* INSTAGRAM STRIP */}
      <section className="pb-section-md md:pb-section-xl">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md flex flex-col gap-gutter-lg">
          <div className="flex items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-sogan-clay-text">DI JALAN</span>
              <h2 className="font-headline text-headline-sm-mobile md:text-headline-sm text-indigo-ink">@batiktjahayoe</h2>
            </div>
            <Link
              to="/tentang"
              className="font-body text-body-sm font-medium text-indigo-ink border-b border-indigo-ink pb-1 hover:text-biru-pesisir hover:border-biru-pesisir transition-colors"
            >
              Ikuti kami
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-gutter-sm">
            {PRODUCTS.slice(0, 6).map((item) => (
              <div key={item.id} className={`aspect-square rounded-sm ${item.bgTone} overflow-hidden`}>
                <img src={item.image} alt={`Lookbook ${item.name}`} className="h-full w-full object-cover object-top" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}