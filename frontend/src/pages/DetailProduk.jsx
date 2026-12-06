// src/pages/DetailProduk.jsx

import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import BatikArtwork from '../components/BatikArtwork';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { BRAND_KNOWLEDGE } from '../data/faq';
import { formatRupiah, getProductImagePath, getProductVariants, PRODUCTS } from '../data/products';
import { buildWhatsAppUrl, fetchSimilarProducts } from '../services/chatbotApi';

const SIZE_CHART_ROWS = [
  { size: 'S', ld: '96 cm', pinggang: '92 cm', bahu: '36 cm', panjang: '65 cm' },
  { size: 'M', ld: '100 cm', pinggang: '94 cm', bahu: '38 cm', panjang: '67 cm' },
  { size: 'L', ld: '104 cm', pinggang: '96 cm', bahu: '40 cm', panjang: '69 cm' },
  { size: 'XL', ld: '108 cm', pinggang: '98 cm', bahu: '42 cm', panjang: '71 cm' },
  { size: 'All Size', ld: '120 cm', pinggang: '—', bahu: '—', panjang: '70–77 cm' },
];

const CARE_CARDS = [
  {
    icon: 'water_drop',
    step: '01 · PENCUCIAN',
    title: 'Cuci Lembut dengan Lerak',
    desc: 'Gunakan sabun khusus batik (lerak) atau sampo lembut dengan air dingin. Hindari pemutih dan mesin cuci agar serat serta warna batik tetap terjaga.',
  },
  {
    icon: 'wb_twilight',
    step: '02 · PENGERINGAN',
    title: 'Anginkan di Tempat Teduh',
    desc: 'Peras perlahan tanpa dipelintir, lalu jemur di area teduh yang tidak terkena sinar matahari langsung agar motif tidak cepat pudar.',
  },
  {
    icon: 'iron',
    step: '03 · PENYETRIKAAN',
    title: 'Setrika Suhu Rendah',
    desc: 'Lapisi permukaan kain batik dengan kain katun tipis sebelum disetrika menggunakan suhu rendah hingga sedang.',
  },
  {
    icon: 'checkroom',
    step: '04 · PENYIMPANAN',
    title: 'Simpan Gantung & Kering',
    desc: 'Gunakan gantungan berlapis di lemari kering berventilasi baik untuk menjaga siluet potongan blus, vest, maupun kebaya.',
  },
];

