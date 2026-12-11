// src/pages/admin/AdminRekomendasi.jsx
//
// Eksplorasi kemiripan produk. Pilih produk acuan, lalu tampilkan 4 produk
// terdekat berdasarkan TF-IDF + Cosine Similarity yang sudah di-precompute.
// Direplikasi dari dashboard/pages/5_Rekomendasi_Mirip.py.

import { useMemo, useState } from 'react';
import Breadcrumb from '../../components/admin/Breadcrumb';
import PageHeader from '../../components/admin/PageHeader';
import SectionTitle from '../../components/admin/SectionTitle';
import ProductImage from '../../components/admin/ProductImage';
import { KATALOG } from '../../data/adminKatalog';
import { SIMILARITY } from '../../data/adminSimilarity';
import { priceTierColor } from '../../utils/adminHelpers';

// Hitung sub-score motif/bahan/harga buat visualisasi bar
function computeSubscores(acuan, target) {
  // Motif similarity
  let motifSim = 0.3;
  if (acuan.motif === target.motif) {
    motifSim = 1.0;
  } else {
    const acuanWords = acuan.motif.toLowerCase().split(/\s+/);
    const targetMotifLower = target.motif.toLowerCase();
    if (acuanWords.some((w) => w && targetMotifLower.includes(w))) {
      motifSim = 0.6;
    }
  }

  // Bahan similarity
  const bahanA = String(acuan.bahan || '').toLowerCase();
  const bahanT = String(target.bahan || '').toLowerCase();
  let bahanSim = 0.4;
  if (bahanA === bahanT) {
    bahanSim = 1.0;
  } else if (bahanA.split(',').some((b) => bahanT.includes(b.trim()))) {
    bahanSim = 0.75;
  }

  // Harga similarity
  const selisih = Math.abs(acuan.harga - target.harga);
  const maxRange = 950_000;
  const hargaSim = Math.max(0, 1 - selisih / maxRange);

  return { motifSim, bahanSim, hargaSim };
}

// Alasan kesamaan dinamis
function pickAlasan(motifSim, bahanSim, hargaSim, target) {
  if (motifSim > 0.8) return 'Motif identik dengan acuan';
  if (bahanSim > 0.8) return 'Bahan dan karakter serupa';
  if (hargaSim > 0.9) return 'Rentang harga identik';
  return `Segmen ${target.kategori.toLowerCase()} yang sama`;
}

