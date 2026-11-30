// src/pages/DetailProduk.jsx
//
// Halaman Detail Produk - menampilkan 1 produk lengkap dengan:
// - Hero image (yang berubah mengikuti varian warna kalau produk punya)
// - Thumbnail gallery / Detail cards di bawah hero image (mengisi gap)
// - Info produk kanan: nama, harga, varian, ukuran, qty, CTA
// - Toast notification "produk masuk keranjang" (via CartContext)
// - Tabs detail: Deskripsi, Size Chart, Perawatan, Pengiriman & Retur
// - Rekomendasi alternatif (AI atau fallback)
//
// PERUBAHAN PENTING:
// - Varian warna klik → gambar hero ganti (pakai getProductVariants)
// - Tombol "Tambah ke Keranjang" TIDAK redirect lagi, hanya trigger toast
// - Tombol "Simulasi Checkout" tetap redirect ke /checkout
// - Gap di bawah hero image diisi thumbnail (kalau punya varian) atau
//   mini cards detail produk (teknik, pewarna, bahan, motif)

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { RevealOnScroll, StaggerContainer, StaggerItem, FadeIn, SlideIn } from '../components/motion';
import BatikArtwork from '../components/BatikArtwork';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';
import { BRAND_KNOWLEDGE } from '../data/faq';
import { formatRupiah, getProductImagePath, getProductVariants, PRODUCTS } from '../data/products';
import { buildWhatsAppUrl, fetchSimilarProducts } from '../services/chatbotApi';

