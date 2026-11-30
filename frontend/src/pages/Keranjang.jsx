// src/pages/Keranjang.jsx
//
// Halaman Keranjang Belanja - step 1 dari 3 flow checkout.
// Menampilkan daftar item, kontrol quantity, delete dengan konfirmasi,
// ringkasan harga (subtotal + diskon + ongkir + total), dan input promo code.
//
// PERBAIKAN DARI VERSI SEBELUMNYA:
// - Gambar produk tampil benar (pakai item.image dari CartContext)
// - Badge pakai item.category (bukan collection "OFFICE CHIC")
// - Delete item + Kosongkan keranjang pakai confirm dialog (bukan langsung hapus)
// - Quantity button pakai incrementQuantity (bukan set absolute)
// - Promo code BATIKJAWA10 dan BTAWELCOME benar-benar berfungsi
// - Free shipping otomatis kalau subtotal >= 500K
// - Design lebih rapi: gambar lebih besar, badge motif di atas gambar, garis separator subtle

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../data/products';

export default function Keranjang() {
  const {
    items,
    incrementQuantity,
    removeFromCart,
    clearCart,
    applyPromo,
    activePromo,
    summary,
    openConfirm,
    showToast,
  } = useCart();

  const [promoInput, setPromoInput] = useState('');
  const [promoFeedback, setPromoFeedback] = useState(null);

  // Apply promo code dengan feedback message
  const handleApplyPromo = () => {
    if (!promoInput.trim()) return;
    const result = applyPromo(promoInput);
    setPromoFeedback(result);
  };

  // Delete 1 item dengan konfirmasi modal
  const handleRemoveItem = (item) => {
    openConfirm({
      title: 'Hapus item ini?',
      message: 'Item akan dihapus dari keranjang Anda. Tindakan ini tidak bisa dibatalkan.',
      confirmLabel: 'Hapus',
      cancelLabel: 'Batal',
      tone: 'danger',
      product: {
        name: item.name,
        color: item.color,
        size: item.size,
        quantity: item.quantity,
        image: item.image,
      },
      onConfirm: () => {
        removeFromCart(item.key);
        showToast({
          title: 'ITEM DIHAPUS',
          message: `${item.name} telah dihapus dari keranjang.`,
        });
      },
    });
  };

  // Kosongkan seluruh keranjang dengan konfirmasi
  const handleClearCart = () => {
    openConfirm({
      title: 'Kosongkan keranjang?',
      message: `Semua ${summary.totalItems} item di keranjang akan dihapus. Tindakan ini tidak bisa dibatalkan.`,
      confirmLabel: 'Ya, kosongkan',
      cancelLabel: 'Batal',
      tone: 'danger',
      onConfirm: () => {
        clearCart();
        showToast({
          title: 'KERANJANG DIKOSONGKAN',
          message: 'Semua item telah dihapus dari keranjang.',
        });
      },
    });
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-lg md:px-section-md">
      {/* Stepper - 3 langkah flow belanja */}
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
        {/* Title dengan count item */}
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-indigo-ink mb-gutter-xl">
          Keranjang <span className="font-headline text-title-md text-ink-muted tabular-nums">({summary.totalItems} item)</span>
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-gutter-xl lg:gap-12 items-start">
          {/* ===== KIRI: List item di keranjang ===== */}
          <div className="flex flex-col">
            {items.length === 0 ? (
              <div className="rounded-sm bg-warm-stone-1 p-section-md text-center flex flex-col items-center gap-gutter-md">
                <span className="material-symbols-outlined text-headline-md text-ink-muted" aria-hidden="true">
                  shopping_bag
                </span>
                <p className="font-headline text-title-md text-indigo-ink">Keranjang Anda masih kosong.</p>
                <p className="font-body text-body-sm text-ink-muted max-w-md">
                  Mulai pilih batik tulis dan cap dari koleksi Office Chic, Urban Living, atau Sekar Ayu untuk acara spesial Anda.
                </p>
                <Link
                  to="/katalog"
                  className="mt-gutter-sm rounded-full bg-indigo-ink text-paper-white px-gutter-xl py-gutter-sm font-body text-body-sm hover:bg-biru-pesisir transition-colors"
                >
                  Mulai jelajahi katalog
                </Link>
              </div>
            ) : (
              <>
                {/* Table header - hanya tampil di desktop */}
                <div className="hidden md:grid grid-cols-[96px_minmax(0,1fr)_110px_120px_110px_32px] gap-gutter-md pb-gutter-md border-b border-warm-stone-1 font-label text-label-md text-ink-muted tracking-wider">
                  <span>PRODUK</span>
                  <span />
                  <span>HARGA</span>
                  <span>JUMLAH</span>
                  <span className="text-right">SUBTOTAL</span>
                  <span />
                </div>

                {/* Item rows */}
                {items.map((item) => (
                  <div
                    key={item.key}
                    className="grid grid-cols-[112px_1fr] md:grid-cols-[96px_minmax(0,1fr)_110px_120px_110px_32px] gap-gutter-md py-gutter-xl border-b border-warm-stone-1 items-center"
                  >
                    {/* Gambar produk dengan badge motif */}
                    <div className="relative h-32 w-24 rounded-sm bg-indigo-ink overflow-hidden group shadow-sm">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                        />
                      ) : (
                        <div className="h-full w-full flex items-center justify-center">
                          <span className="material-symbols-outlined text-paper-white text-title-md" aria-hidden="true">
                            image
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Info produk - layout rapi dengan hierarchy jelas */}
                    <div className="flex flex-col gap-1 min-w-0">
                      {/* Badge kategori atas */}
                      <span className="font-label text-[10px] text-sogan-clay-text tracking-[0.12em] font-medium leading-none">
                        {item.category?.toUpperCase() || ''}
                      </span>
                      {/* Nama produk - pakai display font serif untuk brand feel */}
                      <Link
                        to={`/produk/${item.slug}`}
                        className="font-display text-title-sm text-indigo-ink hover:text-biru-pesisir transition-colors leading-tight mt-1"
                      >
                        {item.name}
                      </Link>
                      {/* Varian dalam 1 baris compact */}
                      <p className="font-body text-caption text-ink-muted leading-snug mt-1">
                        <span className="text-indigo-ink">{item.color}</span>
                        <span className="mx-1 text-warm-stone-1">·</span>
                        Ukuran <span className="text-indigo-ink">{item.size}</span>
                      </p>
                      {/* Detail motif & teknik baris kedua */}
                      <p className="font-body text-caption text-ink-muted leading-snug">
                        {item.motif} <span className="mx-0.5 text-warm-stone-1">·</span> {item.technique}
                      </p>
                      {/* Pre-order badge dengan dot indicator */}
                      {item.isPreOrder && (
                        <span className="inline-flex items-center gap-1.5 self-start mt-2 rounded-full bg-sogan-clay/10 px-2.5 py-1 font-label text-[10px] text-sogan-clay-text tracking-wide font-medium">
                          <span className="h-1 w-1 rounded-full bg-sogan-clay" aria-hidden="true" />
                          PRE-ORDER 21 HARI
                        </span>
                      )}
                    </div>

                    {/* Harga per item (mobile: hidden, muncul di baris bawah) */}
                    <span className="hidden md:block font-body text-body-sm text-ink-muted tabular-nums">
                      {formatRupiah(item.price)}
                    </span>

                    {/* Quantity control */}
                    <div className="h-10 w-32 rounded-full border border-warm-stone-1 px-gutter-sm flex items-center justify-between col-start-2 md:col-auto">
                      <button
                        type="button"
                        onClick={() => incrementQuantity(item.key, -1)}
                        aria-label="Kurangi jumlah"
                        className="h-7 w-7 rounded-full flex items-center justify-center text-indigo-ink hover:bg-warm-stone-1 transition-colors"
                        disabled={item.quantity <= 1}
                      >
                        −
                      </button>
                      <span className="font-body text-body-sm font-medium text-indigo-ink tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => incrementQuantity(item.key, 1)}
                        aria-label="Tambah jumlah"
                        className="h-7 w-7 rounded-full flex items-center justify-center text-indigo-ink hover:bg-warm-stone-1 transition-colors"
                      >
                        +
                      </button>
                    </div>

                    {/* Subtotal item */}
                    <span className="font-headline text-title-sm text-indigo-ink md:text-right tabular-nums col-start-2 md:col-auto">
                      {formatRupiah(item.price * item.quantity)}
                    </span>

                    {/* Delete button - trigger confirm dialog */}
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(item)}
                      aria-label={`Hapus ${item.name}`}
                      className="h-10 w-10 rounded-full flex items-center justify-center text-ink-muted hover:text-alert-clay hover:bg-alert-clay/10 transition-colors col-start-2 md:col-auto justify-self-end md:justify-self-auto"
                    >
                      <span className="material-symbols-outlined text-body-md" aria-hidden="true">delete</span>
                    </button>
                  </div>
                ))}

                {/* Bottom actions */}
                <div className="mt-gutter-xl flex items-center justify-between">
                  <Link
                    to="/katalog"
                    className="inline-flex items-center gap-gutter-xs font-body text-body-sm text-indigo-ink hover:text-biru-pesisir transition-colors"
                  >
                    <span aria-hidden="true">←</span> Lanjut belanja
                  </Link>
                  <button
                    type="button"
                    onClick={handleClearCart}
                    className="font-body text-caption text-ink-muted hover:text-alert-clay transition-colors inline-flex items-center gap-gutter-xs"
                  >
                    <span className="material-symbols-outlined text-body-md" aria-hidden="true">
                      delete_sweep
                    </span>
                    Kosongkan keranjang
                  </button>
                </div>
              </>
            )}

            {/* Asisten AI card (tampil selalu, bahkan saat keranjang kosong) */}
            <div className="mt-14 rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col sm:flex-row items-start sm:items-center gap-gutter-lg">
              <div className="h-20 w-20 shrink-0 rounded-full bg-nyonya-rose flex items-center justify-center text-indigo-ink">
                <span className="material-symbols-outlined text-headline-sm" aria-hidden="true">
                  chat_bubble_outline
                </span>
              </div>
              <div className="flex-1 flex flex-col gap-gutter-xs">
                <h2 className="font-headline text-title-sm text-indigo-ink">
                  Belum yakin kombinasinya cocok?
                </h2>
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

          {/* ===== KANAN: Sticky summary card ===== */}
          <aside className="lg:sticky lg:top-24 rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col">
            <h2 className="font-headline text-title-lg text-indigo-ink mb-gutter-lg">Ringkasan</h2>

            <div className="flex flex-col divide-y divide-paper-white">
              {/* Subtotal */}
              <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                <span className="text-ink-muted">Subtotal ({summary.totalItems} item)</span>
                <span className="text-indigo-ink tabular-nums">{formatRupiah(summary.subtotal)}</span>
              </div>

              {/* Member discount (5%) */}
              <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                <span className="text-ink-muted">Diskon member (5%)</span>
                <span className="text-sogan-clay-text tabular-nums">
                  − {formatRupiah(summary.memberDiscount)}
                </span>
              </div>

              {/* Promo discount (hanya tampil jika ada activePromo) */}
              {activePromo && summary.promoDiscount > 0 && (
                <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                  <span className="text-ink-muted">Promo {activePromo.code}</span>
                  <span className="text-sogan-clay-text tabular-nums">
                    − {formatRupiah(summary.promoDiscount)}
                  </span>
                </div>
              )}

              {/* Ongkir */}
              <div className="py-gutter-sm flex items-center justify-between font-body text-body-sm">
                <span className="text-ink-muted">Ongkir estimasi Jabodetabek</span>
                {summary.freeShipping ? (
                  <span className="rounded-full bg-paper-white px-gutter-sm py-0.5 text-hijau-daun font-medium">
                    Gratis
                  </span>
                ) : (
                  <span className="text-indigo-ink tabular-nums">
                    {formatRupiah(summary.shipping)}
                  </span>
                )}
              </div>
            </div>

            {/* Info gratis ongkir */}
            {!summary.freeShipping && summary.subtotal > 0 && (
              <div className="mt-gutter-sm rounded-sm bg-paper-white p-gutter-sm">
                <p className="font-body text-label-md text-ink-muted leading-snug">
                  Tambah <span className="font-medium text-sogan-clay-text">{formatRupiah(500000 - summary.subtotal)}</span> lagi untuk gratis ongkir Jabodetabek.
                </p>
              </div>
            )}

            {/* Promo code input */}
            <div className="my-gutter-lg flex flex-col gap-gutter-xs">
              <label htmlFor="promo-input" className="font-body text-label-md text-ink-muted">
                Kode promo
              </label>
              <div className="flex items-center gap-gutter-sm">
                <input
                  id="promo-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                  placeholder="BATIKJAWA10"
                  className="flex-1 rounded-full border-0 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink placeholder:text-ink-muted focus:ring-2 focus:ring-biru-pesisir tabular-nums"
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
                <span
                  className={`font-body text-label-md ${
                    promoFeedback.ok ? 'text-hijau-daun' : 'text-alert-clay'
                  }`}
                >
                  {promoFeedback.message}
                </span>
              )}
              <p className="font-body text-label-md text-ink-muted leading-snug">
                Coba <span className="font-medium text-indigo-ink">BATIKJAWA10</span> atau <span className="font-medium text-indigo-ink">BTAWELCOME</span>
              </p>
            </div>

            {/* Total */}
            <div className="py-gutter-md border-t border-paper-white flex items-baseline justify-between">
              <span className="font-body text-body-sm font-medium text-indigo-ink">Total</span>
              <span className="font-display text-headline-sm text-indigo-ink tabular-nums">
                {formatRupiah(summary.total)}
              </span>
            </div>

            {/* CTA ke Checkout */}
            <Link
              to={items.length > 0 ? '/checkout' : '/katalog'}
              className={`w-full rounded-full text-paper-white py-gutter-md font-body text-body-sm font-medium text-center transition-colors ${
                items.length > 0
                  ? 'bg-indigo-ink hover:bg-biru-pesisir'
                  : 'bg-ink-muted cursor-not-allowed pointer-events-none'
              }`}
            >
              Lanjut ke checkout
            </Link>
          </aside>
        </div>
      </section>
    </div>
  );
}
