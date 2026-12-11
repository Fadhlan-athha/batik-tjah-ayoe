// src/pages/admin/AdminKatalog.jsx
//
// Tabel interaktif 33 produk dengan filter kategori + teknik, search, sort,
// badge status stok, thumbnail gambar, export CSV.
// Direplikasi dari dashboard/pages/1_Katalog_Produk.py.

import { useMemo, useState } from 'react';
import Breadcrumb from '../../components/admin/Breadcrumb';
import PageHeader from '../../components/admin/PageHeader';
import ProductImage from '../../components/admin/ProductImage';
import { KATALOG } from '../../data/adminKatalog';
import {
  downloadCsv,
  stokBadgeStyle,
  toCsv,
  truncate,
} from '../../utils/adminHelpers';

const SORT_OPTIONS = {
  'Harga: Rendah ke Tinggi': (a, b) => a.harga - b.harga,
  'Harga: Tinggi ke Rendah': (a, b) => b.harga - a.harga,
  'Nama A-Z': (a, b) => a.nama.localeCompare(b.nama),
  'Stok Terendah': (a, b) => a.stokDummy - b.stokDummy,
};

export default function AdminKatalog() {
  const [query, setQuery] = useState('');
  const [kategoriSel, setKategoriSel] = useState('Semua Kategori');
  const [teknikSel, setTeknikSel] = useState('Semua Teknik');
  const [sortOpt, setSortOpt] = useState('Harga: Rendah ke Tinggi');

  // Daftar unik kategori + teknik buat dropdown
  const kategoriList = useMemo(() => {
    const unique = [...new Set(KATALOG.map((p) => p.kategori))].sort();
    return ['Semua Kategori', ...unique];
  }, []);

  const teknikList = useMemo(() => {
    const unique = [...new Set(KATALOG.map((p) => p.teknikPembuatan))].sort();
    return ['Semua Teknik', ...unique];
  }, []);

  // Apply filter + sort
  const filtered = useMemo(() => {
    let result = [...KATALOG];

    if (query.trim()) {
      const q = query.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.nama.toLowerCase().includes(q) ||
          p.motif.toLowerCase().includes(q) ||
          (p.deskripsi || '').toLowerCase().includes(q)
      );
    }
    if (kategoriSel !== 'Semua Kategori') {
      result = result.filter((p) => p.kategori === kategoriSel);
    }
    if (teknikSel !== 'Semua Teknik') {
      result = result.filter((p) => p.teknikPembuatan === teknikSel);
    }

    const cmp = SORT_OPTIONS[sortOpt];
    if (cmp) result.sort(cmp);

    return result;
  }, [query, kategoriSel, teknikSel, sortOpt]);

  const handleExport = () => {
    const columns = [
      { label: 'ID', get: (r) => r.id },
      { label: 'Nama', get: (r) => r.nama },
      { label: 'Kategori', get: (r) => r.kategori },
      { label: 'Teknik Pembuatan', get: (r) => r.teknikPembuatan },
      { label: 'Motif', get: (r) => r.motif },
      { label: 'Bahan', get: (r) => r.bahan },
      { label: 'Jenis Pewarna', get: (r) => r.jenisPewarna },
      { label: 'Warna', get: (r) => r.warna },
      { label: 'Size', get: (r) => r.size },
      { label: 'Harga', get: (r) => r.hargaFormat },
      { label: 'Stok (Dummy)', get: (r) => r.stokDummy },
      { label: 'Status', get: (r) => r.statusStok },
    ];
    downloadCsv('katalog_batik_tjah_ayoe.csv', toCsv(filtered, columns));
  };

  const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    border: '1px solid #DDD6C7',
    borderRadius: '6px',
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '13px',
    background: '#FFFFFF',
    color: '#1A2238',
    outline: 'none',
  };

  return (
    <>
      <Breadcrumb section="INVENTARIS" current="Katalog Produk" />
      <PageHeader
        titleNormal="Katalog"
        titleItalic="produk"
        subtitle="Tabel interaktif 33 produk dengan pencarian, filter kategori, teknik pembuatan, dan pengurutan harga."
      />

      {/* FILTER BAR */}
      <div
        style={{
          background: '#F2EDE3',
          borderRadius: '10px',
          padding: '16px 20px',
          marginBottom: '16px',
          display: 'grid',
          gridTemplateColumns: '3fr 2fr 2fr 2fr',
          gap: '12px',
        }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari nama produk atau motif..."
          style={inputStyle}
        />
        <select
          value={kategoriSel}
          onChange={(e) => setKategoriSel(e.target.value)}
          style={inputStyle}
        >
          {kategoriList.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
        <select
          value={teknikSel}
          onChange={(e) => setTeknikSel(e.target.value)}
          style={inputStyle}
        >
          {teknikList.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
        <select
          value={sortOpt}
          onChange={(e) => setSortOpt(e.target.value)}
          style={inputStyle}
        >
          {Object.keys(SORT_OPTIONS).map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      </div>

      {/* COUNT + EXPORT BUTTON */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '3fr 1fr',
          gap: '12px',
          marginBottom: '16px',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            color: '#6B6B6B',
          }}
        >
          Menampilkan{' '}
          <strong style={{ color: '#1A2238' }}>{filtered.length} produk</strong>{' '}
          dari total {KATALOG.length} produk aktif.
        </div>
        <button
          type="button"
          onClick={handleExport}
          style={{
            background: '#1A2238',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '6px',
            fontFamily: 'DM Sans, sans-serif',
            fontWeight: 500,
            fontSize: '14px',
            padding: '10px 20px',
            cursor: 'pointer',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => (e.currentTarget.style.background = '#2A3450')}
          onMouseLeave={(e) => (e.currentTarget.style.background = '#1A2238')}
        >
          Export CSV Katalog
        </button>
      </div>

      {/* TABLE */}
      {filtered.length === 0 ? (
        <div
          style={{
            padding: '20px',
            background: '#E8EDF5',
            borderLeft: '3px solid #2C4870',
            borderRadius: '6px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            color: '#1A2238',
          }}
        >
          Tidak ada produk yang cocok dengan filter. Coba ubah kata kunci atau reset filter.
        </div>
      ) : (
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #EDE8DD',
            borderRadius: '10px',
            overflow: 'hidden',
          }}
        >
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontFamily: 'DM Sans, sans-serif',
            }}
          >
            <thead style={{ background: '#F2EDE3' }}>
              <tr>
                {['Foto', 'Produk', 'Kategori', 'Motif', 'Teknik'].map((h) => (
                  <th
                    key={h}
                    style={{
                      padding: '14px 16px',
                      textAlign: 'left',
                      fontSize: '11px',
                      color: '#6B6B6B',
                      textTransform: 'uppercase',
                      letterSpacing: '0.1em',
                      fontWeight: 500,
                    }}
                  >
                    {h}
                  </th>
                ))}
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'right',
                    fontSize: '11px',
                    color: '#6B6B6B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontWeight: 500,
                  }}
                >
                  Harga
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'center',
                    fontSize: '11px',
                    color: '#6B6B6B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontWeight: 500,
                  }}
                >
                  Stok (Dummy)
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'center',
                    fontSize: '11px',
                    color: '#6B6B6B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.1em',
                    fontWeight: 500,
                  }}
                >
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const namaPendek = truncate(
                  p.nama.includes(' - ') ? p.nama.split(' - ').pop() : p.nama,
                  48
                );
                const stokColor = p.stokDummy < 5 ? '#A74E5F' : '#1A2238';
                const badgeStyle = stokBadgeStyle(p.statusStok);

                return (
                  <tr
                    key={p.id}
                    style={{
                      borderBottom: '1px solid #EDE8DD',
                      transition: 'background 0.15s ease',
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = '#FDFBF6')
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = 'transparent')
                    }
                  >
                    <td style={{ padding: '10px 16px', textAlign: 'center' }}>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <ProductImage product={p} width={56} height={56} radius={6} />
                      </div>
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '13px',
                        color: '#1A2238',
                        fontWeight: 500,
                      }}
                    >
                      {namaPendek}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '12px', color: '#6B6B6B' }}>
                      {p.kategori}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '12px', color: '#6B6B6B' }}>
                      {p.motif}
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '12px', color: '#6B6B6B' }}>
                      {p.teknikPembuatan}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontFamily: 'Instrument Serif, serif',
                        fontSize: '15px',
                        color: '#1A2238',
                        textAlign: 'right',
                      }}
                    >
                      {p.hargaFormat}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: '13px',
                        color: stokColor,
                        textAlign: 'center',
                        fontWeight: 500,
                      }}
                    >
                      {p.stokDummy}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'center' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          whiteSpace: 'nowrap',
                          lineHeight: 1.2,
                          padding: '4px 12px',
                          borderRadius: '999px',
                          fontSize: '11px',
                          fontWeight: 500,
                          ...badgeStyle,
                        }}
                      >
                        {p.statusStok}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* FOOTER CATATAN */}
      <div
        style={{
          marginTop: '20px',
          padding: '16px',
          background: '#FFF8EC',
          borderRadius: '8px',
          borderLeft: '3px solid #C9A96B',
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '12px',
          color: '#6B5533',
        }}
      >
        <strong style={{ color: '#1A2238' }}>Catatan:</strong> Kolom <em>Stok</em>,{' '}
        <em>Status</em>, dan <em>Rating</em> menggunakan data simulasi untuk
        keperluan prototipe. Angka produksi riil akan menggantikan data dummy ini
        setelah integrasi dengan sistem inventaris UMKM.
      </div>
    </>
  );
}