export default function DetailProduk() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, showToast } = useCart();

  const product = PRODUCTS.find((p) => p.slug === slug) || PRODUCTS[0];

  // Dapatkan opsi warna & ukuran dari field product
  const colorOptions = product.color.split(',').map((c) => c.trim());
  const sizeOptions = product.size.includes(',')
    ? product.size.split(',').map((s) => s.trim())
    : [product.size];

  // Dapatkan multi-image variants (ID001 & ID011 saja yang punya)
  // Returns null kalau produk tidak punya varian image, array kalau punya
  const imageVariants = useMemo(() => getProductVariants(product), [product]);

  const [selectedColor, setSelectedColor] = useState(colorOptions[0]);
  const [selectedSize, setSelectedSize] = useState(sizeOptions[0]);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('deskripsi');
  const [similarProducts, setSimilarProducts] = useState([]);
  const [isAiSimilar, setIsAiSimilar] = useState(false);

  // Resolve image berdasarkan warna yang dipilih
  // Kalau produk punya image variants, cari yang color-nya match
  // Kalau tidak, pakai default image dari getProductImagePath
  const activeImage = useMemo(() => {
    if (imageVariants) {
      const matchedVariant = imageVariants.find((v) => v.color === selectedColor);
      if (matchedVariant) return matchedVariant.image;
    }
    return getProductImagePath(product);
  }, [imageVariants, selectedColor, product]);

  // Reset state saat produk berubah (user navigasi ke produk lain)
  useEffect(() => {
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
    };
  }, [product.id, product.color, product.size, product.category, product.price]);

  // Handler "Tambah ke Keranjang" - TIDAK redirect, hanya trigger toast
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

  // Handler "Simulasi Checkout" - add to cart + redirect ke /checkout
  const handleBuyNow = () => {
    addToCart(product, { color: selectedColor, size: selectedSize, quantity });
    navigate('/checkout');
  };

  const whatsappConfirmLink = buildWhatsAppUrl(
    `Halo Admin Batik Tjah Ayoe, saya ingin konfirmasi ketersediaan stok riil untuk produk ${product.name} (${product.id}) varian warna ${selectedColor} ukuran ${selectedSize}.`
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
            {/* Hero image (ganti sesuai selectedColor kalau punya varian) */}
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

            {/* ============================================================
                THUMBNAIL GALLERY (hanya muncul kalau produk punya varian warna)
                Clickable thumbnails untuk ganti selectedColor langsung dari sini
                ============================================================ */}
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

            {/* ============================================================
                DETAIL CARDS (hanya muncul kalau produk TIDAK punya varian warna)
                Mini cards info teknik/pewarna/material/motif biar gap ga kosong
                ============================================================ */}
            {/* Detail cards grid 2x2 - mengisi gap kolom kiri utk produk tanpa varian image */}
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

          {/* KANAN: Info Produk (tetap seperti design asli) */}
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
                  : `Ready Stock (Estimasi demo: ${product.stock} pcs)`}
              </span>
              <span className="font-body text-caption text-ink-muted">·</span>
              <a
                href={whatsappConfirmLink}
                target="_blank"
                rel="noreferrer"
                className="font-body text-caption text-biru-pesisir hover:underline"
              >
                Cek stok riil WA ↗
              </a>
            </div>

            <div className="pb-gutter-lg mb-gutter-lg border-b border-warm-stone-1">
              <span className="font-display text-headline-md text-indigo-ink tabular-nums">
                {formatRupiah(product.price)}
              </span>
            </div>

            {/* Pilihan Warna - saat diklik, gambar hero di kiri ikut berubah */}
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

            {/* Pilihan Ukuran */}
            <div className="flex flex-col gap-gutter-sm mb-gutter-lg">
              <div className="flex items-center justify-between">
                <span className="font-body text-caption font-medium text-indigo-ink">Ukuran</span>
                <button
                  type="button"
                  onClick={() => setActiveTab('sizechart')}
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

            {/* Kuantitas & Tombol Tambah Keranjang (tidak redirect, trigger toast) */}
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

            {/* Simulasi Checkout (redirect ke /checkout) + Shopee (external) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm mb-gutter-md">
              <button
                type="button"
                onClick={handleBuyNow}
                className="h-12 rounded-full border border-indigo-ink text-indigo-ink font-body text-body-sm font-medium flex items-center justify-center hover:bg-indigo-ink hover:text-paper-white transition-colors"
              >
                Simulasi Checkout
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
                {BRAND_KNOWLEDGE.preOrderInfo} Untuk kepastian stok riil dan pemesanan ukuran custom, silakan hubungi admin via{' '}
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
        <section className="pb-section-lg">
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

          <div className="font-body text-body-md text-ink-muted max-w-3xl leading-relaxed">
            {activeTab === 'deskripsi' && <p>{product.description}</p>}
            {activeTab === 'sizechart' && <p>{BRAND_KNOWLEDGE.sizeChart}</p>}
            {activeTab === 'perawatan' && <p>{BRAND_KNOWLEDGE.careGuide}</p>}
            {activeTab === 'retur' && <p>{BRAND_KNOWLEDGE.returnPolicy}</p>}
          </div>
        </section>
      </div>

      <section className="bg-warm-stone-1 py-section-md">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md flex flex-col gap-gutter-xl">
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <h2 className="font-headline text-headline-sm text-indigo-ink">
              <em className="italic text-biru-pesisir">Alternatif serupa</em> dalam range harga ±20%
            </h2>
            {isAiSimilar && (
              <span className="rounded-full bg-paper-white px-gutter-md py-1 font-label text-label-md text-biru-pesisir">
                Rekomendasi AI · Weighted Similarity
              </span>
            )}
          </div>

          <StaggerContainer stagger={0.08} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-md items-stretch">
            {similarProducts.map((item) => (
              <StaggerItem key={item.id} className="h-full">
              <div className="rounded-sm bg-paper-white p-gutter-md flex flex-col justify-between gap-gutter-sm h-full">
                <ProductCard product={item} imageHeight="h-64" />
                {item.alasanRekomendasi && (
                  <p className="font-body text-[11px] text-biru-pesisir border-t border-warm-stone-1 pt-2">
                    {item.alasanRekomendasi}
                  </p>
                )}
              </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>
    </>
  );
}
