// src/pages/Cerita.jsx
import { Link } from 'react-router-dom';
import { formatRupiah, PRODUCTS } from '../data/products';

export default function Cerita() {
  const featuredProduct = PRODUCTS[1];

  return (
    <>
      <section className="relative overflow-hidden bg-warm-stone-1 pt-section-md pb-12">
        <div className="relative max-w-3xl mx-auto px-gutter-lg text-center flex flex-col items-center">
          <span className="font-label text-label-md text-sogan-clay-text mb-gutter-md">JURNAL · MOTIF</span>
          <h1 className="font-display text-display-lg-mobile md:text-display-lg text-indigo-ink text-balance">
            <em className="italic text-biru-pesisir">Sekar Jagad:</em> peta dunia yang dikenakan perempuan.
          </h1>
          <div className="mt-gutter-lg flex flex-wrap items-center justify-center gap-gutter-md font-body text-caption text-ink-muted">
            <span>Oleh Riana Kusuma</span>
            <span>·</span>
            <span>22 Nov 2026</span>
            <span>·</span>
            <span>7 menit membaca</span>
          </div>
        </div>
      </section>

      <article className="max-w-3xl mx-auto px-gutter-lg pt-section-md pb-section-lg flex flex-col gap-gutter-lg">
        <p className="drop-cap font-body text-body-lg text-indigo-ink leading-relaxed">
          Sekar Jagad datang dari dua kata: sekar, bunga, dan jagad, dunia. Di Yogyakarta dan Solo motif ini dipakai untuk menandai perempuan yang punya cerita untuk dibawa pulang — ada yang menerjemahkan sebagai &ldquo;peta dunia,&rdquo; ada yang sebagai &ldquo;bunga semesta.&rdquo; Keduanya sama benarnya.
        </p>

        <p className="font-body text-body-lg text-ink-muted leading-relaxed">
          Yang membuat motif ini unik adalah struktur kembang-nya: bidang-bidang berpetak yang masing-masing berisi motif sendiri — kawung di satu petak, parang di sebelahnya, lung-lungan di petak ketiga.
        </p>

        <blockquote className="my-gutter-xl rounded-sm bg-warm-stone-1 p-gutter-xl md:p-12 text-center flex flex-col items-center gap-gutter-md">
          <span className="material-symbols-outlined text-headline-md text-sogan-clay-text" aria-hidden="true">format_quote</span>
          <p className="font-display italic text-title-lg md:text-headline-sm text-indigo-ink">
            &ldquo;Perempuan yang pakai Sekar Jagad bukan mengatakan &lsquo;lihat saya.&rsquo; Mereka mengatakan &lsquo;saya sudah pergi ke tempat yang jauh, dan saya kembali.&rsquo;&rdquo;
          </p>
          <span className="font-label text-label-md text-ink-muted">— TRADISI LISAN KRATON YOGYAKARTA</span>
        </blockquote>

        <div className="my-gutter-lg rounded-sm border border-warm-stone-1 p-gutter-xl flex flex-col sm:flex-row items-start sm:items-center gap-gutter-lg">
          <div className="h-36 w-28 shrink-0 rounded-sm bg-indigo-ink overflow-hidden">
            <img src={featuredProduct.image} alt={featuredProduct.name} className="h-full w-full object-cover object-top" />
          </div>
          <div className="flex-1 flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-sogan-clay-text">PRODUK YANG DIBAHAS</span>
            <h2 className="font-headline text-title-md text-indigo-ink">{featuredProduct.name}</h2>
            <p className="font-body text-caption text-ink-muted tabular-nums">
              Motif {featuredProduct.motif} hand-drawn · {formatRupiah(featuredProduct.price)}
            </p>
          </div>
          <Link
            to={`/produk/${featuredProduct.slug}`}
            className="shrink-0 rounded-full bg-indigo-ink text-paper-white px-gutter-lg py-gutter-sm font-body text-caption font-medium hover:bg-biru-pesisir transition-colors"
          >
            Lihat produk
          </Link>
        </div>
      </article>
    </>
  );
}