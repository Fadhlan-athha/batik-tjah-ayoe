// src/components/admin/AdminAuthGate.jsx
//
// Gate component yang nentuin apa yang di-render di route /admin/* :
// - Belum login: render AdminLogin full screen (URL tetap /admin, /admin/katalog, dll)
// - Sudah login: render AdminLayout (sidebar + Outlet nested routes)
//
// Dengan gate ini, URL login sama dengan URL dashboard, jadi gak perlu
// path /admin/login terpisah. User tinggal buka /admin saja.

import { useAdminAuth } from '../../context/AdminAuthContext';
import AdminLayout from '../../layouts/AdminLayout';
import AdminLogin from '../../pages/admin/AdminLogin';

export default function AdminAuthGate() {
  const { isAuthenticated } = useAdminAuth();

  if (!isAuthenticated) {
    return <AdminLogin />;
  }

  return <AdminLayout />;
}
