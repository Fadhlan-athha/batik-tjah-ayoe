import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-indigo-ink text-paper-white pt-section-md pb-gutter-xl">
      <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md flex flex-col gap-section-md">
        <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-gutter-xl">
          <div className="lg:col-span-2 flex flex-col gap-gutter-md">
            <span className="font-display text-headline-sm text-paper-white">Tjah Ayoe</span>
            <p className="font-body text-body-sm text-warm-stone-2 max-w-xs text-balance">
              Lini kontemporer dari Batik Riana Kesuma (Solo, est. 1997). Melestarikan warisan wastra Jawa untuk keseharian perempuan modern.
            </p>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-warm-stone-2">KATALOG</span>
            <Link to="/katalog" className="font-body text-body-sm text-paper-white hover:text-nyonya-rose">
              Semua 33 Produk
            </Link>
            <Link to="/katalog?kategori=Atasan+Batik" className="font-body text-body-sm text-paper-white hover:text-nyonya-rose">
              Atasan Batik
            </Link>
            <Link to="/katalog?kategori=Set+Pakaian+Tradisional" className="font-body text-body-sm text-paper-white hover:text-nyonya-rose">
              Set Kebaya + Rok
            </Link>
            <Link to="/koleksi" className="font-body text-body-sm text-paper-white hover:text-nyonya-rose">
              Koleksi Sekar Ayu & Vienna
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-warm-stone-2">TENTANG</span>
            <Link to="/tentang" className="font-body text-body-sm text-paper-white hover:text-nyonya-rose">
              Tentang Kami
            </Link>
            <Link to="/cerita" className="font-body text-body-sm text-paper-white hover:text-nyonya-rose">
              Jurnal Motif
            </Link>
            <Link to="/asisten" className="font-body text-body-sm text-paper-white hover:text-nyonya-rose">
              Asisten Motif AI
            </Link>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-warm-stone-2">HUBUNGI & TOKO</span>
            <a
              href="https://wa.me/628139610577"
              target="_blank"
              rel="noreferrer"
              className="font-body text-body-sm text-paper-white hover:text-nyonya-rose"
            >
              WA 6281 3961 0577
            </a>
            <span className="font-body text-body-sm text-paper-white">IG & Shopee @batik.tjahayoe</span>
            <span className="font-body text-body-sm text-paper-white">Showroom Bintaro & Solo</span>
          </div>
        </div>

        <div className="pt-gutter-xl border-t border-ink-muted flex flex-col sm:flex-row items-center justify-between gap-gutter-sm font-body text-label-md text-warm-stone-2">
          <span>© 2026 Batik Tjah Ayoe by Riana Kesuma · Semua hak cipta dilindungi</span>
          <span>Pengiriman dari Tangerang Selatan</span>
        </div>
      </div>
    </footer>
  );
}