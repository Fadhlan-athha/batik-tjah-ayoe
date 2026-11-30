import { useState } from 'react';
import { Link } from 'react-router-dom';
import { RevealOnScroll, StaggerContainer, StaggerItem, FadeIn, SlideIn } from '../components/motion';
import ParallaxHero from '../components/ParallaxHero';
import { PRODUCTS, formatRupiah, getProductImagePath } from '../data/products';

// ============================================================
// FEATURED ARTICLE
// Satu artikel utama dengan konten long-form (editorial magazine style).
// Semua fakta diambil dari dokumen resmi UMKM (Capstone Clinic).
// ============================================================
const FEATURED_ARTICLE = {
  slug: 'warisan-solo-lemari-perempuan-modern',
  kategori: 'JURNAL BRAND',
  title: 'Warisan Solo yang hidup di lemari perempuan',
  titleAccent: 'masa kini.',
  author: 'Jurnal Batik Tjah Ayoe',
  date: '28 November 2026',
  readTime: '6 menit membaca',
  heroProductId: 'ID025',
  // IDs produk yang akan ditampilkan di section "Produk yang dibahas"
  relatedProductIds: ['ID001', 'ID011', 'ID031'],
};

// ============================================================
// JURNAL ARTICLES - preview grid
// Setiap artikel punya kategori, title, excerpt, read time, dan
// thumbnail (pakai gambar produk BTA yang relevan sebagai cover).
// Status "preview" karena MVP capstone: full content belum di-build,
// badge "Segera hadir" transparan supaya user tahu.
// ============================================================
const JURNAL_ARTICLES = [
  {
    slug: 'sekar-ayu-kebaya-kondangan',
    kategori: 'KOLEKSI SPESIAL',
    title: 'Sekar Ayu: kebaya untuk acara keluarga masa kini.',
    excerpt:
      'Koleksi spesial dengan permainan stripe kontemporer dan aplikasi batik encim, dirancang untuk kondangan hingga pertemuan keluarga.',
    readTime: '4 menit',
    thumbProductId: 'ID017',
  },
  {
    slug: 'vienna-outer-batik-encim',
    kategori: 'KOLEKSI SPESIAL',
    title: 'Vienna: long vest outer dengan motif Batik Encim.',
    excerpt:
      'Perpaduan kuning, putih, dan biru dalam potongan outer minimalis. Pas untuk layering kantor santai atau pertemuan sore.',
    readTime: '3 menit',
    thumbProductId: 'ID031',
  },
  {
    slug: 'panduan-merawat-batik',
    kategori: 'PERAWATAN',
    title: 'Panduan merawat batik agar tidak luntur dan awet.',
    excerpt:
      'Lima langkah resmi dari Batik Tjah Ayoe untuk menjaga warna dan tekstur kain. Mulai dari perendaman hingga cara menjemur.',
    readTime: '5 menit',
    thumbProductId: 'ID003',
  },
  {
    slug: 'empat-motif-hidup-bta',
    kategori: 'MOTIF',
    title: 'Empat motif hidup di kain BTA: Sido Mukti, Parang, Buketan, Encim.',
    excerpt:
      'Setiap motif punya filosofi dan konteks pemakaian yang berbeda. Kenali empat motif dominan di koleksi kami.',
    readTime: '7 menit',
    thumbProductId: 'ID011',
  },
  {
    slug: 'perjalanan-workshop-solo-ke-jakarta',
    kategori: 'BRAND',
    title: 'Dari workshop Solo ke tujuh showroom di tiga kota.',
    excerpt:
      'Jejak perjalanan Batik Riana Kesuma sejak 1997, dari rumah batik keluarga hingga showroom di Bintaro, Jakarta, dan Surabaya.',
    readTime: '5 menit',
    thumbProductId: 'ID010',
  },
  {
    slug: 'kenapa-perempuan-modern-butuh-batik',
    kategori: 'LIFESTYLE',
    title: 'Kenapa perempuan 28 sampai 40 tahun butuh batik di lemari?',
    excerpt:
      'Batik tidak hanya untuk kondangan. Pembahasan kenapa perempuan masa kini perlu punya kebaya atau outer batik siap pakai.',
    readTime: '4 menit',
    thumbProductId: 'ID007',
  },
];

