import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { StaggerContainer, StaggerItem } from '../components/motion';
import { CATEGORIES, PRODUCTS } from '../data/products';

// Grup motif untuk filter chip - urutan dari klasik Solo ke varian pesisir
// Setiap grup (kecuali "Bunga / Floral" dan "Stripe / Geometris") memakai
// substring match ke field motif di products.js
const MOTIF_GROUPS = ['Semua', 'Sido Mukti', 'Parang', 'Lereng', 'Buketan', 'Encim', 'Bunga / Floral', 'Stripe / Geometris', 'Polos'];
// Bahan utama dari 33 produk katalog BTA
// Filter pakai .includes() - jadi "Duchess" otomatis match "Satin Duchess" juga
const MATERIALS = ['Katun', 'Duchess', 'Organza'];
// Teknik pembuatan yang dipakai BTA - sesuai data katalog 33 produk
// Opnaisel = teknik jahitan khas untuk aksen dekoratif pada blus/kebaya
const TECHNIQUES = ['Batik Cap', 'Batik Kombinasi', 'Batik Printing', 'Opnaisel'];

// ============================================================
// Komponen Katalog - Halaman direktori 33 produk Batik Tjah Ayoe
//
// Fitur:
// - Search: cari produk berdasarkan nama, deskripsi, motif, warna, bahan
// - Filter: kategori (5 chip), motif (9 chip), bahan, teknik, harga, ketersediaan
// - Sort: default, harga terendah, harga tertinggi, rating tertinggi
// - Query param ?kategori=X: pre-select kategori saat halaman dibuka dari Link
// - Reset: hapus semua filter aktif dengan satu klik
// - Empty state: tampilkan pesan ketika kombinasi filter tidak hasilkan produk
// ============================================================
export default function Katalog() {
  const [searchParams] = useSearchParams();
  const initialCategory = searchParams.get('kategori') || 'Semua';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [selectedMotif, setSelectedMotif] = useState('Semua');
  const [selectedMaterials, setSelectedMaterials] = useState([]);
  const [selectedTechniques, setSelectedTechniques] = useState([]);
  const [stockFilter, setStockFilter] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [sortBy, setSortBy] = useState('default');

  const toggleItem = (setList, value) => {
    setList((prev) => (prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]));
  };

  const resetAll = () => {
    setSearchQuery('');
    setSelectedCategory('Semua');
    setSelectedMotif('Semua');
    setSelectedMaterials([]);
    setSelectedTechniques([]);
    setStockFilter('all');
    setPriceRange('all');
    setSortBy('default');
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const result = PRODUCTS.filter((p) => {
      if (q) {
        const hay = `${p.name} ${p.description} ${p.motif} ${p.color} ${p.material}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (selectedCategory !== 'Semua' && p.category !== selectedCategory) return false;

      if (selectedMotif !== 'Semua') {
        const m = p.motif.toLowerCase();
        if (selectedMotif === 'Bunga / Floral' && !/bunga|floral|buketan/.test(m)) return false;
        else if (selectedMotif === 'Stripe / Geometris' && !/stripe|grid|polkadot|origami|ceplok/.test(m)) return false;
        else if (
          selectedMotif !== 'Bunga / Floral' &&
          selectedMotif !== 'Stripe / Geometris' &&
          !m.includes(selectedMotif.toLowerCase())
        ) {
          return false;
        }
      }

      if (selectedMaterials.length > 0 && !selectedMaterials.some((mat) => p.material.includes(mat))) {
        return false;
      }
      if (selectedTechniques.length > 0 && !selectedTechniques.includes(p.technique)) {
        return false;
      }
      if (stockFilter === 'ready' && p.isPreOrder) return false;
      if (stockFilter === 'po' && !p.isPreOrder) return false;

      if (priceRange === 'under800' && p.price >= 800000) return false;
      if (priceRange === '800to1100' && (p.price < 800000 || p.price > 1100000)) return false;
      if (priceRange === 'over1100' && p.price <= 1100000) return false;

      return true;
    });

    if (sortBy === 'termurah') return [...result].sort((a, b) => a.price - b.price);
    if (sortBy === 'termahal') return [...result].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') return [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [searchQuery, selectedCategory, selectedMotif, selectedMaterials, selectedTechniques, stockFilter, priceRange, sortBy]);

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-lg md:px-section-md">
      <nav aria-label="Breadcrumb" className="pt-gutter-xl">
        <span className="font-label text-label-md text-ink-muted">
          <Link to="/" className="hover:text-indigo-ink">Beranda</Link> /{' '}
          <span className="text-indigo-ink">Katalog ({PRODUCTS.length} Produk)</span>
        </span>
      </nav>

      <section className="pt-gutter-xl pb-gutter-xl flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm">
          <span className="font-label text-label-md text-sogan-clay-text">DIREKTORI PRODUK</span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-indigo-ink">
            Katalog <em className="italic text-biru-pesisir">lengkap</em>
          </h1>
          <p className="font-body text-body-md text-ink-muted max-w-lg">
            Menampilkan {filteredProducts.length} dari {PRODUCTS.length} produk resmi Batik Tjah Ayoe berdasarkan kategori pakaian, motif, bahan, dan teknik pembatikan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kebaya, encim, parang, navy..."
            className="rounded-full bg-paper-white border border-warm-stone-1 px-gutter-md py-gutter-sm font-body text-caption text-indigo-ink placeholder:text-ink-muted focus:border-biru-pesisir focus:ring-biru-pesisir"
          />
          <select
            aria-label="Urutkan produk"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-full bg-paper-white border border-warm-stone-1 px-gutter-md py-gutter-sm font-body text-caption text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
          >
            <option value="default">Urutan Katalog</option>
            <option value="termurah">Harga Terendah</option>
            <option value="termahal">Harga Tertinggi</option>
            <option value="rating">Rating Tertinggi</option>
          </select>
        </div>
      </section>

      {/* Filter Chip Kategori & Motif */}
      <section className="pb-gutter-lg flex flex-col gap-gutter-md border-b border-warm-stone-1">
        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-md text-ink-muted mr-gutter-sm">KATEGORI</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`rounded-full px-gutter-md py-gutter-sm font-body text-caption transition-colors ${
                selectedCategory === cat
                  ? 'bg-indigo-ink text-paper-white font-medium'
                  : 'bg-paper-white text-indigo-ink border border-warm-stone-1 hover:border-biru-pesisir'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-gutter-sm">
          <span className="font-label text-label-md text-ink-muted mr-gutter-sm">MOTIF</span>
          {MOTIF_GROUPS.map((motif) => (
            <button
              key={motif}
              type="button"
              onClick={() => setSelectedMotif(motif)}
              className={`rounded-full px-gutter-md py-gutter-xs font-body text-caption transition-colors ${
                selectedMotif === motif
                  ? 'bg-biru-pesisir text-paper-white font-medium'
                  : 'bg-paper-white text-indigo-ink border border-warm-stone-1 hover:border-biru-pesisir'
              }`}
            >
              {motif}
            </button>
          ))}
        </div>
      </section>

      {/* Sidebar Filter + Grid */}
      <section className="pt-gutter-xl pb-section-lg grid grid-cols-1 lg:grid-cols-[240px_1fr] gap-gutter-xl lg:gap-12 items-start">
        <aside className="flex flex-col gap-gutter-xl lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:pr-2 lg:scrollbar-thin">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-md text-ink-muted">FILTER DETAIL</span>
            <button type="button" onClick={resetAll} className="font-body text-label-md text-biru-pesisir hover:underline">
              Reset
            </button>
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-body text-caption font-medium text-indigo-ink">Rentang Harga</h2>
            {[
              { id: 'all', label: 'Semua (Rp 625K – 1,57jt)' },
              { id: 'under800', label: 'Di bawah Rp 800K' },
              { id: '800to1100', label: 'Rp 800K – 1,1jt' },
              { id: 'over1100', label: 'Di atas Rp 1,1jt' },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-gutter-sm font-body text-caption text-ink-muted cursor-pointer">
                <input
                  type="radio"
                  name="priceRange"
                  checked={priceRange === opt.id}
                  onChange={() => setPriceRange(opt.id)}
                  className="border-warm-stone-2 text-biru-pesisir focus:ring-biru-pesisir"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-body text-caption font-medium text-indigo-ink">Ketersediaan</h2>
            {[
              { id: 'all', label: 'Semua status' },
              { id: 'ready', label: 'Ready Stock' },
              { id: 'po', label: 'Pre-Order (21 Hari)' },
            ].map((opt) => (
              <label key={opt.id} className="flex items-center gap-gutter-sm font-body text-caption text-ink-muted cursor-pointer">
                <input
                  type="radio"
                  name="stockFilter"
                  checked={stockFilter === opt.id}
                  onChange={() => setStockFilter(opt.id)}
                  className="border-warm-stone-2 text-biru-pesisir focus:ring-biru-pesisir"
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-body text-caption font-medium text-indigo-ink">Bahan</h2>
            {MATERIALS.map((mat) => (
              <label key={mat} className="flex items-center gap-gutter-sm font-body text-caption text-ink-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedMaterials.includes(mat)}
                  onChange={() => toggleItem(setSelectedMaterials, mat)}
                  className="rounded-sm border-warm-stone-2 text-biru-pesisir focus:ring-biru-pesisir"
                />
                <span>{mat}</span>
              </label>
            ))}
          </div>

          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-body text-caption font-medium text-indigo-ink">Teknik Pembuatan</h2>
            {TECHNIQUES.map((tech) => (
              <label key={tech} className="flex items-center gap-gutter-sm font-body text-caption text-ink-muted cursor-pointer">
                <input
                  type="checkbox"
                  checked={selectedTechniques.includes(tech)}
                  onChange={() => toggleItem(setSelectedTechniques, tech)}
                  className="rounded-sm border-warm-stone-2 text-biru-pesisir focus:ring-biru-pesisir"
                />
                <span>{tech}</span>
              </label>
            ))}
          </div>

          <Link
            to="/asisten"
            className="rounded-sm bg-warm-stone-1 p-gutter-lg flex flex-col gap-gutter-xs hover:ring-1 hover:ring-biru-pesisir transition-all"
          >
            <span className="font-label text-label-md text-sogan-clay-text">BUTUH REKOMENDASI?</span>
            <h3 className="font-headline text-title-sm text-indigo-ink">Tanya asisten motif</h3>
            <p className="font-body text-label-md text-ink-muted">
              Cari berdasarkan budget, acara, bahan adem, atau alternatif stok.
            </p>
          </Link>
        </aside>

        <div>
          {filteredProducts.length === 0 ? (
            <div className="rounded-sm bg-warm-stone-1 p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <p className="font-headline text-title-md text-indigo-ink">
                Tidak ada produk yang cocok dengan filter tersebut.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="rounded-full bg-indigo-ink text-paper-white px-gutter-lg py-gutter-sm font-body text-body-sm"
              >
                Reset semua filter
              </button>
            </div>
          ) : (
            <StaggerContainer
              stagger={0.06}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter-lg items-stretch"
            >
              {filteredProducts.map((product) => (
                <StaggerItem key={product.id} className="h-full">
                  <ProductCard product={product} showMotif imageHeight="h-72" />
                </StaggerItem>
              ))}
            </StaggerContainer>
          )}
        </div>
      </section>
    </div>
  );
}