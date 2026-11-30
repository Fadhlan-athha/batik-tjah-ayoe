// src/layouts/MainLayout.jsx
//
// Layout utama untuk semua halaman public (Beranda, Katalog, Koleksi,
// Cerita, Tentang, DetailProduk, Keranjang) - kecuali flow checkout.
//
// Komponen global yang di-mount:
// - Navbar sticky di atas
// - Main flexible di tengah dengan page transition animation
// - Footer di bawah
// - Toast notification floating (dari CartContext)
// - ConfirmDialog modal global (dari CartContext)
// - FloatingMascot widget Asisten AI pojok bawah kanan

import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import FloatingMascot from '../components/FloatingMascot';
import { useCart } from '../context/CartContext';

export default function MainLayout() {
  const location = useLocation();
  const { toast, hideToast, confirmDialog, closeConfirm } = useCart();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <div key={location.pathname} className="page-transition">
          <Outlet />
        </div>
      </main>
      <Footer />

      {/* Global floating notifications & modals */}
      <Toast toast={toast} onClose={hideToast} />
      <ConfirmDialog dialog={confirmDialog} onClose={closeConfirm} />

      {/* Floating Mascot Asisten AI - muncul di semua halaman kecuali /asisten */}
      <FloatingMascot />
    </div>
  );
}
