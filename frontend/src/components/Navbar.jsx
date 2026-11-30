import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useCart } from '../context/CartContext';

// Daftar link navigasi utama navbar (desktop & mobile)
// 'Beranda' sengaja ditambahkan secara eksplisit meski logo "Tjah Ayoe" di kiri
// juga link ke "/", supaya user non-techy yang terbiasa dengan pola Tokopedia/Shopee
// tetap mudah menemukan jalan kembali ke halaman utama
const NAV_LINKS = [
  { to: '/', label: 'Beranda' },
  { to: '/katalog', label: 'Katalog' },
  { to: '/koleksi', label: 'Koleksi' },
  { to: '/cerita', label: 'Cerita' },
  { to: '/tentang', label: 'Tentang' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { summary } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-paper-white border-b border-warm-stone-1">
      <div className="max-w-7xl mx-auto px-gutter-lg md:px-section-md h-20 flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <Link
            to="/"
            className="font-display text-title-lg text-indigo-ink tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-biru-pesisir"
          >
            Tjah Ayoe
          </Link>
          <span className="hidden sm:inline-block h-5 w-px bg-warm-stone-1" aria-hidden="true" />
          <span className="hidden sm:inline-block font-label text-label-md text-ink-muted">
            BY RIANA KESUMA · EST 2018
          </span>
        </div>

        <nav className="hidden md:flex items-center gap-gutter-xl" aria-label="Navigasi utama">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `font-body text-body-sm transition-colors duration-state-change ${
                  isActive
                    ? 'font-medium text-indigo-ink border-b-2 border-biru-pesisir pb-1'
                    : 'text-indigo-ink hover:text-biru-pesisir'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-gutter-md">
          <Link
            to="/katalog"
            aria-label="Cari produk di katalog"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-indigo-ink hover:text-biru-pesisir transition-colors"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              search
            </span>
          </Link>

          <NavLink
            to="/asisten"
            aria-label="Tanya asisten motif"
            className={({ isActive }) =>
              `inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                isActive ? 'text-biru-pesisir bg-warm-stone-1' : 'text-indigo-ink hover:text-biru-pesisir'
              }`
            }
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              auto_awesome
            </span>
          </NavLink>

          <NavLink
            to="/keranjang"
            aria-label={`Keranjang belanja, ${summary.totalItems} item`}
            className={({ isActive }) =>
              `relative inline-flex h-9 w-9 items-center justify-center rounded-full transition-colors ${
                isActive ? 'text-biru-pesisir' : 'text-indigo-ink hover:text-biru-pesisir'
              }`
            }
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              shopping_bag
            </span>
            {summary.totalItems > 0 && (
              <span className="absolute -top-1 -right-1 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-biru-pesisir px-1 font-label text-label-md text-paper-white tabular-nums">
                {summary.totalItems}
              </span>
            )}
          </NavLink>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label="Buka menu navigasi"
            className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full text-indigo-ink"
          >
            <span className="material-symbols-outlined text-body-lg" aria-hidden="true">
              {mobileOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-warm-stone-1 bg-paper-white px-gutter-lg py-gutter-md">
          <nav className="flex flex-col gap-gutter-sm" aria-label="Navigasi seluler">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `font-body text-body-md py-1 ${
                    isActive ? 'font-medium text-biru-pesisir' : 'text-indigo-ink hover:text-biru-pesisir'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}