export default function AdminRekomendasi() {
  const [selectedId, setSelectedId] = useState(KATALOG[0]?.id || '');

  const acuan = useMemo(
    () => KATALOG.find((p) => p.id === selectedId) || KATALOG[0],
    [selectedId]
  );

  const tierColor = useMemo(() => priceTierColor(acuan.harga), [acuan.harga]);

  // 4 rekomendasi terdekat dari precomputed matrix
  const rekomendasi = useMemo(() => {
    const similarList = SIMILARITY[acuan.id] || [];
    const top4 = similarList.slice(0, 4);
    return top4
      .map((item) => {
        const target = KATALOG.find((p) => p.id === item.targetId);
        if (!target) return null;
        const subscores = computeSubscores(acuan, target);
        return {
          ...target,
          score: item.score * 100,
          ...subscores,
          alasan: pickAlasan(
            subscores.motifSim,
            subscores.bahanSim,
            subscores.hargaSim,
            target
          ),
        };
      })
      .filter(Boolean);
  }, [acuan]);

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
        <Breadcrumb section="SIMILARITY ENGINE" current="Rekomendasi Mirip" />
        <div style={{ textAlign: 'right', paddingTop: '8px' }}>
          <span
            style={{
              background: '#F2EDE3',
              color: '#1A2238',
              padding: '6px 14px',
              borderRadius: '999px',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '11px',
            }}
          >
            Engine: <strong>Cosine Similarity &middot; TF-IDF</strong>
          </span>
        </div>
      </div>

      <PageHeader
        titleNormal="Eksplorasi kemiripan"
        titleItalic="motif & siluet"
        subtitle="Pilih produk acuan untuk menemukan 4 produk alternatif terdekat sebagai dasar strategi cross-selling dan substitusi stok."
      />

      {/* SELECTOR */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '3fr 2fr',
          gap: '16px',
          marginBottom: '20px',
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
          Pilih produk sebagai titik acuan untuk melihat produk serupa dari 33 produk katalog.
        </div>
        <select
          value={selectedId}
          onChange={(e) => setSelectedId(e.target.value)}
          style={inputStyle}
        >
          {KATALOG.map((p) => (
            <option key={p.id} value={p.id}>
              {p.id} &middot; {p.motif}
            </option>
          ))}
        </select>
      </div>

      {/* CARD PRODUK ACUAN */}
      <div
        style={{
          background: '#FFFFFF',
          border: '1px solid #EDE8DD',
          borderRadius: '10px',
          padding: '24px',
          marginBottom: '20px',
          display: 'flex',
          gap: '24px',
          alignItems: 'center',
        }}
      >
        <ProductImage product={acuan} width={100} height={100} radius={8} />
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '11px',
              color: '#B86A4E',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
            }}
          >
            Produk Acuan &middot; {acuan.id}
          </div>
          <div
            style={{
              fontFamily: 'Instrument Serif, serif',
              fontSize: '28px',
              color: '#1A2238',
              marginTop: '6px',
              lineHeight: 1.2,
            }}
          >
            {acuan.motif}
          </div>
          <div
            style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '13px',
              color: '#6B6B6B',
              marginTop: '8px',
            }}
          >
            {acuan.kategori} &middot; {acuan.bahan} &middot; {acuan.teknikPembuatan} &middot;
            Pewarna {acuan.jenisPewarna}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '11px',
              color: '#6B6B6B',
              letterSpacing: '0.15em',
              textTransform: 'uppercase',
            }}
          >
            Harga Ritel
          </div>
          <div
            style={{
              fontFamily: 'Instrument Serif, serif',
              fontSize: '32px',
              color: tierColor,
              marginTop: '4px',
            }}
          >
            {acuan.hargaFormat}
          </div>
        </div>
      </div>

      {/* 4 REKOMENDASI */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: '16px',
        }}
      >
        <SectionTitle titleNormal="4 Rekomendasi" titleItalic="Terdekat" />
        <div
          style={{
            paddingBottom: '12px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '11px',
            color: '#6B6B6B',
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          Diurutkan berdasarkan skor kemiripan
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, 1fr)',
          gap: '16px',
        }}
      >
        {rekomendasi.map((r) => {
          const recTierColor = priceTierColor(r.harga);
          return (
            <div
              key={r.id}
              style={{
                background: '#FFFFFF',
                border: '1px solid #EDE8DD',
                borderRadius: '10px',
                padding: '20px',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 6px 16px rgba(26,34,56,0.06)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div style={{ display: 'flex', gap: '16px', alignItems: 'flex-start' }}>
                <ProductImage product={r} width={80} height={80} radius={8} />
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div
                      style={{
                        fontFamily: 'DM Sans, sans-serif',
                        fontSize: '10px',
                        color: '#B86A4E',
                        letterSpacing: '0.1em',
                        textTransform: 'uppercase',
                      }}
                    >
                      {r.kategori}
                    </div>
                    <div
                      style={{
                        background: '#F0F5E8',
                        color: '#5E7A3F',
                        padding: '3px 10px',
                        borderRadius: '999px',
                        fontFamily: 'DM Sans, sans-serif',
                        fontSize: '10px',
                        fontWeight: 600,
                      }}
                    >
                      {r.score.toFixed(0)}% MIRIP
                    </div>
                  </div>
                  <div
                    style={{
                      fontFamily: 'Instrument Serif, serif',
                      fontSize: '20px',
                      color: '#1A2238',
                      marginTop: '4px',
                    }}
                  >
                    {r.motif}
                  </div>
                  <div
                    style={{
                      fontFamily: 'Instrument Serif, serif',
                      fontSize: '16px',
                      color: recTierColor,
                      marginTop: '4px',
                    }}
                  >
                    {r.hargaFormat}
                  </div>
                  <div
                    style={{
                      fontFamily: 'DM Sans, sans-serif',
                      fontSize: '12px',
                      color: '#6B6B6B',
                      marginTop: '8px',
                    }}
                  >
                    {r.alasan}
                  </div>
                </div>
              </div>

              {/* Sub-scores */}
              <div
                style={{
                  marginTop: '16px',
                  paddingTop: '14px',
                  borderTop: '1px solid #EDE8DD',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(3, 1fr)',
                  gap: '12px',
                }}
              >
                {[
                  { label: 'Motif', value: r.motifSim, color: '#1A2238' },
                  { label: 'Bahan', value: r.bahanSim, color: '#2C4870' },
                  { label: 'Harga', value: r.hargaSim, color: '#B86A4E' },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '10px', color: '#6B6B6B' }}>
                      {bar.label} {(bar.value * 100).toFixed(0)}%
                    </div>
                    <div style={{ height: '4px', background: '#F2EDE3', borderRadius: '2px', marginTop: '4px' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${bar.value * 100}%`,
                          background: bar.color,
                          borderRadius: '2px',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
