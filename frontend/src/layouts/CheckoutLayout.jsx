// src/layouts/CheckoutLayout.jsx
//
// Layout khusus untuk halaman transaksional (Checkout, Sukses).
// Tidak menampilkan Navbar penuh dan Footer, hanya header minimalis
// supaya fokus user ga terganggu saat isi form pembayaran.
//
// PAGE TRANSITION: sama seperti MainLayout, wrapper <div> dengan
// key={location.pathname} dan class "page-transition" bikin halaman
// masuk dengan efek fade + slide kecil dari atas.

import { Link, Outlet, useLocation } from 'react-router-dom';

export default function CheckoutLayout({ rightLabel = 'Transaksi aman · SSL 256-bit' }) {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 bg-paper-white border-b border-warm-stone-1">
        <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md h-20 flex items-center justify-between gap-gutter-md">
          <Link to="/" className="font-display text-title-lg text-indigo-ink tracking-tight">
            Tjah Ayoe
          </Link>
          <span className="font-label text-label-md text-ink-muted">{rightLabel}</span>
        </div>
      </header>
      <main className="flex-1">
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
