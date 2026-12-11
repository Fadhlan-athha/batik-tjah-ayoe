// src/components/admin/AdminSidebar.jsx
//
// Sidebar navigasi fixed di kiri dengan:
// - Header "Tjah Ayoe / ADMIN"
// - 7 nav link (Home, Katalog, Analisis, Stok, Prediksi, Rekomendasi, FAQ)
// - Tombol logout
// - Footer kecil
// Direplikasi dari render_sidebar() di dashboard/utils/theme.py

import { NavLink, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

const NAV_ITEMS = [
  { to: '/admin',             label: 'Home / Overview',  end: true },
  { to: '/admin/katalog',     label: 'Katalog Produk' },
  { to: '/admin/analisis',    label: 'Analisis Produk' },
  { to: '/admin/stok',        label: 'Stok & Penjualan' },
  { to: '/admin/prediksi',    label: 'Prediksi Harga' },
  { to: '/admin/rekomendasi', label: 'Rekomendasi Mirip' },
  { to: '/admin/faq',         label: 'FAQ Explorer' },
];

export default function AdminSidebar() {
  const navigate = useNavigate();
  const { logout } = useAdminAuth();

  const handleLogout = () => {
    logout();
    navigate('/admin/login', { replace: true });
  };

  return (
    <aside
      style={{
        width: '240px',
        minWidth: '240px',
        background: '#1A2238',
        color: '#FAF8F3',
        display: 'flex',
        flexDirection: 'column',
        position: 'sticky',
        top: 0,
        height: '100vh',
        overflowY: 'auto',
      }}
    >
      {/* HEADER BRANDING */}
      <div
        style={{
          padding: '24px 16px 20px 16px',
          borderBottom: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div
          style={{
            fontFamily: 'Instrument Serif, serif',
            fontSize: '22px',
            color: '#FAF8F3',
            lineHeight: 1,
          }}
        >
          Tjah Ayoe
        </div>
        <div
          style={{
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '10px',
            color: '#B86A4E',
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            marginTop: '6px',
          }}
        >
          Admin
        </div>
      </div>

      {/* NAV LINKS */}
      <nav style={{ flex: 1, paddingTop: '12px' }}>
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            style={({ isActive }) => ({
              display: 'block',
              padding: isActive ? '10px 13px' : '10px 16px',
              margin: '4px 8px',
              borderRadius: '4px',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '14px',
              fontWeight: isActive ? 500 : 400,
              color: isActive ? '#FFFFFF' : '#CFCFD8',
              background: isActive
                ? 'linear-gradient(90deg, rgba(184,106,78,0.25) 0%, transparent 100%)'
                : 'transparent',
              borderLeft: isActive ? '3px solid #B86A4E' : '3px solid transparent',
              textDecoration: 'none',
              transition: 'all 0.2s ease',
            })}
          >
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* LOGOUT BUTTON */}
      <div style={{ padding: '0 12px 16px 12px' }}>
        <button
          type="button"
          onClick={handleLogout}
          style={{
            width: '100%',
            background: 'rgba(255,255,255,0.06)',
            color: '#FAF8F3',
            border: '1px solid rgba(255,255,255,0.16)',
            borderRadius: '6px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            fontWeight: 500,
            padding: '8px 16px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#A74E5F';
            e.currentTarget.style.borderColor = '#A74E5F';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255,255,255,0.06)';
            e.currentTarget.style.borderColor = 'rgba(255,255,255,0.16)';
          }}
        >
          Logout
        </button>
      </div>

      {/* FOOTER */}
      <div
        style={{
          padding: '16px',
          borderTop: '1px solid rgba(255,255,255,0.08)',
        }}
      >
        <div
          style={{
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '11px',
            color: '#8B8B9A',
            lineHeight: 1.5,
          }}
        >
          Data Science Specialist
          <br />
          Tim A26-CS280 &middot; v1.0.0
        </div>
      </div>
    </aside>
  );
}
