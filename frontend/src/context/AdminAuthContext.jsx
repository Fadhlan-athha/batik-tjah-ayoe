// src/context/AdminAuthContext.jsx
//
// Context kecil untuk state autentikasi admin dashboard.
// Hardcoded credential (admin/asah2026) sesuai keputusan tim capstone:
// tidak perlu backend auth karena dashboard ini internal tools MVP
// dengan 1 role (admin) dan zero data sensitif selain data katalog publik.
//
// Session disimpan di sessionStorage (bukan localStorage) agar hilang
// saat browser ditutup, meminimalkan risiko akses tidak sengaja.

import { createContext, useContext, useEffect, useState } from 'react';

// Kredensial hardcoded. Ubah di sini saja jika perlu rotasi password.
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'asah2026';
const SESSION_KEY = 'bta_admin_authenticated';

const AdminAuthContext = createContext(null);

export function AdminAuthProvider({ children }) {
  // Lazy init dari sessionStorage agar refresh tidak paksa login ulang
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    if (typeof window === 'undefined') return false;
    try {
      return sessionStorage.getItem(SESSION_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Simpan state ke sessionStorage setiap kali berubah
  useEffect(() => {
    try {
      if (isAuthenticated) {
        sessionStorage.setItem(SESSION_KEY, 'true');
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch {
      // sessionStorage bisa throw di mode private browsing, abaikan saja
    }
  }, [isAuthenticated]);

  // Return true kalau kredensial valid, false kalau salah
  const login = (username, password) => {
    const u = String(username || '').trim();
    const p = String(password || '');
    if (u === ADMIN_USERNAME && p === ADMIN_PASSWORD) {
      setIsAuthenticated(true);
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
  };

  return (
    <AdminAuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth harus dipakai di dalam AdminAuthProvider');
  }
  return ctx;
}
