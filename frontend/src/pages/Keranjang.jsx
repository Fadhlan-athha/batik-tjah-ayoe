import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../data/products';

export default function Keranjang() {
  const { items, updateQuantity, removeFromCart, clearCart, applyPromo, summary } = useCart();
  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState(null);

  const handleApplyPromo = () => {
    if (!promoInput.trim()) return;
    setPromoFeedback(applyPromo(promoInput));
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-lg md:px-section-md">
      {/* Stepper */}
      <div className="pt-gutter-xl md:pt-12 pb-gutter-lg flex items-center justify-center gap-gutter-md md:gap-12">
        <div className="flex items-center gap-gutter-sm">
          <span className="h-7 w-7 rounded-full bg-indigo-ink text-paper-white font-label text-label-md flex items-center justify-center tabular-nums">1</span>
          <span className="font-body text-caption font-medium text-indigo-ink">Keranjang</span>
        </div>
        <span className="h-px w-8 md:w-12 bg-warm-stone-1" aria-hidden="true" />
        <div className="flex items-center gap-gutter-sm">
          <span className="h-7 w-7 rounded-full bg-warm-stone-1 text-ink-muted font-label text-label-md flex items-center justify-center tabular-nums">2</span>
          <span className="font-body text-caption text-ink-muted">Checkout</span>
        </div>
        <span className="h-px w-8 md:w-12 bg-warm-stone-1" aria-hidden="true" />
        <div className="flex items-center gap-gutter-sm">
          <span className="h-7 w-7 rounded-full bg-warm-stone-1 text-ink-muted font-label text-label-md flex items-center justify-center tabular-nums">3</span>
          <span className="font-body text-caption text-ink-muted">Selesai</span>
        </div>
      </div>

      <section className="pt-gutter-xl pb-section-lg">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-indigo-ink mb-gutter-xl">
          Keranjang <span className="font-headline text-title-md text-ink-muted tabular-nums">({summary.totalItems} item)</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-gutter-xl lg:gap-12 items-start">
          <div className="flex flex-col">
            {items.length === 0 ? (
              <div className="rounded-sm bg-warm-stone-1 p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
                <p className="font-headline text-title-md text-indigo-ink">Keranjang Anda masih kosong.</p>
                <Link to="/katalog" className="rounded-full bg-indigo-ink text-paper-white px-gutter-xl py-gutter-sm font-body text-body-sm">
                  Mulai jelajahi katalog
                </Link>
              </div>
            ) : (
              <>
                <div className="hidden md:grid grid-cols-[112px_1fr_96px_128px_104px_28px] gap-gutter-md pb-gutter-md border-b border-warm-stone-1 font-label text-label-md text-ink-muted">
                  <span>PRODUK</span>
                  <span />
                  <span>HARGA</span>
                  <span>JUMLAH</span>
                  <span className="text-right">SUBTOTAL</span>
                  <span />
                </div>

                {items.map((item) => (
                  <div
                    key={item.key}
                    className="grid grid-cols-1 md:grid-cols-[112px_1fr_96px_128px_104px_28px] gap-gutter-md py-gutter-xl border-b border-warm-stone-1 items-center"
                  >
                    <div className={`h-36 w-28 rounded-sm ${item.bgTone} overflow-hidden`}>
                      <img src={item.image} alt={item.name} className="h-full w-full object-cover object-top" />
                    </div>
                    <div className="flex flex-col gap-gutter-xs">
                      <span className="font-label text-label-md text-sogan-clay-text">{item.collection.toUpperCase()}</span>
                      <Link to={`/produk/${item.productId}`} className="font-body text-body-md font-medium text-indigo-ink hover:text-biru-pesisir">
                        {item.name}
                      </Link>
                      <p className="font-body text-label-md text-ink-muted">
                        Warna: {item.color} · Ukuran: {item.size}
                      </p>
                      <p className="font-body text-label-md text-ink-muted">
                        Motif: {item.motif} · {item.technique}
                      </p>
                    </div>
                    <span className="font-body text-body-sm text-ink-muted tabular-nums">{formatRupiah(item.price)}</span>
                    <div className="h-10 w-32 rounded-full border border-warm-stone-1 px-gutter-sm flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, -1)}
                        aria-label="Kurangi jumlah"
                        className="h-7 w-7 rounded-full flex items-center justify-center text-indigo-ink hover:bg-warm-stone-1"
                      >
                        −
                      </button>
                      <span className="font-body text-body-sm text-indigo-ink tabular-nums">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.key, 1)}
                        aria-label="Tambah jumlah"
                        className="h-7 w-7 rounded-full flex items-center justify-center text-indigo-ink hover:bg-warm-stone-1"
                      >
                        +
                      </button>
                    </div>
                    <span className="font-headline text-title-sm text-indigo-ink md:text-right tabular-nums">
                      {formatRupiah(item.price * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Hapus ${item.name}`}
                      className="text-ink-muted hover:text-alert-clay"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">delete</span>
                    </button>
                  </div>
                ))}

                <div className="mt-gutter-xl flex items-center justify-between">
                  <Link to="/katalog" className="font-body text-body-sm text-indigo-ink hover:text-biru-pesisir">
                    ← Lanjut belanja
                  </Link>
                  <button type="button" onClick={clearCart} className="font-body text-caption text-ink-muted hover:text-alert-clay">
                    Kosongkan keranjang
                  </button>
                </div>
              </>
            )}

            <div className="mt-14 rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col sm:flex-row items-start sm:items-center gap-gutter-lg">
              <div className="h-20 w-20 shrink-0 rounded-full bg-nyonya-rose flex items-center justify-center text-indigo-ink">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">chat_bubble_outline</span>
              </div>
              <div className="flex-1 flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-title-sm text-indigo-ink">Belum yakin kombinasinya cocok?</h2>
                <p className="font-body text-body-sm text-ink-muted">
                  Asisten motif kami bisa lihat keranjang ini dan kasih saran padu-padan dari koleksi lain.
                </p>
              </div>
              <Link
                to="/asisten"
                className="shrink-0 rounded-full bg-indigo-ink text-paper-white px-gutter-lg py-gutter-sm font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors"
              >
                Tanya asisten
              </Link>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col">
            <h2 className="font-headline text-title-lg text-indigo-ink mb-gutter-lg">Ringkasan</h2>

            <div className="flex flex-col divide-y divide-paper-white">
              <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                <span className="text-ink-muted">Subtotal ({summary.totalItems} item)</span>
                <span className="text-indigo-ink tabular-nums">{formatRupiah(summary.subtotal)}</span>
              </div>
              <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                <span className="text-ink-muted">Diskon member</span>
                <span className="text-sogan-clay-text tabular-nums">− {formatRupiah(summary.memberDiscount)}</span>
              </div>
              {summary.promoDiscount > 0 && (
                <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                  <span className="text-ink-muted">Promo BATIKJAWA10</span>
                  <span className="text-sogan-clay-text tabular-nums">− {formatRupiah(summary.promoDiscount)}</span>
                </div>
              )}
              <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                <span className="text-ink-muted">Ongkir ke Jakarta Selatan</span>
                <span className="rounded-full bg-paper-white px-gutter-sm py-0.5 text-hijau-daun font-medium">
                  {summary.freeShipping ? 'Gratis' : 'Rp 20.000'}
                </span>
              </div>
            </div>

            <div className="my-gutter-lg flex flex-col gap-gutter-xs">
              <label htmlFor="promo-input" className="font-body text-label-md text-ink-muted">Kode promo</label>
              <div className="flex items-center gap-gutter-sm">
                <input
                  id="promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="BATIKJAWA10"
                  className="flex-1 rounded-full border-0 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink placeholder:text-ink-muted focus:ring-2 focus:ring-biru-pesisir"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="rounded-full bg-indigo-ink text-paper-white px-gutter-lg py-gutter-sm font-body text-body-sm font-medium hover:bg-biru-pesisir transition-colors"
                >
                  Pakai
                </button>
              </div>
              {promoFeedback && (
                <span className={`font-body text-label-md ${promoFeedback.ok ? 'text-hijau-daun' : 'text-alert-clay'}`}>
                  {promoFeedback.message}
                </span>
              )}
            </div>

            <div className="py-gutter-md border-t border-paper-white flex items-baseline justify-between">
              <span className="font-body text-body-sm font-medium text-indigo-ink">Total</span>
              <span className="font-display text-headline-sm text-indigo-ink tabular-nums">
                {formatRupiah(summary.total)}
              </span>
            </div>

            <Link
              to="/checkout"
              className="w-full rounded-full bg-indigo-ink text-paper-white py-gutter-md font-body text-body-sm font-medium text-center hover:bg-biru-pesisir transition-colors"
            >
              Lanjut ke checkout
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}