// src/pages/admin/AdminPrediksi.jsx
//
// Simulator prediksi harga retail untuk SKU baru.
// Form dengan 5 input, submit ke POST /admin/predict-price (backend FastAPI),
// tampilkan hasil + confidence range + segmen + margin + kontribusi faktor,
// lalu daftar produk serupa dengan tiered matching.
// Direplikasi dari dashboard/pages/4_Prediksi_Harga.py.

import { useMemo, useState } from 'react';
import Breadcrumb from '../../components/admin/Breadcrumb';
import PageHeader from '../../components/admin/PageHeader';
import SectionTitle from '../../components/admin/SectionTitle';
import BorderedCard from '../../components/admin/BorderedCard';
import ProductImage from '../../components/admin/ProductImage';
import { MODEL_META } from '../../data/adminModelMeta';
import { KATALOG } from '../../data/adminKatalog';
import { predictPrice } from '../../services/adminApi';
import { formatRupiah, formatRupiahShort } from '../../utils/adminHelpers';

const FEATURE_LABEL = {
  'Teknik Pembuatan': 'Teknik Pembatikan',
  Kategori: 'Lini Koleksi',
  'Jenis Pewarna': 'Jenis Pewarnaan',
  Jumlah_Size: 'Variasi Ukuran',
  Jumlah_Warna: 'Variasi Warna',
};

// Segmen label + warna berdasarkan harga
function getSegmen(pred) {
  if (pred < 800_000) return { label: 'Entry - Akuisisi Pelanggan', color: '#5E7A3F' };
  if (pred <= 1_100_000) return { label: 'Mid-Core Heritage', color: '#2C4870' };
  return { label: 'Premium Atelier', color: '#B86A4E' };
}

