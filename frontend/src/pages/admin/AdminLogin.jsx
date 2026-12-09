// src/pages/admin/AdminLogin.jsx
//
// Halaman login dengan form username/password centered di layar.
// Direplikasi dari login_form() di dashboard/utils/auth.py.
// Credential hardcoded ada di AdminAuthContext.

import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function AdminLogin() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, login } = useAdminAuth();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // Lokasi tujuan setelah login sukses (state dari ProtectedAdminRoute),
  // default ke /admin (Home)
  const redirectTo = location.state?.from || '/admin';

  // Load Google Fonts untuk konsistensi dengan Streamlit (DM Sans + Instrument Serif)
  useEffect(() => {
    const linkIds = ['bta-login-fonts'];
    if (document.getElementById(linkIds[0])) return;
    const link = document.createElement('link');
    link.id = linkIds[0];
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1' +
      '&family=DM+Sans:wght@300;400;500;600;700&display=swap';
    document.head.appendChild(link);
  }, []);

  // Kalau udah login, langsung redirect ke halaman admin
  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const ok = login(username, password);
    if (ok) {
      setError('');
      navigate(redirectTo, { replace: true });
    } else {
      setError('Username atau password tidak sesuai.');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#FAF8F3',
        fontFamily: 'DM Sans, sans-serif',
        color: '#1A2238',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '56px 24px',
      }}
    >
      <div style={{ width: '100%', maxWidth: '420px' }}>
        {/* HEADER EDITORIAL */}
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div
            style={{
              fontFamily: 'Instrument Serif, serif',
              fontSize: '44px',
              color: '#1A2238',
              lineHeight: 1.1,
            }}
          >
            Tjah Ayoe
          </div>
          <div
            style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '11px',
              color: '#B86A4E',
              letterSpacing: '0.24em',
              textTransform: 'uppercase',
              marginTop: '6px',
              fontWeight: 500,
            }}
          >
            Admin Studio
          </div>
          <div
            style={{
              fontFamily: 'Instrument Serif, serif',
              fontStyle: 'italic',
              fontSize: '28px',
              color: '#1A2238',
              marginTop: '24px',
            }}
          >
            Masuk ke dashboard
          </div>
          <p
            style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '13px',
              color: '#6B6B6B',
              marginTop: '8px',
              lineHeight: 1.5,
            }}
          >
            Khusus admin Batik Tjah Ayoe untuk memantau katalog, performa,
            dan prediksi harga.
          </p>
        </div>

        {/* FORM LOGIN */}
        <form
          onSubmit={handleSubmit}
          style={{
            background: '#FFFFFF',
            border: '1px solid #EDE8DD',
            borderRadius: '10px',
            padding: '28px',
          }}
        >
          <label
            htmlFor="username"
            style={{
              display: 'block',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '13px',
              color: '#1A2238',
              fontWeight: 500,
              marginBottom: '6px',
            }}
          >
            Username
          </label>
          <input
            id="username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Masukkan username admin"
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #DDD6C7',
              borderRadius: '6px',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '14px',
              background: '#FFFFFF',
              color: '#1A2238',
              marginBottom: '16px',
              outline: 'none',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#B86A4E')}
            onBlur={(e) => (e.target.style.borderColor = '#DDD6C7')}
            required
          />

          <label
            htmlFor="password"
            style={{
              display: 'block',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '13px',
              color: '#1A2238',
              fontWeight: 500,
              marginBottom: '6px',
            }}
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Masukkan password"
            style={{
              width: '100%',
              padding: '10px 14px',
              border: '1px solid #DDD6C7',
              borderRadius: '6px',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '14px',
              background: '#FFFFFF',
              color: '#1A2238',
              marginBottom: '20px',
              outline: 'none',
            }}
            onFocus={(e) => (e.target.style.borderColor = '#B86A4E')}
            onBlur={(e) => (e.target.style.borderColor = '#DDD6C7')}
            required
          />

          {error && (
            <div
              role="alert"
              style={{
                background: '#FBE8EC',
                color: '#A74E5F',
                border: '1px solid #E5B8C2',
                borderRadius: '6px',
                padding: '10px 14px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '13px',
                marginBottom: '16px',
              }}
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            style={{
              width: '100%',
              background: '#1A2238',
              color: '#FFFFFF',
              border: 'none',
              borderRadius: '6px',
              fontFamily: 'DM Sans, sans-serif',
              fontWeight: 500,
              fontSize: '14px',
              padding: '12px 20px',
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#2A3450';
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(26,34,56,0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#1A2238';
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = 'none';
            }}
          >
            Masuk ke Dashboard
          </button>
        </form>

        {/* FOOTER CAPTION */}
        <div
          style={{
            textAlign: 'center',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '11px',
            color: '#8B8B8B',
            marginTop: '24px',
          }}
        >
          Dashboard internal &middot; Batik Tjah Ayoe &middot; Tim A26-CS280
        </div>
      </div>
    </div>
  );
}
