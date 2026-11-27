import { useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import { COLLECTIONS, PRODUCTS } from '../data/products';

export default function Koleksi() {
  const [activeCollection, setActiveCollection] = useState('Semua');

  const visibleCollections =
    activeCollection === 'Semua'
      ? COLLECTIONS
      : COLLECTIONS.filter((col) => col.id === activeCollection);

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-lg md:px-section-md">
      <nav aria-label="Breadcrumb" className="pt-gutter-xl">
        <span className="font-label text-label-md text-ink-muted">
          <Link to="/" className="hover:text-indigo-ink">Beranda</Link> /{' '}
          <span className="text-indigo-ink">Koleksi Kurasi</span>
        </span>
      </nav>

      {/* Header Penjelas Koleksi vs Katalog */}
      <section className="pt-gutter-xl pb-gutter-xl border-b border-warm-stone-1 flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-sm max-w-2xl">
          <span className="font-label text-label-md text-sogan-clay-text">SERI DESAIN & OCCASION</span>
          <h1 className="font-display text-display-md-mobile md:text-display-md text-indigo-ink">
            Koleksi <em className="italic text-biru-pesisir">tematik</em> Tjah Ayoe
          </h1>
          <p className="font-body text-body-md text-ink-muted">
            Berbeda dengan <Link to="/katalog" className="text-biru-pesisir underline">Katalog</Link> yang mengelompokkan 33 produk berdasarkan jenis potongan pakaian (Blus, Kebaya, Outer, Rok), halaman <strong>Koleksi</strong> mengurasi rilisan tematik seperti seri <strong>Sekar Ayu</strong> dan <strong>Vienna</strong> serta gaya pemakaian harian.
          </p>
        </div>

        <div className="flex flex-wrap gap-gutter-sm">
          {['Semua', ...COLLECTIONS.map((c) => c.id)].map((name) => (
            <button
              key={name}
              type="button"
              onClick={() => setActiveCollection(name)}
              className={`rounded-full px-gutter-md py-gutter-sm font-body text-caption transition-colors ${
                activeCollection === name
                  ? 'bg-indigo-ink text-paper-white font-medium'
                  : 'bg-paper-white text-indigo-ink border border-warm-stone-1 hover:border-biru-pesisir'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      </section>

      {/* Daftar Section Per Koleksi */}
      <div className="py-section-md flex flex-col gap-section-md">
        {visibleCollections.map((col) => {
          const items = PRODUCTS.filter((p) => p.collection === col.id);
          return (
            <section key={col.id} className="flex flex-col gap-gutter-lg">
              <div className="rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
                <div className="flex flex-col gap-gutter-xs max-w-xl">
                  <span className="font-label text-label-md text-sogan-clay-text">{col.badge}</span>
                  <h2 className="font-headline text-headline-sm text-indigo-ink">{col.title}</h2>
                  <p className="font-body text-body-sm text-ink-muted">{col.subtitle}</p>
                </div>
                <span className="self-start md:self-auto rounded-full bg-paper-white px-gutter-md py-gutter-xs font-label text-label-md text-indigo-ink tabular-nums">
                  {items.length} PRODUK DALAM KOLEKSI
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter-lg items-stretch">
                {items.map((product) => (
                  <ProductCard key={product.id} product={product} showMotif imageHeight="h-72" />
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}