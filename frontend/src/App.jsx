// src/App.jsx
//
// Root component dengan routing React Router v7.
// Wraps semua route dengan SmoothScroll (Lenis) untuk premium scroll feel
// di seluruh halaman web.
//
// Checkout & Sukses tidak pakai MainLayout biasa (pakai CheckoutLayout minimal).
//
// [TAMBAHAN - ADMIN DASHBOARD] Route /admin/* adalah dashboard admin React
// yang menggantikan Streamlit (Streamlit tetap jadi backup di bta-studio.streamlit.app).
// URL login dan dashboard sama-sama di /admin: AdminAuthGate yang nentuin render
// AdminLogin (belum auth) atau AdminLayout (sudah auth) berdasarkan state.

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import ScrollToTop from './components/ScrollToTop';
import SmoothScroll from './components/SmoothScroll';
import CheckoutLayout from './layouts/CheckoutLayout';
import MainLayout from './layouts/MainLayout';
import About from './pages/About';
import Cerita from './pages/Cerita';
import Chatbot from './pages/Chatbot';
import Checkout from './pages/Checkout';
import DetailProduk from './pages/DetailProduk';
import Katalog from './pages/Katalog';
import Keranjang from './pages/Keranjang';
import Landing from './pages/Landing';
import Sukses from './pages/Sukses';
import Koleksi from './pages/Koleksi';

// [TAMBAHAN - ADMIN DASHBOARD]
import { AdminAuthProvider } from './context/AdminAuthContext';
import AdminAuthGate from './components/admin/AdminAuthGate';
import AdminHome from './pages/admin/AdminHome';
import AdminKatalog from './pages/admin/AdminKatalog';
import AdminAnalisis from './pages/admin/AdminAnalisis';
import AdminStok from './pages/admin/AdminStok';
import AdminPrediksi from './pages/admin/AdminPrediksi';
import AdminRekomendasi from './pages/admin/AdminRekomendasi';
import AdminFAQ from './pages/admin/AdminFAQ';

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        {/* SmoothScroll (Lenis) wrap seluruh app untuk premium smooth scroll */}
        <SmoothScroll>
          <ScrollToTop />
          <Routes>
            {/* ================================================================
                HALAMAN PUBLIC (Landing, Katalog, Checkout, Chatbot, dll)
                ================================================================ */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<Landing />} />
              <Route path="/katalog" element={<Katalog />} />
              <Route path="/koleksi" element={<Koleksi />} />
              <Route path="/produk/:slug" element={<DetailProduk />} />
              <Route path="/keranjang" element={<Keranjang />} />
              <Route path="/cerita" element={<Cerita />} />
              <Route path="/tentang" element={<About />} />
              <Route path="/asisten" element={<Chatbot />} />
            </Route>

            <Route element={<CheckoutLayout rightLabel="Transaksi aman · SSL 256-bit" />}>
              <Route path="/checkout" element={<Checkout />} />
            </Route>

            <Route element={<CheckoutLayout rightLabel="Konfirmasi Pesanan" />}>
              <Route path="/sukses" element={<Sukses />} />
            </Route>

            {/* ================================================================
                [TAMBAHAN - ADMIN DASHBOARD]
                /admin dan /admin/* adalah dashboard admin React.
                AdminAuthGate yang nentuin tampilkan login form (belum auth)
                atau layout dashboard (sudah auth). URL /login disediakan
                sebagai alias backward-compat ke /admin.
                ================================================================ */}
            <Route path="/login" element={<Navigate to="/admin" replace />} />

            <Route path="/admin" element={<AdminAuthGate />}>
              <Route index element={<AdminHome />} />
              <Route path="katalog" element={<AdminKatalog />} />
              <Route path="analisis" element={<AdminAnalisis />} />
              <Route path="stok" element={<AdminStok />} />
              <Route path="prediksi" element={<AdminPrediksi />} />
              <Route path="rekomendasi" element={<AdminRekomendasi />} />
              <Route path="faq" element={<AdminFAQ />} />
            </Route>

            {/* Catch-all: balik ke landing */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </SmoothScroll>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
