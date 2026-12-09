// src/layouts/AdminLayout.jsx
//
// Layout wrapper untuk SEMUA halaman admin (kecuali /admin/login).
// Terdiri dari AdminSidebar fixed kiri + konten utama scrollable.
// Background "paper-white" dan Google Fonts di-load via <link> tag di
// head agar Instrument Serif dan DM Sans konsisten dengan Streamlit.

import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import AdminSidebar from '../components/admin/AdminSidebar';

export default function AdminLayout() {
  // Inject Google Fonts preconnect + stylesheet secara dinamis sekali saja.
  // Dilakukan di layout agar pengunjung halaman public (bukan admin) tidak
  // ikut download font ini.
  useEffect(() => {
    const linkIds = [
      'google-fonts-preconnect-1',
      'google-fonts-preconnect-2',
      'bta-admin-fonts',
    ];
    const needed = [
      { id: linkIds[0], rel: 'preconnect', href: 'https://fonts.googleapis.com' },
      {
        id: linkIds[1],
        rel: 'preconnect',
        href: 'https://fonts.gstatic.com',
        crossOrigin: 'anonymous',
      },
      {
        id: linkIds[2],
        rel: 'stylesheet',
        href:
          'https://fonts.googleapis.com/css2' +
          '?family=Instrument+Serif:ital@0;1' +
          '&family=DM+Sans:wght@300;400;500;600;700' +
          '&display=swap',
      },
    ];

    needed.forEach(({ id, rel, href, crossOrigin }) => {
      if (document.getElementById(id)) return;
      const link = document.createElement('link');
      link.id = id;
      link.rel = rel;
      link.href = href;
      if (crossOrigin) link.crossOrigin = crossOrigin;
      document.head.appendChild(link);
    });

    // Cleanup di-skip on purpose: font tetap ter-cache untuk sesi berikutnya.
  }, []);

  return (
    <div
      style={{
        display: 'flex',
        minHeight: '100vh',
        background: '#FAF8F3',
        fontFamily: 'DM Sans, sans-serif',
        color: '#1A2238',
      }}
    >
      <AdminSidebar />
      <main
        style={{
          flex: 1,
          minWidth: 0,
          padding: '32px 40px 60px 40px',
          maxWidth: 'calc(100% - 240px)',
        }}
      >
        <Outlet />
      </main>
    </div>
  );
}
