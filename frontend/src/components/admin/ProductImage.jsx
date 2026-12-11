// src/components/admin/ProductImage.jsx
//
// Wrapper <img> yang otomatis fallback ke placeholder bergaya motif
// kalau file gambar tidak ditemukan di /images/produk/<folder>/<id>.webp
// Dipakai di hampir semua halaman admin yang menampilkan produk.

import { useState } from 'react';
import { getProductImageUrl, priceTierColor } from '../../utils/adminHelpers';

export default function ProductImage({
  product,
  width = 56,
  height = 56,
  radius = 6,
  style = {},
  className = '',
}) {
  // Daftar URL kandidat yang akan dicoba berurutan kalau 404.
  // Pattern untuk multi varian: ID001.webp, ID001Navy.webp, ID001Abu-abu.webp, dll
  const baseUrl = getProductImageUrl(product);
  const candidates = [
    baseUrl,
    `/images/produk/${product.imageFolder}/${product.id}Navy.webp`,
    `/images/produk/${product.imageFolder}/${product.id}Hijau.webp`,
    `/images/produk/${product.imageFolder}/${product.id}Hitam.webp`,
    `/images/produk/${product.imageFolder}/${product.id}Merah.webp`,
    `/images/produk/${product.imageFolder}/${product.id}Abu-abu.webp`,
    `/images/produk/${product.imageFolder}/${product.id}PinkPutih.webp`,
  ];

  const [candidateIdx, setCandidateIdx] = useState(0);
  const [fallback, setFallback] = useState(false);

  const handleError = () => {
    if (candidateIdx < candidates.length - 1) {
      setCandidateIdx(candidateIdx + 1);
    } else {
      setFallback(true);
    }
  };

  if (fallback) {
    // Placeholder gradient dengan inisial motif
    const tierColor = priceTierColor(product.harga);
    const motifShort = String(product.motif || product.id).slice(0, 6);
    return (
      <div
        className={className}
        style={{
          width,
          height,
          borderRadius: radius,
          background: `linear-gradient(135deg, ${tierColor}22 0%, ${tierColor}44 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: tierColor,
          fontFamily: 'Instrument Serif, serif',
          fontSize: Math.max(10, Math.round(width / 5)),
          fontStyle: 'italic',
          flexShrink: 0,
          ...style,
        }}
      >
        {motifShort}
      </div>
    );
  }

  return (
    <img
      className={className}
      src={candidates[candidateIdx]}
      alt={product.nama || product.id}
      onError={handleError}
      style={{
        width,
        height,
        objectFit: 'cover',
        borderRadius: radius,
        flexShrink: 0,
        display: 'block',
        ...style,
      }}
    />
  );
}
