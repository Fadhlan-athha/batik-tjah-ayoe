// src/utils/adminHelpers.js
//
// Kumpulan utility function reusable untuk halaman admin.
// Diport dari dashboard/utils/data_loader.py dan utils/components.py
// agar konsisten dengan hasil Streamlit.

/**
 * Format angka ke format Rupiah Indonesia "Rp 675.000".
 */
export function formatRupiah(value) {
  const num = Math.round(Number(value) || 0);
  return 'Rp ' + num.toLocaleString('id-ID');
}

/**
 * Format singkat untuk KPI card: "Rp 798K" atau "Rp 1,5M".
 */
export function formatRupiahShort(value) {
  const num = Number(value) || 0;
  if (num >= 1_000_000) {
    return 'Rp ' + (num / 1_000_000).toFixed(1).replace('.', ',') + 'M';
  } else if (num >= 1_000) {
    return 'Rp ' + Math.round(num / 1_000) + 'K';
  }
  return 'Rp ' + num;
}

/**
 * Tier harga: Entry (< 800K), Core (800K-1.1M), Premium (> 1.1M).
 * Return warna hex sesuai design system BTA.
 */
export function priceTierColor(price) {
  const p = Number(price) || 0;
  if (p < 800_000) return '#5E7A3F'; // hijau-daun
  if (p <= 1_100_000) return '#2C4870'; // biru-pesisir
  return '#B86A4E'; // sogan-clay
}

/**
 * Label tier harga buat display.
 */
export function priceTierLabel(price) {
  const p = Number(price) || 0;
  if (p < 800_000) return 'Entry';
  if (p <= 1_100_000) return 'Core';
  return 'Premium';
}

/**
 * Build URL gambar produk dari folder public/images/produk.
 * Pattern: /images/produk/{folderKategori}/{productId}.webp
 * Fallback: coba cari file dengan prefix productId (misal ID001Navy.webp)
 */
export function getProductImageUrl(product) {
  if (!product) return null;
  const folder = product.imageFolder || 'atasan';
  const id = product.id;
  // Default path, FE akan fallback ke placeholder kalau 404
  return `/images/produk/${folder}/${id}.webp`;
}

/**
 * Daftar URL gambar alternatif untuk produk yang punya multi-varian warna
 * (contoh: ID001Navy.webp, ID001Abu-abu.webp). Dipakai sebagai kandidat
 * fallback kalau gambar default tidak ditemukan.
 */
export function getProductImageCandidates(product) {
  if (!product) return [];
  const folder = product.imageFolder || 'atasan';
  const id = product.id;
  // Produk dengan multi warna biasanya ada file suffix warna
  // Varian yang umum di folder atasanbatik
  const suffixes = ['', 'Navy', 'Abu-abu', 'PinkPutih', 'Hijau', 'Hitam', 'Merah'];
  return suffixes.map((s) => `/images/produk/${folder}/${id}${s}.webp`);
}

/**
 * Status badge color mapping untuk stok.
 */
export function stokBadgeStyle(status) {
  if (status === 'Tersedia') {
    return {
      color: '#5E7A3F',
      background: '#F0F5E8',
      border: '1px solid #5E7A3F',
    };
  }
  if (status === 'Terbatas') {
    return {
      color: '#B86A4E',
      background: '#FDF2E6',
      border: '1px solid #B86A4E',
    };
  }
  // "Stok Tipis"
  return {
    color: '#A74E5F',
    background: '#FBE8EC',
    border: '1px solid #A74E5F',
  };
}

/**
 * Truncate text dengan ellipsis.
 */
export function truncate(text, maxLen = 48) {
  const s = String(text || '');
  if (s.length <= maxLen) return s;
  return s.slice(0, maxLen - 2).trimEnd() + '...';
}

/**
 * Convert array of objects ke CSV string dengan header.
 * Dipakai buat tombol Export CSV di halaman Katalog & FAQ.
 */
export function toCsv(rows, columns) {
  if (!rows || rows.length === 0) return '';
  const escape = (v) => {
    const s = v == null ? '' : String(v);
    if (/[",\n]/.test(s)) {
      return '"' + s.replace(/"/g, '""') + '"';
    }
    return s;
  };
  const header = columns.map((c) => escape(c.label)).join(',');
  const body = rows
    .map((row) => columns.map((c) => escape(c.get(row))).join(','))
    .join('\n');
  return header + '\n' + body;
}

/**
 * Trigger browser download file CSV.
 */
export function downloadCsv(filename, csvString) {
  const blob = new Blob(['﻿' + csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
