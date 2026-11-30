// src/pages/Checkout.jsx
//
// Halaman Checkout - step 2 dari 3 flow belanja.
// Menampilkan form kontak, alamat, pengiriman, pembayaran, dan ringkasan pesanan.
//
// PERBAIKAN DARI VERSI SEBELUMNYA:
// - Gambar produk di ringkasan tampil benar (pakai item.image)
// - Member discount dan promo discount dari CartContext di-reflect ke total
// - Grand total mengakumulasi shipping dari pilihan user (override summary.shipping)
// - Design card ringkasan lebih rapi dengan image yang benar

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../data/products';

// Opsi kurir yang tersedia (dummy untuk demo checkout)
const SHIPPING_OPTIONS = [
  { id: 'jne-reg', name: 'JNE Reguler — 2-3 hari', desc: 'Gratis untuk pembelian 500K+', cost: 0 },
  { id: 'jne-yes', name: 'JNE YES — 1 hari', desc: 'Dikirim hari ini sebelum jam 15:00', cost: 24000 },
  { id: 'gosend', name: 'GoSend Instant — hari ini', desc: 'Hanya Jakarta, estimasi 3 jam', cost: 45000 },
];

export default function Checkout() {
  const navigate = useNavigate();
  const { items, summary, activePromo, setLastOrder, clearCart } = useCart();

  const [shippingId, setShippingId] = useState('jne-reg');
  const [paymentMethod, setPaymentMethod] = useState('BCA Virtual Account');
  const [form, setForm] = useState({
    email: 'dewi.anggraini@gmail.com',
    phone: '0812 3456 7890',
    firstName: 'Dewi',
    lastName: 'Anggraini',
    address: 'Jl. Kemang Selatan III No. 12A',
    city: 'Jakarta Selatan · Mampang Prapatan',
    province: 'DKI Jakarta',
    postalCode: '12730',
  });

  const selectedShipping = SHIPPING_OPTIONS.find((s) => s.id === shippingId) || SHIPPING_OPTIONS[0];

  // Grand total = subtotal - diskon member - diskon promo + ongkir pilihan user
  // (summary.total dari CartContext sudah include ongkir default, jadi kita hitung ulang)
  const grandTotal =
    summary.subtotal - summary.memberDiscount - summary.promoDiscount + selectedShipping.cost;

  // Submit handler: simpan order, clear cart, redirect ke sukses
  const handlePay = (e) => {
    e.preventDefault();
    setLastOrder({
      orderNumber: `BTA-${Date.now().toString().slice(-8)}`,
      customer: form,
      items: [...items],
      paymentMethod,
      shippingOption: selectedShipping,
      summary: {
        subtotal: summary.subtotal,
        memberDiscount: summary.memberDiscount,
        promoDiscount: summary.promoDiscount,
        promoCode: activePromo?.code,
        shippingCost: selectedShipping.cost,
      },
      grandTotal,
    });
    clearCart();
    navigate('/sukses');
  };

  return (
    <div className="max-w-7xl w-full mx-auto px-gutter-lg md:px-section-md">
      {/* Stepper - step 2 aktif */}
      <div className="pt-gutter-xl pb-gutter-lg flex items-center justify-center gap-gutter-md md:gap-12">
        <div className="flex items-center gap-gutter-sm">
          <span className="h-7 w-7 rounded-full bg-hijau-daun text-paper-white font-label text-label-md flex items-center justify-center">✓</span>
          <span className="font-body text-caption text-indigo-ink">Keranjang</span>
        </div>
        <span className="h-px w-8 md:w-12 bg-indigo-ink" aria-hidden="true" />
        <div className="flex items-center gap-gutter-sm">
          <span className="h-7 w-7 rounded-full bg-indigo-ink text-paper-white font-label text-label-md flex items-center justify-center tabular-nums">2</span>
          <span className="font-body text-caption font-medium text-indigo-ink">Checkout</span>
        </div>
        <span className="h-px w-8 md:w-12 bg-warm-stone-1" aria-hidden="true" />
        <div className="flex items-center gap-gutter-sm">
          <span className="h-7 w-7 rounded-full bg-warm-stone-1 text-ink-muted font-label text-label-md flex items-center justify-center tabular-nums">3</span>
          <span className="font-body text-caption text-ink-muted">Selesai</span>
        </div>
      </div>

      <section className="pt-gutter-xl pb-section-lg">
        <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-indigo-ink mb-gutter-xl">
          Checkout
        </h1>

        <form onSubmit={handlePay} className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-gutter-xl lg:gap-12 items-start">
          <div className="flex flex-col gap-10">
            {/* Kontak */}
            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-indigo-ink">Kontak</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md font-medium text-ink-muted">Email</span>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md font-medium text-ink-muted">No. WhatsApp</span>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
                  />
                </label>
              </div>
            </div>

            {/* Alamat */}
            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-indigo-ink">Alamat Pengiriman</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md font-medium text-ink-muted">Nama Depan</span>
                  <input
                    type="text"
                    required
                    value={form.firstName}
                    onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                    className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md font-medium text-ink-muted">Nama Belakang</span>
                  <input
                    type="text"
                    required
                    value={form.lastName}
                    onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                    className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
                  />
                </label>
              </div>
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-body text-label-md font-medium text-ink-muted">Alamat Lengkap</span>
                <input
                  type="text"
                  required
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
                />
              </label>
              <div className="grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-gutter-md">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md font-medium text-ink-muted">Kota / Kecamatan</span>
                  <input
                    type="text"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md font-medium text-ink-muted">Provinsi</span>
                  <input
                    type="text"
                    value={form.province}
                    onChange={(e) => setForm({ ...form, province: e.target.value })}
                    className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink focus:border-biru-pesisir focus:ring-biru-pesisir"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-body text-label-md font-medium text-ink-muted">Kode Pos</span>
                  <input
                    type="text"
                    value={form.postalCode}
                    onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                    className="w-full rounded-sm border border-warm-stone-1 bg-paper-white px-gutter-md py-gutter-sm font-body text-body-sm text-indigo-ink tabular-nums focus:border-biru-pesisir focus:ring-biru-pesisir"
                  />
                </label>
              </div>
            </div>

            {/* Metode Pengiriman */}
            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-indigo-ink">Metode Pengiriman</h2>
              <div className="flex flex-col gap-gutter-sm">
                {SHIPPING_OPTIONS.map((opt) => (
                  <label
                    key={opt.id}
                    className={`flex items-center justify-between gap-gutter-md rounded-sm bg-paper-white p-gutter-md cursor-pointer transition-all ${
                      shippingId === opt.id
                        ? 'border-2 border-biru-pesisir'
                        : 'border border-warm-stone-1 hover:border-biru-pesisir'
                    }`}
                  >
                    <div className="flex items-center gap-gutter-md">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingId === opt.id}
                        onChange={() => setShippingId(opt.id)}
                        className="text-biru-pesisir focus:ring-biru-pesisir"
                      />
                      <div className="flex flex-col">
                        <span className="font-body text-body-sm font-medium text-indigo-ink">{opt.name}</span>
                        <span className="font-body text-label-md text-ink-muted">{opt.desc}</span>
                      </div>
                    </div>
                    <span className={`font-display text-title-sm tabular-nums ${opt.cost === 0 ? 'text-hijau-daun' : 'text-indigo-ink'}`}>
                      {opt.cost === 0 ? 'Gratis' : formatRupiah(opt.cost)}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Metode Pembayaran */}
            <div className="flex flex-col gap-gutter-md">
              <h2 className="font-headline text-title-md text-indigo-ink">Metode Pembayaran</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {[
                  { name: 'BCA Virtual Account', sub: 'Bayar 24 jam' },
                  { name: 'QRIS', sub: 'Semua e-wallet' },
                  { name: 'GoPay / OVO / ShopeePay', sub: 'Scan di app' },
                  { name: 'Kartu Kredit', sub: 'Visa / Mastercard' },
                ].map((pay) => (
                  <label
                    key={pay.name}
                    className={`flex items-center gap-gutter-md rounded-sm bg-paper-white p-gutter-md cursor-pointer transition-all ${
                      paymentMethod === pay.name
                        ? 'border-2 border-biru-pesisir'
                        : 'border border-warm-stone-1 hover:border-biru-pesisir'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={paymentMethod === pay.name}
                      onChange={() => setPaymentMethod(pay.name)}
                      className="text-biru-pesisir focus:ring-biru-pesisir"
                    />
                    <div className="flex flex-col">
                      <span className="font-body text-body-sm font-medium text-indigo-ink">{pay.name}</span>
                      <span className="font-body text-label-md text-ink-muted">{pay.sub}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Sticky order summary */}
          <aside className="lg:sticky lg:top-24 rounded-sm bg-warm-stone-1 p-gutter-xl flex flex-col">
            <h2 className="font-headline text-title-md text-indigo-ink mb-gutter-lg">Pesanan Anda</h2>

            {/* List item dengan gambar */}
            <div className="flex flex-col gap-gutter-md mb-gutter-lg">
              {items.map((item) => (
                <div key={item.key} className="flex items-center gap-gutter-md">
                  {/* Gambar produk dengan badge quantity di pojok */}
                  <div className="relative h-20 w-16 shrink-0 rounded-sm bg-indigo-ink overflow-hidden">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center">
                        <span className="material-symbols-outlined text-paper-white text-caption" aria-hidden="true">
                          image
                        </span>
                      </div>
                    )}
                    <span className="absolute -top-2 -right-2 h-5 min-w-5 px-1 rounded-full bg-indigo-ink border-2 border-warm-stone-1 text-paper-white font-label text-label-md flex items-center justify-center tabular-nums">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1 flex flex-col min-w-0">
                    <span className="font-body text-caption font-medium text-indigo-ink truncate">
                      {item.name}
                    </span>
                    <span className="font-body text-label-md text-ink-muted">
                      {item.size} · {item.color}
                    </span>
                  </div>
                  <span className="font-body text-caption text-indigo-ink tabular-nums shrink-0">
                    {formatRupiah(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Rincian harga */}
            <div className="pt-gutter-md border-t border-paper-white flex flex-col gap-gutter-xs font-body text-caption">
              <div className="flex items-center justify-between py-1">
                <span className="text-ink-muted">Subtotal</span>
                <span className="text-indigo-ink tabular-nums">{formatRupiah(summary.subtotal)}</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-ink-muted">Diskon member (5%)</span>
                <span className="text-sogan-clay-text tabular-nums">
                  − {formatRupiah(summary.memberDiscount)}
                </span>
              </div>
              {activePromo && summary.promoDiscount > 0 && (
                <div className="flex items-center justify-between py-1">
                  <span className="text-ink-muted">Promo {activePromo.code}</span>
                  <span className="text-sogan-clay-text tabular-nums">
                    − {formatRupiah(summary.promoDiscount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between py-1">
                <span className="text-ink-muted">Ongkir</span>
                {selectedShipping.cost === 0 ? (
                  <span className="rounded-full bg-paper-white px-gutter-sm py-0.5 text-hijau-daun font-medium">
                    Gratis
                  </span>
                ) : (
                  <span className="text-indigo-ink tabular-nums">
                    {formatRupiah(selectedShipping.cost)}
                  </span>
                )}
              </div>
            </div>

            {/* Grand total */}
            <div className="my-gutter-md py-gutter-md border-y border-paper-white flex items-baseline justify-between">
              <span className="font-body text-body-sm font-medium text-indigo-ink">Total</span>
              <span className="font-display text-headline-sm text-indigo-ink tabular-nums">
                {formatRupiah(grandTotal)}
              </span>
            </div>

            {/* CTA bayar */}
            <button
              type="submit"
              className="w-full rounded-full bg-indigo-ink text-paper-white py-gutter-md font-body text-body-sm font-medium text-center hover:bg-biru-pesisir transition-colors tabular-nums"
            >
              Bayar {formatRupiah(grandTotal)}
            </button>
          </aside>
        </form>
      </section>
    </div>
  );
}
