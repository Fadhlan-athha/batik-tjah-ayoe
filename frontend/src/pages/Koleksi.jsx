import { Link } from 'react-router-dom';
import { RevealOnScroll, StaggerContainer, StaggerItem, FadeIn, SlideIn } from '../components/motion';
import ParallaxHero from '../components/ParallaxHero';
import { PRODUCTS, formatRupiah, getProductImagePath } from '../data/products';

// ============================================================
// Metadata 5 koleksi Batik Tjah Ayoe
//
// 2 koleksi spesial (Sekar Ayu, Vienna) adalah koleksi resmi UMKM dengan
// nama asli dari Batik Riana Kesuma.
// 3 koleksi "ritme harian" (Office Chic, Urban Living, Weekend Away)
// dikelompokkan oleh tim berdasarkan occasion pemakaian. Nama internal
// pakai bahasa Inggris (ikut field `collection` di products.js), tapi
// display name di UI pakai bahasa Indonesia natural.
// ============================================================
const KOLEKSI_META = [
  {
    id: 'Sekar Ayu',
    displayName: 'Sekar Ayu',
    order: '01',
    tagline: 'KOLEKSI SPESIAL · BTA',
    headline: ['Sekar Ayu untuk acara formal dan ', 'kondangan.'],
    story:
      'Koleksi spesial Batik Tjah Ayoe dengan permainan motif stripe kontemporer dan aplikasi batik encim. Dikerjakan dengan tiga tahap kontrol kualitas internal untuk kondangan, pertemuan keluarga, maupun acara semi-formal.',
    heroId: 'ID017',
    featuredIds: ['ID017', 'ID025', 'ID028'],
    isSpecial: true,
  },
  {
    id: 'Vienna',
    displayName: 'Vienna',
    order: '02',
    tagline: 'KOLEKSI SPESIAL · BTA',
    headline: ['Vienna untuk layering santai ', 'yang elegan.'],
    story:
      'Long vest outer Vienna hadir dengan motif Batik Encim pesisir dan perpaduan warna kuning putih dengan aksen biru. Potongan minimalis untuk gaya kantor santai maupun pertemuan sore.',
    heroId: 'ID031',
    featuredIds: ['ID031'],
    isSpecial: true,
  },
  {
    id: 'Office Chic',
    displayName: 'Padu Padan Kerja',
    order: '03',
    tagline: 'RITME HARIAN · KANTOR',
    headline: ['Vest, blus, dan outer untuk ', 'meja kerja ke meeting.'],
    story:
      'Padu padan harian berisi vest aplikasi, blus batik cap, dan long outer yang mudah dipasang dengan celana bahan atau rok polos. Pas untuk pagi kantor hingga pertemuan klien sore.',
    heroId: 'ID007',
    featuredIds: ['ID001', 'ID002', 'ID010'],
    isSpecial: false,
  },
  {
    id: 'Urban Living',
    displayName: 'Kebaya Acara Keluarga',
    order: '04',
    tagline: 'RITME HARIAN · ACARA FORMAL',
    headline: ['Kebaya dan set rok untuk ', 'kondangan serta acara keluarga.'],
    story:
      'Kebaya janggan, kutubaru, dan set kebaya rok dengan motif Encim, Buketan, dan Grid Bordir. Cocok untuk kondangan, pertemuan keluarga, hingga makan malam formal bersama.',
    heroId: 'ID011',
    featuredIds: ['ID011', 'ID013', 'ID026'],
    isSpecial: false,
  },
  {
    id: 'Weekend Away',
    displayName: 'Santai Akhir Pekan',
    order: '05',
    tagline: 'RITME HARIAN · WEEKEND',
    headline: ['Rok batik dan set ringan untuk ', 'jalan sore dan akhir pekan.'],
    story:
      'Potongan ringan berupa rok batik sogan A-line dan set kebaya crop. Nyaman dipakai di perjalanan, kafe, maupun acara santai bersama keluarga di akhir pekan.',
    heroId: 'ID032',
    featuredIds: ['ID032', 'ID033'],
    isSpecial: false,
  },
];

// ============================================================
// Komitmen Kualitas (sumber: Capstone Clinic resmi UMKM)
// Ditampilkan di bottom untuk memperkuat kepercayaan customer
// ============================================================
const KOMITMEN = [
  {
    step: '01',
    title: 'Pre-Washing',
    desc: 'Kain dicuci awal supaya warna batik tidak luntur ketika sampai di tangan Anda.',
  },
  {
    step: '02',
    title: 'Pengeringan Ulang',
    desc: 'Dikeringkan ulang untuk kerapihan tekstur dan stabilitas serat sebelum penjahitan.',
  },
  {
    step: '03',
    title: 'Inspeksi Akhir',
    desc: 'Kontrol kualitas internal sesuai SOP Batik Riana Kesuma untuk jahitan, warna, motif.',
  },
];