export default function DetailProduk() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, showToast } = useCart();

  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];

  const colorOptions = product.color.split(',').map((c) => c.trim());
  const sizeOptions = product.size.includes(',')
    ? product.size.split(',').map((s) => s.trim())
    : [product.size];

  const imageVariants = useMemo(() => getProductVariants(product), [product]);

  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);
  const [selectedSize, setSelectedSize] = useState(sizeOptions[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('deskripsi');
  const [similarProducts, setSimilarProducts] = useState([]);
  const [isAiSimilar, setIsAiSimilar] = useState(false);

  const tabsSectionRef = useRef(null);

  const handleOpenSizeChart = () => {
    setActiveTab('sizechart');
    requestAnimationFrame(() => {
      if (!tabsSectionRef.current) return;
      if (window.__lenis) {
        window.__lenis.scrollTo(tabsSectionRef.current, { offset: -100 });
      } else {
        tabsSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  };

  const activeImage = useMemo(() => {
    if (imageVariants) {
      const matchedVariant = imageVariants.find((v) => v.color === selectedColor);
      if (matchedVariant) return matchedVariant.image;
    }
    return getProductImagePath(product);
  }, [imageVariants, selectedColor, product]);

  const scrollToTopInstant = () => {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    document.querySelectorAll('div, main, section').forEach((el) => {
      if (el.scrollTop > 0) {
        el.scrollTop = 0;
      }
    });
  };

  useEffect(() => {
    scrollToTopInstant();
    const rafId = requestAnimationFrame(scrollToTopInstant);

    const nextColors = product.color.split(',').map((c) => c.trim());
    const nextSizes = product.size.includes(',')
      ? product.size.split(',').map((s) => s.trim())
      : [product.size];

    setSelectedColor(nextColors[0]);
    setSelectedSize(nextSizes[0]);
    setQuantity(1);
    setActiveTab('deskripsi');

    let isMounted = true;
    const localBackup = PRODUCTS.filter(
      (p) =>
        p.id !== product.id &&
        (p.category === product.category || Math.abs(p.price - product.price) <= 200000)
    ).slice(0, 4);

    setSimilarProducts(localBackup);
    setIsAiSimilar(false);

    fetchSimilarProducts(product.id).then((res) => {
      if (!isMounted) return;
      if (res.ok && res.products.length > 0) {
        setSimilarProducts(res.products);
        setIsAiSimilar(true);
      }
    });

    return () => {
      isMounted = false;
      cancelAnimationFrame(rafId);
    };
  }, [slug, product.id, product.color, product.size, product.category, product.price]);

  const handleAddToCart = () => {
    addToCart(product, { color: selectedColor, size: selectedSize, quantity });
    showToast({
      title: 'BERHASIL DITAMBAHKAN',
      message: product.name,
      product: {
        color: selectedColor,
        size: selectedSize,
        quantity,
      },
    });
  };

  const handleBuyNow = () => {
    addToCart(product, { color: selectedColor, size: selectedSize, quantity });
    navigate('/checkout');
  };

  const whatsappConfirmLink = buildWhatsAppUrl(
    `Halo Admin Batik Tjah Ayoe, saya ingin konfirmasi ketersediaan stok untuk produk ${product.name} (${product.id}) varian warna ${selectedColor} ukuran ${selectedSize}.`
  );

  return (
    <>
      <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md">
        <nav aria-label="Breadcrumb" className="pt-gutter-xl">
          <span className="font-label text-label-md text-ink-muted">
            <Link to="/" className="hover:text-indigo-ink">Beranda</Link> /{' '}
            <Link to="/katalog" className="hover:text-indigo-ink">Katalog</Link> /{' '}
            <Link
              to={`/katalog?kategori=${encodeURIComponent(product.category)}`}
              className="hover:text-indigo-ink"
            >
              {product.category}
            </Link>{' '}
            / <span className="text-indigo-ink">{product.name}</span>
          </span>
        </nav>

        <section className="pt-gutter-xl pb-section-lg grid grid-cols-1 lg:grid-cols-2 gap-gutter-xl lg:gap-section-md items-start">
          {/* KIRI: Hero Image + Thumbnail Gallery / Detail Cards */}
          <div className="flex flex-col gap-gutter-md">
            <div className="relative h-[480px] md:h-[580px] rounded-sm overflow-hidden">
              <BatikArtwork product={product} imageOverride={activeImage} />
              <span className="absolute top-6 left-6 inline-flex items-center gap-gutter-sm rounded-full bg-paper-white px-gutter-md py-gutter-sm font-label text-label-md text-indigo-ink">
                <span className="h-2 w-2 rounded-full bg-sogan-clay" aria-hidden="true" />
                <span>Motif {product.motif}</span>
              </span>
              <div className="absolute inset-x-0 bottom-0 bg-indigo-ink/90 px-6 py-4 flex items-center justify-between">
                <span className="font-label text-label-md text-warm-stone-2">
                  PEWARNA {product.dyeType.toUpperCase()}
                </span>
                <span className="font-label text-label-md text-warm-stone-2">
                  {product.technique.toUpperCase()} · {product.isPreOrder ? 'PO 21 HARI' : 'READY STOCK'}
                </span>
              </div>
            </div>

            {imageVariants && imageVariants.length > 1 && (
              <div className="flex flex-col gap-gutter-sm">
                <span className="font-label text-label-md text-ink-muted tracking-wider">
                  GALERI VARIAN WARNA
                </span>
                <div className="grid grid-cols-3 gap-gutter-sm">
                  {imageVariants.map((variant) => {
                    const isActive = variant.color === selectedColor;
                    return (
                      <button
                        key={variant.color}
                        type="button"
                        onClick={() => setSelectedColor(variant.color)}
                        aria-pressed={isActive}
                        aria-label={`Lihat varian warna ${variant.color}`}
                        className={`group relative aspect-[3/4] rounded-sm overflow-hidden border-2 transition-all ${
                          isActive
                            ? 'border-indigo-ink shadow-[0_8px_20px_rgba(26,34,56,0.15)]'
                            : 'border-warm-stone-1 hover:border-biru-pesisir'
                        }`}
                      >
                        <img
                          src={variant.image}
                          alt={`Varian ${variant.color}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                        <span
                          className={`absolute inset-x-0 bottom-0 py-1 px-gutter-sm font-label text-label-md text-center ${
                            isActive ? 'bg-indigo-ink text-paper-white' : 'bg-paper-white/90 text-indigo-ink'
                          }`}
                        >
                          {variant.color}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!imageVariants && (
              <div className="grid grid-cols-2 gap-gutter-md">
                <div className="rounded-sm border border-warm-stone-1 bg-paper-white p-gutter-lg flex flex-col gap-gutter-xs">
                  <span className="material-symbols-outlined text-title-md text-sogan-clay-text" aria-hidden="true">
                    palette
                  </span>
                  <span className="font-label text-label-md text-ink-muted mt-gutter-xs">TEKNIK</span>
                  <span className="font-headline text-body-md text-indigo-ink line-clamp-2 leading-snug">
                    {product.technique}
                  </span>
                </div>
                <div className="rounded-sm border border-warm-stone-1 bg-paper-white p-gutter-lg flex flex-col gap-gutter-xs">
                  <span className="material-symbols-outlined text-title-md text-sogan-clay-text" aria-hidden="true">
                    water_drop
                  </span>
                  <span className="font-label text-label-md text-ink-muted mt-gutter-xs">PEWARNA</span>
                  <span className="font-headline text-body-md text-indigo-ink line-clamp-2 leading-snug">
                    {product.dyeType}
                  </span>
                </div>
                <div className="rounded-sm border border-warm-stone-1 bg-paper-white p-gutter-lg flex flex-col gap-gutter-xs">
                  <span className="material-symbols-outlined text-title-md text-sogan-clay-text" aria-hidden="true">
                    checkroom
                  </span>
                  <span className="font-label text-label-md text-ink-muted mt-gutter-xs">BAHAN</span>
                  <span className="font-headline text-body-md text-indigo-ink line-clamp-2 leading-snug">
                    {product.material}
                  </span>
                </div>
                <div className="rounded-sm border border-warm-stone-1 bg-paper-white p-gutter-lg flex flex-col gap-gutter-xs">
                  <span className="material-symbols-outlined text-title-md text-sogan-clay-text" aria-hidden="true">
                    auto_awesome
                  </span>
                  <span className="font-label text-label-md text-ink-muted mt-gutter-xs">MOTIF</span>
                  <span className="font-headline text-body-md text-indigo-ink line-clamp-2 leading-snug">
                    {product.motif}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* KANAN: Info Produk */}
          <div className="flex flex-col">
            <span className="font-label text-label-md text-sogan-clay-text mb-gutter-sm">
              {product.category.toUpperCase()} · KOLEKSI {product.collection.toUpperCase()}
            </span>
            <h1 className="font-headline text-headline-md-mobile md:text-headline-md text-indigo-ink mb-gutter-md">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-center gap-gutter-sm mb-gutter-lg">
              <span className="font-body text-caption text-sogan-clay-text font-medium tabular-nums">
                ★ {product.rating}
              </span>
              <span className="font-body text-caption text-ink-muted">·</span>
              <span
                className={`font-body text-caption font-medium ${
                  product.isPreOrder ? 'text-sogan-clay-text' : 'text-hijau-daun'
                }`}
              >
                {product.isPreOrder
                  ? `Pre-Order 21 Hari (Estimasi slot demo: ${product.stock})`
                  : `Ready Stock (${product.stock} pcs)`}
              </span>
              <span className="font-body text-caption text-ink-muted">·</span>
              <a
                href={whatsappConfirmLink}
                target="_blank"
                rel="noreferrer"
                className="font-body text-caption text-biru-pesisir hover:underline"
              >
                Cek stok via WA ↗
              </a>
            </div>

            <div className="pb-gutter-lg mb-gutter-lg border-b border-warm-stone-1">
              <span className="font-display text-headline-md text-indigo-ink tabular-nums">
                {formatRupiah(product.price)}
              </span>
            </div>

            <div className="flex flex-col gap-gutter-sm mb-gutter-lg">
              <span className="font-body text-caption font-medium text-indigo-ink">Varian Warna</span>
              <div className="flex flex-wrap gap-gutter-sm">
                {colorOptions.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setSelectedColor(c)}
                    className={`rounded-full px-gutter-md py-gutter-xs font-body text-caption transition-colors ${
                      selectedColor === c
                        ? 'bg-indigo-ink text-paper-white font-medium'
                        : 'border border-warm-stone-1 text-indigo-ink hover:border-biru-pesisir'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm mb-gutter-lg">
              <div className="flex items-center justify-between">
                <span className="font-body text-caption font-medium text-indigo-ink">Ukuran</span>
                <button
                  type="button"
                  onClick={handleOpenSizeChart}
                  className="font-body text-label-md text-biru-pesisir hover:underline"
                >
                  Lihat Size Chart (cm)
                </button>
              </div>
              <div className="flex flex-wrap gap-gutter-sm">
                {sizeOptions.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSelectedSize(sz)}
                    className={`rounded-sm px-gutter-md py-gutter-sm font-body text-caption transition-colors ${
                      selectedSize === sz
                        ? 'bg-indigo-ink text-paper-white font-medium'
                        : 'border border-warm-stone-1 text-indigo-ink hover:border-biru-pesisir'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-[140px_1fr] gap-gutter-sm mb-gutter-md">
              <div className="h-12 rounded-full border border-warm-stone-1 px-gutter-sm flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="h-8 w-8 rounded-full flex items-center justify-center text-indigo-ink hover:bg-warm-stone-1"
                >
                  −
                </button>
                <span className="font-body text-body-sm font-medium text-indigo-ink tabular-nums">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  className="h-8 w-8 rounded-full flex items-center justify-center text-indigo-ink hover:bg-warm-stone-1"
                >
                  +
                </button>
              </div>
              <button
                type="button"
                onClick={handleAddToCart}
                className="h-12 rounded-full bg-indigo-ink text-paper-white px-gutter-lg font-body text-body-sm font-medium flex items-center justify-center hover:bg-biru-pesisir transition-colors tabular-nums"
              >
                Tambah ke keranjang · {formatRupiah(product.price * quantity)}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm mb-gutter-md">
              <button
                type="button"
                onClick={handleBuyNow}
                className="h-12 rounded-full border border-indigo-ink text-indigo-ink font-body text-body-sm font-medium flex items-center justify-center hover:bg-indigo-ink hover:text-paper-white transition-colors"
              >
                Beli Sekarang
              </button>
              <a
                href={product.shopeeLink}
                target="_blank"
                rel="noreferrer"
                className="h-12 rounded-full bg-warm-stone-1 text-indigo-ink font-body text-body-sm font-medium flex items-center justify-center hover:bg-nyonya-rose transition-colors"
              >
                Beli di Shopee Resmi ↗
              </a>
            </div>

            <Link
              to={`/asisten?product=${encodeURIComponent(product.id)}`}
              className="h-11 rounded-full border border-biru-pesisir/50 text-biru-pesisir font-body text-caption font-medium flex items-center justify-center hover:bg-biru-pesisir hover:text-paper-white transition-colors mb-gutter-xl"
            >
              Tanya Asisten AI seputar ukuran atau alternatif produk ini →
            </Link>

            <div className="rounded-sm bg-warm-stone-1 p-gutter-lg flex flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-sogan-clay-text">
                CATATAN PRE-ORDER & KONFIRMASI STOK
              </span>
              <p className="font-body text-caption text-ink-muted">
                {BRAND_KNOWLEDGE.preOrderInfo} Untuk kepastian stok dan pemesanan ukuran custom, silakan hubungi admin via{' '}
                <a
                  href={whatsappConfirmLink}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-ink underline hover:text-biru-pesisir"
                >
                  WhatsApp 6281 3961 0577
                </a>
                .
              </p>
            </div>
          </div>
        </section>

        {/* Tabs Detail */}
        <section ref={tabsSectionRef} id="detail-tabs" className="pb-section-lg scroll-mt-24">
          <div className="flex items-center gap-gutter-xl border-b border-warm-stone-1 mb-gutter-xl overflow-x-auto">
            {[
              { id: 'deskripsi', label: 'Deskripsi Produk' },
              { id: 'sizechart', label: 'Size Chart (cm)' },
              { id: 'perawatan', label: 'Panduan Perawatan' },
              { id: 'retur', label: 'Pengiriman & Retur' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`pb-gutter-md font-body text-body-sm whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-b-2 border-indigo-ink font-medium text-indigo-ink'
                    : 'text-ink-muted hover:text-indigo-ink'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* TAB 1: DESKRIPSI PRODUK */}
          {activeTab === 'deskripsi' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
              <div className="lg:col-span-7 flex flex-col gap-gutter-md">
                <span className="font-label text-label-md text-sogan-clay-text">
                  KARAKTERISTIK &amp; CERITA KARYA
                </span>
                <p className="font-body text-body-md text-indigo-ink leading-relaxed">
                  {product.description}
                </p>
                <div className="rounded-sm border-l-2 border-sogan-clay bg-warm-stone-1/50 px-gutter-lg py-gutter-md">
                  <p className="font-body text-caption text-ink-muted leading-relaxed">
                    Dikerjakan secara teliti oleh perajin Batik Tjah Ayoe dengan memperhatikan kenyamanan jatuhnya bahan, ketajaman pola motif, serta detail jahitan butik untuk acara formal maupun kasual elegan.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-5 rounded-sm bg-paper-white border border-warm-stone-1 p-gutter-lg flex flex-col gap-gutter-md">
                <span className="font-label text-label-md text-ink-muted">
                  RINGKASAN SPESIFIKASI
                </span>
                <dl className="grid grid-cols-2 gap-x-gutter-md gap-y-gutter-md border-t border-warm-stone-1 pt-gutter-md">
                  <div>
                    <dt className="font-label text-label-md text-ink-muted">Motif</dt>
                    <dd className="font-body text-caption font-medium text-indigo-ink mt-0.5">
                      {product.motif}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-ink-muted">Teknik</dt>
                    <dd className="font-body text-caption font-medium text-indigo-ink mt-0.5">
                      {product.technique}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-ink-muted">Material</dt>
                    <dd className="font-body text-caption font-medium text-indigo-ink mt-0.5">
                      {product.material}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-ink-muted">Pewarna</dt>
                    <dd className="font-body text-caption font-medium text-indigo-ink mt-0.5">
                      {product.dyeType}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-ink-muted">Koleksi</dt>
                    <dd className="font-body text-caption font-medium text-indigo-ink mt-0.5">
                      {product.collection}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-label text-label-md text-ink-muted">Ketersediaan</dt>
                    <dd className="font-body text-caption font-medium text-biru-pesisir mt-0.5">
                      {product.isPreOrder ? 'Pre-Order (21 Hari)' : 'Ready Stock'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          )}

          {/* TAB 2: SIZE CHART (CM) */}
          {activeTab === 'sizechart' && (
            <div className="flex flex-col gap-gutter-md max-w-4xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-label text-label-md text-sogan-clay-text">
                  SIZE CHART PEREMPUAN — STANDAR BATIK RIANA KESUMA
                </span>
                <span className="font-body text-label-md text-ink-muted">
                  Toleransi pengukuran ±1–2 cm
                </span>
              </div>

              <div className="overflow-x-auto rounded-sm border border-warm-stone-1 bg-paper-white">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-warm-stone-1/70 border-b border-warm-stone-1 font-label text-label-md text-indigo-ink">
                      <th className="py-3.5 px-5">Ukuran</th>
                      <th className="py-3.5 px-5">Lingkar Dada (LD)</th>
                      <th className="py-3.5 px-5">Lingkar Pinggang</th>
                      <th className="py-3.5 px-5">Lebar Bahu</th>
                      <th className="py-3.5 px-5">Panjang Baju</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-warm-stone-1 font-body text-caption">
                    {SIZE_CHART_ROWS.map((row) => (
                      <tr key={row.size} className="hover:bg-warm-stone-1/40 transition-colors">
                        <td className="py-3.5 px-5 font-medium text-indigo-ink">{row.size}</td>
                        <td className="py-3.5 px-5 text-ink-muted tabular-nums">{row.ld}</td>
                        <td className="py-3.5 px-5 text-ink-muted tabular-nums">{row.pinggang}</td>
                        <td className="py-3.5 px-5 text-ink-muted tabular-nums">{row.bahu}</td>
                        <td className="py-3.5 px-5 text-ink-muted tabular-nums">{row.panjang}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-sm bg-warm-stone-1/60 border border-warm-stone-1 p-gutter-md flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="font-body text-caption text-ink-muted">
                  <strong className="font-medium text-indigo-ink">Ukuran Khusus:</strong> Tersedia juga ukuran{' '}
                  <span className="text-indigo-ink font-medium">XS</span>,{' '}
                  <span className="text-indigo-ink font-medium">3L</span>, serta layanan{' '}
                  <span className="text-biru-pesisir font-medium">Custom / Request by PO</span>.
                </p>
                <a
                  href={whatsappConfirmLink}
                  target="_blank"
                  rel="noreferrer"
                  className="font-body text-caption font-medium text-biru-pesisir hover:underline whitespace-nowrap"
                >
                  Konsultasi ukuran via WA ↗
                </a>
              </div>
            </div>
          )}

          {/* TAB 3: PANDUAN PERAWATAN */}
          {activeTab === 'perawatan' && (
            <div className="flex flex-col gap-gutter-lg">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md">
                {CARE_CARDS.map((card) => (
                  <div
                    key={card.step}
                    className="rounded-sm bg-paper-white border border-warm-stone-1 p-gutter-lg flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-sogan-clay-text">
                        {card.step}
                      </span>
                      <span className="material-symbols-outlined text-title-md text-sogan-clay-text" aria-hidden="true">
                        {card.icon}
                      </span>
                    </div>
                    <h3 className="font-headline text-body-md font-medium text-indigo-ink mt-1">
                      {card.title}
                    </h3>
                    <p className="font-body text-caption text-ink-muted leading-relaxed">
                      {card.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="rounded-sm bg-warm-stone-1/60 border border-warm-stone-1 p-gutter-md">
                <p className="font-body text-caption text-ink-muted leading-relaxed">
                  <strong className="font-medium text-indigo-ink">Catatan Perawatan Resmi:</strong>{' '}
                  {BRAND_KNOWLEDGE.careGuide}
                </p>
              </div>
            </div>
          )}

          {/* TAB 4: PENGIRIMAN & RETUR */}
          {activeTab === 'retur' && (
            <div className="flex flex-col gap-gutter-lg max-w-4xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
                <div className="rounded-sm bg-paper-white border border-warm-stone-1 p-gutter-lg flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-sogan-clay-text">
                      PENGEMASAN &amp; PENGIRIMAN
                    </span>
                    <span className="material-symbols-outlined text-title-md text-sogan-clay-text" aria-hidden="true">
                      local_shipping
                    </span>
                  </div>
                  <h3 className="font-headline text-title-sm text-indigo-ink">
                    Estimasi Proses Pesanan
                  </h3>
                  <ul className="font-body text-caption text-ink-muted space-y-2 leading-relaxed mt-1">
                    <li>
                      <strong className="text-indigo-ink font-medium">Ready Stock:</strong> Diproses dan dikirim dalam 1–2 hari kerja setelah konfirmasi.
                    </li>
                    <li>
                      <strong className="text-indigo-ink font-medium">Pre-Order (PO):</strong> Dijahit khusus dengan estimasi waktu pengerjaan 21 hari kerja.
                    </li>
                    <li>
                      Dikemas rapi menggunakan kotak pelindung kain eksklusif Batik Tjah Ayoe.
                    </li>
                  </ul>
                </div>

                <div className="rounded-sm bg-paper-white border border-warm-stone-1 p-gutter-lg flex flex-col gap-gutter-sm">
                  <div className="flex items-center justify-between">
                    <span className="font-label text-label-md text-biru-pesisir">
                      GARANSI &amp; PENUKARAN
                    </span>
                    <span className="material-symbols-outlined text-title-md text-biru-pesisir" aria-hidden="true">
                      published_with_changes
                    </span>
                  </div>
                  <h3 className="font-headline text-title-sm text-indigo-ink">
                    Ketentuan Retur &amp; Tukar Ukuran
                  </h3>
                  <ul className="font-body text-caption text-ink-muted space-y-2 leading-relaxed mt-1">
                    <li>
                      Sertakan video unboxing tanpa jeda untuk klaim kerusakan atau ketidaksesuaian pesanan.
                    </li>
                    <li>
                      Produk dalam kondisi belum dicuci, belum dipakai, serta label/tag masih terpasang utuh.
                    </li>
                    <li>
                      Hubungi admin WhatsApp untuk pengecekan ketersediaan stok ukuran pengganti.
                    </li>
                  </ul>
                </div>
              </div>

              <div className="rounded-sm bg-warm-stone-1/60 border border-warm-stone-1 p-gutter-md">
                <p className="font-body text-caption text-ink-muted leading-relaxed">
                  <strong className="font-medium text-indigo-ink">Kebijakan Resmi Toko:</strong>{' '}
                  {BRAND_KNOWLEDGE.returnPolicy}
                </p>
              </div>
            </div>
          )}
        </section>
      </div>

      <section className="bg-warm-stone-1 py-section-md">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-indigo-ink">
              <em className="italic text-biru-pesisir">Alternatif serupa</em> dalam range harga ±20%
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {similarProducts.map((item) => (
              <div
                key={item.id}
                className="rounded-sm bg-paper-white p-gutter-md flex flex-col justify-between gap-gutter-sm h-full"
              >
                <ProductCard product={item} imageHeight="h-64" />
                {item.alasanRekomendasi && (
                  <p className="font-body text-[11px] text-biru-pesisir border-t border-warm-stone-1 pt-2">
                    {item.alasanRekomendasi}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}