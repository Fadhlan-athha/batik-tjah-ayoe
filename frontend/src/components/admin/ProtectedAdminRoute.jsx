// src/components/admin/ProtectedAdminRoute.jsx
//
// Guard untuk semua halaman admin. Kalau belum login, redirect ke /admin/login.
// Dipakai di App.jsx sebagai wrapper untuk route /admin/*.

import { Navigate, useLocation } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext';

export default function ProtectedAdminRoute({ children }) {
  const { isAuthenticated } = useAdminAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    // Simpan lokasi tujuan agar setelah login bisa redirect balik
    return (
      <Navigate
        to="/admin/login"
        replace
        state={{ from: location.pathname }}
      />
    );
  }

  return children;
}