// ============================================================
// Komponen Halaman Koleksi
//
// Berbeda dari Katalog yang menyusun 33 produk per jenis pakaian
// (Atasan Batik, Set Tradisional, dll), halaman Koleksi mengelompokkan
// produk berdasarkan NAMA KOLEKSI atau momen pemakaian.
//
// Setiap section pakai layout asimetris (alternating kiri-kanan) biar
// visual lebih dinamis dan tidak membosankan saat di-scroll.
// ============================================================
export default function Koleksi() {
  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md">
      {/* ===== Breadcrumb ===== */}
      <nav aria-label="Breadcrumb" className="pt-gutter-xl">
        <span className="font-label text-label-md text-ink-muted">
          <Link to="/" className="hover:text-indigo-ink">
            Beranda
          </Link>{' '}
          /{' '}
          <span className="text-indigo-ink">Koleksi Kurasi</span>
        </span>
      </nav>

      {/* ===== Header Section ===== */}
      <RevealOnScroll>
      <section className="pt-gutter-xl pb-section-md border-b border-warm-stone-1">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-end">
          <div className="lg:col-span-7 flex flex-col gap-gutter-md">
            <span className="font-label text-label-md text-sogan-clay-text">
              KURASI KOLEKSI · BATIK TJAH AYOE
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md text-indigo-ink text-balance leading-[1.05]">
              Kurasi batik untuk setiap <em className="italic text-biru-pesisir">ritme</em> hari.
            </h1>
          </div>
          <p className="lg:col-span-5 font-body text-body-md text-ink-muted max-w-lg">
            Berbeda dari <Link to="/katalog" className="text-biru-pesisir underline underline-offset-2">Katalog</Link> yang menyusun 33 produk berdasarkan jenis pakaian,
            halaman Koleksi mengelompokkan produk berdasarkan nama koleksi resmi dan momen pemakaian.
            Dari pertemuan klien pagi hingga acara keluarga akhir pekan.
          </p>
        </div>
      </section>
      </RevealOnScroll>

      {/* ===== Loop 5 Collection Sections (alternating layout) ===== */}
      <div className="py-section-md lg:py-section-lg flex flex-col gap-section-md lg:gap-section-lg">
        {KOLEKSI_META.map((meta, sectionIdx) => {
          const itemsInCollection = PRODUCTS.filter((p) => p.collection === meta.id);
          const heroProduct = PRODUCTS.find((p) => p.id === meta.heroId);
          const featuredProducts = meta.featuredIds
            .map((id) => PRODUCTS.find((p) => p.id === id))
            .filter(Boolean);
          const minPrice =
            itemsInCollection.length > 0
              ? Math.min(...itemsInCollection.map((p) => p.price))
              : 0;

          // Alternate layout: section ganjil (0, 2, 4) = image kiri | section genap (1, 3) = image kanan
          const isImageRight = sectionIdx % 2 === 1;

          return (
            <SlideIn key={meta.id} from={isImageRight ? 'right' : 'left'}>
            <section
              className={`grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-center`}
            >
              {/* HERO IMAGE */}
              <div
                className={`lg:col-span-6 relative ${isImageRight ? 'lg:order-2' : 'lg:order-1'}`}
              >
                <div className="relative aspect-[4/5] rounded-sm overflow-hidden bg-warm-stone-1 shadow-[0_20px_40px_rgba(26,34,56,0.12)]">
                  {heroProduct && (
                    <img
                      src={getProductImagePath(heroProduct)}
                      alt={heroProduct.name}
                      loading="lazy"
                      className="h-full w-full object-cover object-top"
                    />
                  )}
                  {/* Floating item count badge */}
                  <span className="absolute top-5 left-5 inline-flex items-center gap-gutter-sm rounded-full bg-paper-white px-gutter-md py-gutter-xs font-label text-label-md text-indigo-ink shadow-md">
                    <span className="h-2 w-2 rounded-full bg-sogan-clay" aria-hidden="true" />
                    <span className="tabular-nums">{itemsInCollection.length} PRODUK</span>
                  </span>
                  {/* Special badge untuk Sekar Ayu & Vienna */}
                  {meta.isSpecial && (
                    <span className="absolute top-5 right-5 rounded-full bg-indigo-ink text-paper-white px-gutter-md py-gutter-xs font-label text-label-md">
                      KOLEKSI SPESIAL
                    </span>
                  )}
                </div>
              </div>

              {/* KONTEN */}
              <div
                className={`lg:col-span-6 flex flex-col gap-gutter-lg ${isImageRight ? 'lg:order-1' : 'lg:order-2'}`}
              >
                <div className="flex flex-col gap-gutter-sm">
                  <span className="font-label text-label-md text-sogan-clay-text">
                    {meta.order} · {meta.tagline}
                  </span>
                  <h2 className="font-headline text-headline-sm-mobile md:text-headline-md text-indigo-ink text-balance leading-tight">
                    {meta.headline[0]}
                    {meta.headline[1] && (
                      <em className="italic text-biru-pesisir">{meta.headline[1]}</em>
                    )}
                  </h2>
                </div>

                <p className="font-body text-body-md text-ink-muted max-w-xl text-pretty">
                  {meta.story}
                </p>

                {/* Grid 3 produk pasangan (atau sesuai featuredIds) */}
                {featuredProducts.length > 0 && (
                  <div
                    className={`grid gap-gutter-md ${
                      featuredProducts.length === 1
                        ? 'grid-cols-1 max-w-[180px]'
                        : featuredProducts.length === 2
                          ? 'grid-cols-2 max-w-md'
                          : 'grid-cols-3'
                    }`}
                  >
                    {featuredProducts.map((product) => (
                      <Link
                        key={product.id}
                        to={`/produk/${product.slug}`}
                        className="group flex flex-col gap-gutter-xs"
                      >
                        <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-warm-stone-1">
                          <img
                            src={getProductImagePath(product)}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-cover object-top transition-transform duration-surface-enter group-hover:scale-105"
                          />
                        </div>
                        <span className="font-body text-caption font-medium text-indigo-ink group-hover:text-biru-pesisir line-clamp-1 mt-gutter-xs">
                          {product.name}
                        </span>
                        <span className="font-label text-label-md text-ink-muted tabular-nums">
                          {formatRupiah(product.price)}
                        </span>
                      </Link>
                    ))}
                  </div>
                )}

                {/* CTA + Price Starting */}
                <div className="pt-gutter-sm flex flex-wrap items-center gap-gutter-md md:gap-gutter-lg border-t border-warm-stone-1">
                  <Link
                    to={`/katalog?koleksi=${encodeURIComponent(meta.id)}`}
                    className="inline-flex items-center justify-center rounded-full bg-indigo-ink text-paper-white px-gutter-lg md:px-gutter-xl py-gutter-md font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors mt-gutter-md"
                  >
                    Jelajahi {meta.displayName}
                  </Link>
                  {minPrice > 0 && (
                    <span className="font-label text-label-md text-sogan-clay-text tabular-nums mt-gutter-md">
                      MULAI {formatRupiah(minPrice)}
                    </span>
                  )}
                </div>
              </div>
            </section>
            </SlideIn>
          );
        })}
      </div>

      {/* ===== KOMITMEN KUALITAS ===== */}
      <RevealOnScroll>
      <section className="py-section-md lg:py-section-lg bg-warm-stone-1 -mx-gutter-md sm:-mx-gutter-lg lg:-mx-section-md px-gutter-md sm:px-gutter-lg lg:px-section-md">
        <div className="max-w-7xl mx-auto flex flex-col gap-gutter-xl">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-label text-label-md text-sogan-clay-text">KOMITMEN KUALITAS</span>
              <h2 className="font-headline text-headline-sm-mobile md:text-headline-md text-indigo-ink text-balance">
                Tiga tahap sebelum sampai di tangan Anda.
              </h2>
            </div>
            <p className="font-body text-body-md text-ink-muted max-w-md">
              Setiap produk Batik Tjah Ayoe melewati proses kurasi dan pembatikan ketat sesuai SOP Batik Riana Kesuma.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-lg items-stretch">
            {KOMITMEN.map((item) => (
              <article
                key={item.step}
                className="rounded-sm border border-warm-stone-2/40 bg-paper-white p-gutter-xl flex flex-col gap-gutter-md"
              >
                <span className="font-display text-headline-md text-sogan-clay-text tabular-nums">
                  {item.step}
                </span>
                <h3 className="font-headline text-title-md text-indigo-ink">{item.title}</h3>
                <p className="font-body text-body-sm text-ink-muted">{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      </RevealOnScroll>

      {/* ===== CTA ASISTEN AI ===== */}
      <RevealOnScroll>
      <section className="py-section-md lg:py-section-lg">
        <div className="rounded-lg bg-indigo-ink text-paper-white p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <span className="font-label text-label-md text-nyonya-rose">ASISTEN KURASI</span>
            <h2 className="font-headline text-title-lg md:text-headline-sm text-paper-white text-balance">
              Bingung memilih koleksi yang pas?
            </h2>
            <p className="font-body text-body-sm md:text-body-md text-warm-stone-2">
              Tanya asisten AI kami untuk rekomendasi berdasarkan acara, budget, motif favorit, atau alternatif ketika stok sedang kosong.
            </p>
          </div>
          <Link
            to="/asisten"
            className="self-start md:self-auto shrink-0 inline-flex items-center gap-gutter-sm rounded-full bg-paper-white text-indigo-ink px-gutter-lg md:px-gutter-xl py-gutter-md font-body text-body-sm font-medium hover:bg-nyonya-rose transition-colors"
          >
            <span className="material-symbols-outlined text-body-md" aria-hidden="true">
              auto_awesome
            </span>
            <span>Mulai konsultasi</span>
          </Link>
        </div>
      </section>
      </RevealOnScroll>
    </div>
  );
}
