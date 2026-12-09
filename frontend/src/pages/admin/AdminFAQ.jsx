// src/pages/admin/AdminFAQ.jsx
//
// Basis pengetahuan 35 FAQ dengan search + filter kategori + scrollable list.
// Direplikasi dari dashboard/pages/6_FAQ_Explorer.py.

import { useMemo, useState } from 'react';
import Breadcrumb from '../../components/admin/Breadcrumb';
import PageHeader from '../../components/admin/PageHeader';
import { FAQ } from '../../data/adminFaq';
import { downloadCsv, toCsv } from '../../utils/adminHelpers';

const KATEGORI_COLORS = {
  'Produk': '#2C4870',
  'Perawatan Produk': '#5E7A3F',
  'Brand & Profil': '#B86A4E',
  'Pembelian': '#A74E5F',
  'Lokasi & Kontak': '#C9A96B',
  'Pengiriman & Retur': '#1A2238',
};

export default function AdminFAQ() {
  const [query, setQuery] = useState('');
  const [kategoriSel, setKategoriSel] = useState('Semua');

  const kategoriList = useMemo(() => {
    const unique = [...new Set(FAQ.map((f) => f.kategoriFaq))].sort();
    return ['Semua', ...unique];
  }, []);

  const filtered = useMemo(() => {
    let result = FAQ;
    if (kategoriSel !== 'Semua') {
      result = result.filter((f) => f.kategoriFaq === kategoriSel);
    }
    if (query.trim()) {
      const q = query.toLowerCase().trim();
      result = result.filter(
        (f) =>
          (f.pertanyaan || '').toLowerCase().includes(q) ||
          (f.jawaban || '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [query, kategoriSel]);

  const handleExport = () => {
    const columns = [
      { label: 'ID', get: (f) => f.id },
      { label: 'Kategori', get: (f) => f.kategoriFaq },
      { label: 'Pertanyaan', get: (f) => f.pertanyaan },
      { label: 'Jawaban', get: (f) => f.jawaban },
      { label: 'Sumber', get: (f) => f.sumber },
      { label: 'Catatan Keterbatasan', get: (f) => f.catatanKeterbatasan },
    ];
    downloadCsv('faq_batik_tjah_ayoe.csv', toCsv(filtered, columns));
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Breadcrumb section="KNOWLEDGE BASE" current="FAQ Explorer" />
      </div>

      <PageHeader
        titleNormal="Basis pengetahuan"
        titleItalic="layanan pelanggan"
        subtitle="35 entri FAQ terkurasi yang menjadi sumber jawaban asisten Batik Tjah Ayoe dan tim showroom."
      />

      {/* SEARCH + EXPORT */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '3fr 1fr',
          gap: '12px',
          marginBottom: '14px',
        }}
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="mis. lerak, sutra, pengiriman, ukuran..."
          style={inputStyle}
        />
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
          }}
        >
          Export CSV
        </button>
      </div>

      {/* FILTER KATEGORI (Radio) */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '16px' }}>
        {kategoriList.map((k) => {
          const isActive = k === kategoriSel;
          const color = KATEGORI_COLORS[k] || '#6B6B6B';
          return (
            <button
              key={k}
              type="button"
              onClick={() => setKategoriSel(k)}
              style={{
                padding: '6px 14px',
                borderRadius: '999px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '12px',
                fontWeight: 500,
                background: isActive ? color : '#FFFFFF',
                color: isActive ? '#FFFFFF' : color,
                border: `1px solid ${color}`,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
              }}
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* COUNTER */}
      <div
        style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '12px',
          color: '#6B6B6B',
          marginBottom: '12px',
        }}
      >
        Menampilkan <strong style={{ color: '#1A2238' }}>{filtered.length}</strong>{' '}
        dari {FAQ.length} FAQ
      </div>

      {/* FAQ LIST SCROLLABLE */}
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
          Tidak ada FAQ yang cocok dengan '{query}'. Coba kata kunci lain.
        </div>
      ) : (
        <div
          style={{
            maxHeight: '650px',
            overflowY: 'auto',
            paddingRight: '8px',
            scrollBehavior: 'smooth',
          }}
        >
          {filtered.map((f) => {
            const katColor = KATEGORI_COLORS[f.kategoriFaq] || '#6B6B6B';
            return (
              <details
                key={f.id}
                style={{
                  background: '#FFFFFF',
                  border: '1px solid #EDE8DD',
                  borderRadius: '8px',
                  marginBottom: '10px',
                  padding: '14px 20px',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s ease',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = '#B86A4E')}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = '#EDE8DD')}
              >
                <summary
                  style={{
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '14px',
                    color: '#1A2238',
                    cursor: 'pointer',
                    listStyle: 'none',
                  }}
                >
                  <strong>{f.id}</strong> &middot; {f.pertanyaan}
                </summary>
                <div style={{ marginTop: '12px', padding: '4px 0' }}>
                  <div
                    style={{
                      display: 'inline-block',
                      padding: '3px 10px',
                      background: `${katColor}22`,
                      color: katColor,
                      border: `1px solid ${katColor}66`,
                      borderRadius: '999px',
                      fontFamily: 'DM Sans, sans-serif',
                      fontSize: '10px',
                      fontWeight: 500,
                      letterSpacing: '0.1em',
                      textTransform: 'uppercase',
                      marginBottom: '12px',
                    }}
                  >
                    {f.kategoriFaq}
                  </div>
                  <div
                    style={{
                      fontFamily: 'DM Sans, sans-serif',
                      fontSize: '14px',
                      color: '#1A2238',
                      lineHeight: 1.7,
                      marginBottom: '14px',
                    }}
                  >
                    {f.jawaban}
                  </div>

                  {f.sumber && (
                    <div
                      style={{
                        padding: '10px 14px',
                        background: '#F2EDE3',
                        borderRadius: '6px',
                        fontFamily: 'DM Sans, sans-serif',
                        fontSize: '11px',
                        color: '#6B6B6B',
                        marginTop: '10px',
                      }}
                    >
                      <strong style={{ color: '#1A2238' }}>Sumber:</strong> {f.sumber}
                    </div>
                  )}

                  {f.catatanKeterbatasan && (
                    <div
                      style={{
                        padding: '10px 14px',
                        background: '#FFF8EC',
                        borderLeft: '2px solid #C9A96B',
                        borderRadius: '4px',
                        fontFamily: 'DM Sans, sans-serif',
                        fontSize: '11px',
                        color: '#6B5533',
                        marginTop: '8px',
                      }}
                    >
                      <strong>Catatan:</strong> {f.catatanKeterbatasan}
                    </div>
                  )}
                </div>
              </details>
            );
          })}
        </div>
      )}
    </>
  );
}
