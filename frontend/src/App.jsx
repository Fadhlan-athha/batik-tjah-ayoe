// src/App.jsx
//
// Root component dengan routing React Router v7.
// Wraps semua route dengan SmoothScroll (Lenis) untuk premium scroll feel
// di seluruh halaman web.
//
// Checkout & Sukses tidak pakai MainLayout biasa (pakai CheckoutLayout minimal).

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
import LoginRedirect from './pages/LoginRedirect';

export default function App() {
  return (
    <BrowserRouter>
      {/* SmoothScroll (Lenis) wrap seluruh app untuk premium smooth scroll */}
      <SmoothScroll>
        <ScrollToTop />
        <Routes>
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

          {/* Route /login untuk admin: auto-redirect ke Streamlit Dashboard */}
          <Route path="/login" element={<LoginRedirect />} />

          <Route element={<CheckoutLayout rightLabel="Transaksi aman · SSL 256-bit" />}>
            <Route path="/checkout" element={<Checkout />} />
          </Route>

          <Route element={<CheckoutLayout rightLabel="Konfirmasi Pesanan" />}>
            <Route path="/sukses" element={<Sukses />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </SmoothScroll>
    </BrowserRouter>
  );
}