export default function AdminPrediksi() {
  const featureValues = MODEL_META.featureValues;
  const metrics = MODEL_META.metrics;

  const [form, setForm] = useState({
    kategori: featureValues.Kategori[0],
    teknik: featureValues['Teknik Pembuatan'][0],
    pewarna: featureValues['Jenis Pewarna'][0],
    jumlahSize: 4,
    jumlahWarna: 3,
  });

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const res = await predictPrice({
      kategori: form.kategori,
      teknik_pembuatan: form.teknik,
      jenis_pewarna: form.pewarna,
      jumlah_size: form.jumlahSize,
      jumlah_warna: form.jumlahWarna,
    });
    setLoading(false);
    if (res.ok) {
      setResult(res.data);
    } else {
      setError(res.error);
    }
  };

  // Produk serupa dengan tiered matching (sama persis Streamlit)
  const produkSerupa = useMemo(() => {
    const tier1 = KATALOG.filter(
      (p) =>
        p.kategori === form.kategori &&
        p.teknikPembuatan === form.teknik &&
        p.jenisPewarna === form.pewarna
    );
    const tier1Ids = new Set(tier1.map((p) => p.id));
    const tier2 = KATALOG.filter(
      (p) =>
        p.kategori === form.kategori &&
        p.teknikPembuatan === form.teknik &&
        !tier1Ids.has(p.id)
    );
    const tier2Ids = new Set(tier2.map((p) => p.id));
    const tier3 = KATALOG.filter(
      (p) => p.kategori === form.kategori && !tier1Ids.has(p.id) && !tier2Ids.has(p.id)
    );

    const labelTier = (arr, lvl) => arr.map((p) => ({ ...p, matchLevel: lvl }));
    return [
      ...labelTier(tier1, 'Exact match (kategori + teknik + pewarna)'),
      ...labelTier(tier2, 'Partial match (kategori + teknik)'),
      ...labelTier(tier3, 'Partial match (kategori saja)'),
    ].slice(0, 3);
  }, [form.kategori, form.teknik, form.pewarna]);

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

  const labelStyle = {
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '11px',
    color: '#6B6B6B',
    letterSpacing: '0.15em',
    textTransform: 'uppercase',
    marginBottom: '6px',
    display: 'block',
  };

  const chipStyle = {
    background: '#F2EDE3',
    color: '#1A2238',
    padding: '6px 14px',
    borderRadius: '999px',
    fontFamily: 'DM Sans, sans-serif',
    fontSize: '11px',
    marginRight: '6px',
    whiteSpace: 'nowrap',
    display: 'inline-block',
  };

  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <Breadcrumb section="PRICE PREDICTION MODEL" current="Prediksi Harga" />
        <div style={{ textAlign: 'right', paddingTop: '8px' }}>
          <span style={chipStyle}>
            Model: <strong>{metrics.best_model_name}</strong>
          </span>
          <span style={chipStyle}>
            R² CV: <strong>{metrics.loocv_r2.toFixed(2)}</strong>
          </span>
          <span style={chipStyle}>
            MAE: <strong>{formatRupiahShort(metrics.loocv_mae)}</strong>
          </span>
        </div>
      </div>

      <PageHeader
        titleNormal="Simulator prediksi"
        titleItalic="harga atelier"
        subtitle="Estimasi harga ritel optimal untuk SKU baru berdasarkan lini koleksi, teknik pembatikan, dan jenis pewarnaan."
      />

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 3fr', gap: '20px' }}>
        {/* FORM INPUT */}
        <BorderedCard>
          <SectionTitle
            titleNormal="Parameter"
            titleItalic="Produk"
            subtitle="Atur spesifikasi untuk melihat estimasi harga."
          />
          <form onSubmit={handleSubmit}>
            <label style={labelStyle}>Kategori Produk</label>
            <select
              value={form.kategori}
              onChange={(e) => setForm({ ...form, kategori: e.target.value })}
              style={inputStyle}
            >
              {featureValues.Kategori.map((k) => (
                <option key={k} value={k}>{k}</option>
              ))}
            </select>

            <div style={{ height: '16px' }} />

            <label style={labelStyle}>Teknik Pembatikan</label>
            <select
              value={form.teknik}
              onChange={(e) => setForm({ ...form, teknik: e.target.value })}
              style={inputStyle}
            >
              {featureValues['Teknik Pembuatan'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <div style={{ height: '16px' }} />

            <label style={labelStyle}>Jenis Pewarna</label>
            <select
              value={form.pewarna}
              onChange={(e) => setForm({ ...form, pewarna: e.target.value })}
              style={inputStyle}
            >
              {featureValues['Jenis Pewarna'].map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>

            <div style={{ height: '20px' }} />

            <label style={labelStyle}>Jumlah Opsi</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
              <div>
                <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '12px', color: '#1A2238', marginBottom: '4px' }}>
                  Ukuran: <strong>{form.jumlahSize}</strong>
                </div>
                <input
                  type="range"
                  min="1"
                  max="6"
                  value={form.jumlahSize}
                  onChange={(e) => setForm({ ...form, jumlahSize: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>
              <div>
                <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '12px', color: '#1A2238', marginBottom: '4px' }}>
                  Warna: <strong>{form.jumlahWarna}</strong>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={form.jumlahWarna}
                  onChange={(e) => setForm({ ...form, jumlahWarna: Number(e.target.value) })}
                  style={{ width: '100%' }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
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
                marginTop: '20px',
                cursor: loading ? 'not-allowed' : 'pointer',
                opacity: loading ? 0.6 : 1,
              }}
            >
              {loading ? 'Menghitung prediksi...' : 'Hitung Prediksi Harga'}
            </button>

            {error && (
              <div
                style={{
                  marginTop: '12px',
                  background: '#FBE8EC',
                  color: '#A74E5F',
                  border: '1px solid #E5B8C2',
                  borderRadius: '6px',
                  padding: '10px 14px',
                  fontSize: '12px',
                  fontFamily: 'DM Sans, sans-serif',
                }}
              >
                Gagal prediksi. Pastikan backend FastAPI jalan di endpoint /admin/predict-price.
              </div>
            )}
          </form>
        </BorderedCard>

        {/* HASIL PREDIKSI */}
        <div>
          {result ? (
            <>
              {(() => {
                const pred = result.predicted_price;
                const segmen = getSegmen(pred);
                const cogsEst = pred * 0.55;
                const marginPct = ((pred - cogsEst) / pred) * 100;

                return (
                  <BorderedCard style={{ marginBottom: '16px' }}>
                    <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '11px', color: '#6B6B6B', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
                      Estimasi Harga Ritel Optimal
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginTop: '16px' }}>
                      <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '56px', color: segmen.color, lineHeight: 1, letterSpacing: '-0.02em' }}>
                        {formatRupiah(pred)}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '11px', color: '#6B6B6B', marginBottom: '4px' }}>
                          Margin Proyeksi
                        </div>
                        <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '28px', color: '#1A2238' }}>
                          {marginPct.toFixed(0)}%
                        </div>
                      </div>
                    </div>
                    <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'space-between', paddingTop: '16px', borderTop: '1px solid #EDE8DD' }}>
                      <div>
                        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '12px', color: '#6B6B6B' }}>
                          Rentang kepercayaan:{' '}
                        </span>
                        <span style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: '#1A2238', fontWeight: 500 }}>
                          {formatRupiah(result.predicted_price_lower)} - {formatRupiah(result.predicted_price_upper)}
                        </span>
                      </div>
                      <span
                        style={{
                          background: `${segmen.color}22`,
                          color: segmen.color,
                          padding: '4px 12px',
                          borderRadius: '999px',
                          fontFamily: 'DM Sans, sans-serif',
                          fontSize: '11px',
                          fontWeight: 500,
                        }}
                      >
                        Segmen: {segmen.label}
                      </span>
                    </div>
                  </BorderedCard>
                );
              })()}

              {/* KONTRIBUSI FAKTOR */}
              {result.feature_contribution && (
                <BorderedCard>
                  <SectionTitle
                    titleNormal="Kontribusi Faktor"
                    titleItalic="Harga"
                    subtitle="Bobot relatif setiap fitur pada keputusan model regresi."
                  />
                  {Object.entries(result.feature_contribution)
                    .sort((a, b) => b[1] - a[1])
                    .map(([feat, pct]) => (
                      <div key={feat} style={{ marginBottom: '14px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px', fontFamily: 'DM Sans, sans-serif', fontSize: '13px' }}>
                          <span style={{ color: '#1A2238' }}>
                            {FEATURE_LABEL[feat] || feat}
                          </span>
                          <span style={{ color: '#B86A4E', fontWeight: 600 }}>
                            {pct.toFixed(0)}%
                          </span>
                        </div>
                        <div style={{ height: '6px', background: '#F2EDE3', borderRadius: '3px', overflow: 'hidden' }}>
                          <div
                            style={{
                              height: '100%',
                              width: `${pct}%`,
                              background: '#B86A4E',
                              borderRadius: '3px',
                              transition: 'width 0.6s ease',
                            }}
                          />
                        </div>
                      </div>
                    ))}
                </BorderedCard>
              )}
            </>
          ) : (
            <BorderedCard>
              <div
                style={{
                  padding: '40px 20px',
                  textAlign: 'center',
                  fontFamily: 'Instrument Serif, serif',
                  fontSize: '24px',
                  color: '#1A2238',
                }}
              >
                Isi parameter di sebelah kiri
              </div>
              <div
                style={{
                  textAlign: 'center',
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '13px',
                  color: '#6B6B6B',
                  marginTop: '6px',
                }}
              >
                Klik tombol "Hitung Prediksi Harga" untuk melihat estimasi harga ritel optimal.
              </div>
            </BorderedCard>
          )}
        </div>
      </div>

      {/* PRODUK SERUPA */}
      <div style={{ marginTop: '16px' }}>
        <BorderedCard>
          <SectionTitle
            titleNormal="Produk Serupa di"
            titleItalic="Katalog"
            subtitle={`Referensi 3 produk katalog paling mirip dengan spesifikasi input (Kategori: <strong>${form.kategori}</strong>, Teknik: <strong>${form.teknik}</strong>, Pewarna: <strong>${form.pewarna}</strong>) untuk validasi harga pasar.`}
          />

          {produkSerupa.length === 0 ? (
            <div
              style={{
                padding: '16px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '13px',
                color: '#6B6B6B',
              }}
            >
              Belum ada produk dengan kategori yang sama di katalog.
            </div>
          ) : (
            produkSerupa.map((p) => {
              const selisih = result ? Math.round(result.predicted_price - p.harga) : 0;
              const selisihColor = selisih < 0 ? '#5E7A3F' : '#B86A4E';
              const selisihSign = selisih > 0 ? '+' : (selisih < 0 ? '-' : '');
              let badgeBg = '#FDF2E6';
              let badgeFg = '#B86A4E';
              if (p.matchLevel.includes('Exact')) {
                badgeBg = '#F0F5E8';
                badgeFg = '#5E7A3F';
              } else if (p.matchLevel.includes('teknik')) {
                badgeBg = '#E8EDF5';
                badgeFg = '#2C4870';
              }

              return (
                <div
                  key={p.id}
                  style={{
                    display: 'flex',
                    gap: '16px',
                    alignItems: 'center',
                    padding: '14px 16px',
                    background: '#FDFBF6',
                    border: '1px solid #EDE8DD',
                    borderRadius: '10px',
                    marginBottom: '10px',
                  }}
                >
                  <ProductImage product={p} width={72} height={72} radius={8} />
                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                      <span style={{ fontFamily: 'Instrument Serif, serif', fontSize: '17px', color: '#1A2238' }}>
                        {p.motif}
                      </span>
                      <span
                        style={{
                          background: badgeBg,
                          color: badgeFg,
                          padding: '2px 10px',
                          borderRadius: '999px',
                          fontFamily: 'DM Sans, sans-serif',
                          fontSize: '10px',
                          fontWeight: 600,
                        }}
                      >
                        {p.matchLevel}
                      </span>
                    </div>
                    <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '12px', color: '#6B6B6B' }}>
                      {p.kategori} &middot; {p.teknikPembuatan} &middot; Pewarna {p.jenisPewarna} &middot; {p.bahan}
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '18px', color: '#1A2238' }}>
                      {p.hargaFormat}
                    </div>
                    {result && (
                      <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: selisihColor, fontWeight: 500, marginTop: '4px' }}>
                        Selisih: {selisihSign}{formatRupiah(Math.abs(selisih))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </BorderedCard>
      </div>

      {/* DISCLAIMER */}
      <div
        style={{
          marginTop: '16px',
          padding: '16px 20px',
          background: '#FFF8EC',
          borderLeft: '3px solid #C9A96B',
          borderRadius: '8px',
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '12px',
          color: '#6B5533',
        }}
      >
        <strong style={{ color: '#1A2238' }}>Keterbatasan Model:</strong> Dataset latih
        hanya 33 produk, sehingga R² LOOCV {metrics.loocv_r2.toFixed(2)} dan MAE{' '}
        {formatRupiahShort(metrics.loocv_mae)} masih bersifat MVP. Disarankan menambah
        data (target 100+ produk) dan fitur kontekstual (musim rilis, biaya produksi)
        untuk meningkatkan akurasi production.
      </div>
    </>
  );
}