// ============================================================
// KATEGORI FILTER CHIP
// Filter in-memory untuk jurnal articles grid.
// ============================================================
const KATEGORI_FILTER = ['Semua', 'KOLEKSI SPESIAL', 'MOTIF', 'PERAWATAN', 'BRAND', 'LIFESTYLE'];

// ============================================================
// Komponen Halaman Cerita (Jurnal)
//
// Design editorial magazine style, terinspirasi dari jurnal brand batik
// dan fashion premium (Threads of Life, Oscar Lawalata, Byredo Stories).
//
// Layout:
// 1. Header Jurnal - intro dan brand voice
// 2. Featured Article - 1 artikel full long-form
// 3. Filter chip kategori
// 4. Grid preview 6 artikel lain
// 5. CTA subscribe atau asisten AI
// ============================================================
export default function Cerita() {
  const [activeKategori, setActiveKategori] = useState('Semua');

  const heroProduct = PRODUCTS.find((p) => p.id === FEATURED_ARTICLE.heroProductId);
  const relatedProducts = FEATURED_ARTICLE.relatedProductIds
    .map((id) => PRODUCTS.find((p) => p.id === id))
    .filter(Boolean);

  const filteredArticles =
    activeKategori === 'Semua'
      ? JURNAL_ARTICLES
      : JURNAL_ARTICLES.filter((art) => art.kategori === activeKategori);

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-md sm:px-gutter-lg lg:px-section-md">
      {/* ===== Breadcrumb ===== */}
      <nav aria-label="Breadcrumb" className="pt-gutter-xl">
        <span className="font-label text-label-md text-ink-muted">
          <Link to="/" className="hover:text-indigo-ink">
            Beranda
          </Link>{' '}
          /{' '}
          <span className="text-indigo-ink">Cerita & Jurnal</span>
        </span>
      </nav>

      {/* ===== HEADER JURNAL ===== */}
      <RevealOnScroll>
      <section className="pt-gutter-xl pb-section-md">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl lg:gap-section-md items-end">
          <div className="lg:col-span-8 flex flex-col gap-gutter-md">
            <span className="font-label text-label-md text-sogan-clay-text">
              JURNAL BATIK TJAH AYOE
            </span>
            <h1 className="font-display text-display-md-mobile md:text-display-md lg:text-display-lg text-indigo-ink text-balance leading-[1.05]">
              Cerita di balik <em className="italic text-biru-pesisir">setiap helai</em> batik yang kami buat.
            </h1>
          </div>
          <p className="lg:col-span-4 font-body text-body-md text-ink-muted max-w-md">
            Jurnal terbuka dari rumah batik Riana Kesuma Solo. Berisi tulisan tentang motif, perajin, komitmen kualitas, serta
            padu padan batik untuk perempuan masa kini.
          </p>
        </div>
      </section>
      </RevealOnScroll>

      {/* ===== FEATURED ARTICLE (Long-form Editorial) ===== */}
      <article className="border-t border-warm-stone-1 pt-section-md pb-section-md lg:pb-section-lg">
        {/* Article metadata header */}
        <div className="max-w-3xl mx-auto flex flex-col gap-gutter-md text-center">
          <span className="font-label text-label-md text-sogan-clay-text">
            FEATURED · {FEATURED_ARTICLE.kategori}
          </span>
          <h2 className="font-display text-headline-md-mobile md:text-headline-lg text-indigo-ink text-balance leading-[1.05]">
            {FEATURED_ARTICLE.title}{' '}
            <em className="italic text-biru-pesisir">{FEATURED_ARTICLE.titleAccent}</em>
          </h2>
          <div className="flex items-center justify-center gap-gutter-md font-label text-label-md text-ink-muted">
            <span>Oleh {FEATURED_ARTICLE.author}</span>
            <span className="h-1 w-1 rounded-full bg-warm-stone-2" aria-hidden="true" />
            <span>{FEATURED_ARTICLE.date}</span>
            <span className="h-1 w-1 rounded-full bg-warm-stone-2" aria-hidden="true" />
            <span>{FEATURED_ARTICLE.readTime}</span>
          </div>
        </div>

        {/* Dual hero images (editorial collage) */}
        <div className="pt-section-md grid grid-cols-1 md:grid-cols-5 gap-gutter-md md:gap-gutter-lg items-center">
          <div className="md:col-span-2 md:mt-section-md">
            {relatedProducts[0] && (
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-warm-stone-1 shadow-[0_20px_40px_rgba(26,34,56,0.15)]">
                <img
                  src={getProductImagePath(relatedProducts[0])}
                  alt={relatedProducts[0].name}
                  loading="lazy"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}
            <p className="pt-gutter-sm font-caption text-caption text-ink-muted italic">
              Vest Aplikasi Batik Cap, motif Sido Mukti. Koleksi Padu Padan Kerja.
            </p>
          </div>
          <div className="md:col-span-3">
            {heroProduct && (
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-warm-stone-1 shadow-[0_30px_60px_rgba(26,34,56,0.2)]">
                <img
                  src={getProductImagePath(heroProduct)}
                  alt={heroProduct.name}
                  loading="eager"
                  className="h-full w-full object-cover object-top"
                />
              </div>
            )}
            <p className="pt-gutter-sm font-caption text-caption text-ink-muted italic">
              One Set Kebaya Janggan dari koleksi Sekar Ayu. Dikerjakan di workshop Solo oleh perajin Batik Riana Kesuma.
            </p>
          </div>
        </div>

        {/* Article Body - long-form content */}
        <div className="pt-section-md max-w-2xl mx-auto flex flex-col gap-gutter-lg font-body text-body-lg text-indigo-ink/90 leading-relaxed">
          <p className="drop-cap">
            Batik Tjah Ayoe hadir sebagai lini kontemporer dari Batik Riana Kesuma, rumah batik yang berdiri di Solo sejak
            1997. Hampir tiga dekade terakhir, Riana Kesuma mengerjakan batik untuk perempuan Jawa dalam acara-acara besar.
            Kebaya pengantin, kain kondangan, kemben pengantin adat Solo. Semua dikerjakan di workshop Solo dengan tiga tahap
            kontrol kualitas yang jarang terlihat di balik hasil akhir.
          </p>

          <p>
            Ketika generasi baru perempuan Indonesia mulai mencari batik yang bisa masuk ke ruang kantor, pertemuan klien,
            atau makan malam bersama teman, kami melihat ada jarak. Batik yang kami buat sering berhenti di lemari karena
            orang menganggap batik hanya untuk kondangan. Batik Tjah Ayoe hadir untuk menjawab jarak itu.
          </p>

          <h3 className="font-headline text-title-lg text-indigo-ink pt-gutter-md">
            Tiga tahap sebelum sampai di lemari Anda
          </h3>

          <p>
            Setiap helai yang masuk ke katalog Batik Tjah Ayoe melewati tiga tahap kontrol kualitas internal.
            <strong className="text-indigo-ink"> Pre-washing</strong> untuk memastikan warna tidak luntur ketika sampai di tangan
            customer. <strong className="text-indigo-ink">Pengeringan ulang</strong> supaya tekstur dan stabilitas serat kain
            siap untuk penjahitan. <strong className="text-indigo-ink">Inspeksi akhir</strong> sesuai SOP Batik Riana Kesuma
            untuk memeriksa jahitan, warna, dan motif sebelum dikemas.
          </p>

          <p>
            Proses ini sering dianggap tidak efisien oleh produsen massal, tapi kami percaya kualitas adalah bentuk hormat
            kepada orang yang akan memakai. Perempuan yang membayar untuk kebaya atau outer batik berhak mendapatkan kain
            yang tidak mengecewakan di cucian pertama.
          </p>

          {/* Pull Quote */}
          <aside className="my-gutter-md p-gutter-xl bg-warm-stone-1 rounded-sm border-l-4 border-sogan-clay">
            <blockquote className="font-display italic text-title-lg md:text-headline-sm text-indigo-ink leading-snug">
              &ldquo;Kami percaya batik berhak hidup di lemari sehari-hari, bukan hanya tergantung menunggu undangan.&rdquo;
            </blockquote>
            <footer className="mt-gutter-md font-label text-label-md text-ink-muted">
              FILOSOFI BATIK TJAH AYOE
            </footer>
          </aside>

          <h3 className="font-headline text-title-lg text-indigo-ink pt-gutter-md">
            Dirancang untuk perempuan 28 sampai 40 tahun
          </h3>

          <p>
            Target pemakai kami adalah perempuan usia 28 sampai 40 tahun yang sudah mapan secara karier dan selera. Mereka
            punya pekerjaan, punya acara keluarga yang terus bergilir, punya waktu untuk weekend yang tenang. Kami merancang
            vest aplikasi untuk ruang kerja, kebaya janggan untuk kondangan, long outer untuk jalan sore, dan rok batik untuk
            hari biasa.
          </p>

          <p>
            Semua koleksi dibagi menjadi lima kelompok. Dua di antaranya adalah
            {' '}<Link to="/koleksi" className="text-biru-pesisir underline underline-offset-2">koleksi spesial</Link>{' '}
            bernama Sekar Ayu dan Vienna. Tiga lainnya dikelompokkan berdasarkan ritme pemakaian harian yaitu Padu Padan
            Kerja, Kebaya Acara Keluarga, dan Santai Akhir Pekan.
          </p>

          <h3 className="font-headline text-title-lg text-indigo-ink pt-gutter-md">
            Dari workshop Solo ke tujuh showroom
          </h3>

          <p>
            Setelah hampir tiga dekade, Batik Riana Kesuma tumbuh dari rumah batik keluarga menjadi tujuh titik showroom dan
            outlet. Kantor pusat kami di Bintaro, Tangerang Selatan. Workshop produksi tetap di Solo. Sisanya ada di mall
            besar Jakarta, yaitu Metro dan SOGO Pondok Indah Mall, Plaza Indonesia, Grand Indonesia, dan Sarinah Thamrin.
            Satu lagi di SOGO Tunjungan Plaza Surabaya.
          </p>

          <p>
            Website Batik Tjah Ayoe ini adalah jembatan baru kami untuk perempuan yang tidak sempat datang ke showroom.
            Semua 33 produk di katalog adalah produk resmi yang juga kami jual di outlet, dengan harga yang sama. Belanja
            online di sini sama amannya dengan datang langsung.
          </p>
        </div>

        {/* Produk yang dibahas - inline CTA */}
        {relatedProducts.length > 0 && (
          <div className="pt-section-md max-w-4xl mx-auto border-t border-warm-stone-1">
            <div className="flex flex-col gap-gutter-md pt-gutter-xl">
              <span className="font-label text-label-md text-sogan-clay-text">PRODUK YANG DISEBUT DALAM ARTIKEL</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-lg">
                {relatedProducts.map((product) => (
                  <Link
                    key={product.id}
                    to={`/produk/${product.slug}`}
                    className="group flex flex-col gap-gutter-sm"
                  >
                    <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-warm-stone-1">
                      <img
                        src={getProductImagePath(product)}
                        alt={product.name}
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition-transform duration-surface-enter group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-ink-muted">
                        {product.category.toUpperCase()}
                      </span>
                      <h4 className="font-body text-body-sm font-medium text-indigo-ink group-hover:text-biru-pesisir line-clamp-1">
                        {product.name}
                      </h4>
                      <span className="font-headline text-title-sm text-indigo-ink tabular-nums">
                        {formatRupiah(product.price)}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </article>

      {/* ===== JURNAL LAINNYA (Preview Grid) ===== */}
      <RevealOnScroll>
      <section className="py-section-md lg:py-section-lg border-t border-warm-stone-1">
        <div className="flex flex-col gap-gutter-xl">
          {/* Section header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm max-w-xl">
              <span className="font-label text-label-md text-sogan-clay-text">JURNAL LAINNYA</span>
              <h2 className="font-headline text-headline-sm-mobile md:text-headline-md text-indigo-ink text-balance">
                Cerita pendek dari dapur batik kami.
              </h2>
            </div>
            <p className="font-body text-body-md text-ink-muted max-w-sm">
              Enam tulisan pendek seputar koleksi, motif, perawatan, dan perjalanan brand. Full artikel akan hadir bertahap.
            </p>
          </div>

          {/* Filter chip kategori */}
          <div className="flex flex-wrap items-center gap-gutter-sm">
            <span className="font-label text-label-md text-ink-muted mr-gutter-sm">FILTER</span>
            {KATEGORI_FILTER.map((kat) => (
              <button
                key={kat}
                type="button"
                onClick={() => setActiveKategori(kat)}
                className={`rounded-full px-gutter-md py-gutter-xs font-body text-caption transition-colors ${
                  activeKategori === kat
                    ? 'bg-indigo-ink text-paper-white font-medium'
                    : 'bg-paper-white text-indigo-ink border border-warm-stone-1 hover:border-biru-pesisir'
                }`}
              >
                {kat}
              </button>
            ))}
          </div>

          {/* Article grid */}
          {filteredArticles.length === 0 ? (
            <div className="rounded-sm bg-warm-stone-1 p-gutter-xl text-center">
              <p className="font-body text-body-md text-indigo-ink">
                Belum ada tulisan untuk kategori ini. Coba filter lain.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-xl">
              {filteredArticles.map((article) => {
                const thumbProduct = PRODUCTS.find((p) => p.id === article.thumbProductId);
                return (
                  <article key={article.slug} className="group flex flex-col gap-gutter-md cursor-pointer">
                    <div className="relative aspect-[4/5] rounded-sm overflow-hidden bg-warm-stone-1">
                      {thumbProduct && (
                        <img
                          src={getProductImagePath(thumbProduct)}
                          alt={article.title}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition-transform duration-surface-enter group-hover:scale-105"
                        />
                      )}
                      <span className="absolute top-4 left-4 inline-flex items-center rounded-full bg-paper-white px-gutter-md py-gutter-xs font-label text-label-md text-indigo-ink shadow-sm">
                        {article.kategori}
                      </span>
                    </div>
                    <div className="flex flex-col gap-gutter-sm">
                      <h3 className="font-headline text-title-md text-indigo-ink group-hover:text-biru-pesisir transition-colors text-balance leading-snug">
                        {article.title}
                      </h3>
                      <p className="font-body text-body-sm text-ink-muted line-clamp-3">
                        {article.excerpt}
                      </p>
                      <div className="flex items-center justify-between pt-gutter-xs">
                        <span className="font-label text-label-md text-ink-muted">{article.readTime}</span>
                        <span className="font-label text-label-md text-sogan-clay-text italic">Segera hadir</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
      </RevealOnScroll>

      {/* ===== CTA SUBSCRIBE / ASISTEN ===== */}
      <RevealOnScroll>
      <section className="py-section-md lg:py-section-lg">
        <div className="rounded-lg bg-indigo-ink text-paper-white p-gutter-lg md:p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-lg">
          <div className="flex flex-col gap-gutter-sm max-w-xl">
            <span className="font-label text-label-md text-nyonya-rose">ASISTEN KURASI</span>
            <h2 className="font-headline text-title-lg md:text-headline-sm text-paper-white text-balance">
              Mau rekomendasi produk berdasarkan cerita ini?
            </h2>
            <p className="font-body text-body-sm md:text-body-md text-warm-stone-2">
              Tanya asisten AI kami untuk padu padan yang pas dengan acara, motif favorit, atau budget yang Anda siapkan.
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
