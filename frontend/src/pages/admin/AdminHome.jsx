// src/pages/admin/AdminHome.jsx
//
// Halaman Home/Overview dashboard admin.
// Direplikasi dari dashboard/Home.py.
// Konten: 4 KPI card + donut kategori + alert stok tipis + 5 produk pilihan.

import { useMemo } from 'react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';

import Breadcrumb from '../../components/admin/Breadcrumb';
import PageHeader from '../../components/admin/PageHeader';
import KpiCard from '../../components/admin/KpiCard';
import SectionTitle from '../../components/admin/SectionTitle';
import ProductImage from '../../components/admin/ProductImage';
import { KATALOG } from '../../data/adminKatalog';
import {
  formatRupiahShort,
  priceTierColor,
  truncate,
} from '../../utils/adminHelpers';
import {
  CHART_PALETTE,
  TOOLTIP_CONTENT_STYLE,
  TOOLTIP_ITEM_STYLE,
  TOOLTIP_LABEL_STYLE,
} from '../../utils/adminChart';

export default function AdminHome() {
  // Hitung KPI utama
  const { totalProduk, totalStok, avgHarga, medianHarga, avgRating, totalUlasan } = useMemo(() => {
    const total = KATALOG.length;
    const stokSum = KATALOG.reduce((s, p) => s + Number(p.stokDummy || 0), 0);
    const hargaArr = KATALOG.map((p) => Number(p.harga)).sort((a, b) => a - b);
    const avg = hargaArr.reduce((s, h) => s + h, 0) / hargaArr.length;
    const mid = Math.floor(hargaArr.length / 2);
    const median =
      hargaArr.length % 2 === 0
        ? (hargaArr[mid - 1] + hargaArr[mid]) / 2
        : hargaArr[mid];
    const ratingSum = KATALOG.reduce((s, p) => s + Number(p.ratingDummy || 0), 0);
    const ulasanSum = KATALOG.reduce((s, p) => s + Number(p.ulasanDummy || 0), 0);
    return {
      totalProduk: total,
      totalStok: stokSum,
      avgHarga: avg,
      medianHarga: median,
      avgRating: ratingSum / total,
      totalUlasan: ulasanSum,
    };
  }, []);

  // Distribusi kategori untuk donut chart
  const kategoriData = useMemo(() => {
    const counts = {};
    for (const p of KATALOG) {
      counts[p.kategori] = (counts[p.kategori] || 0) + 1;
    }
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, []);

  // Alert stok tipis (< 5)
  const stokTipis = useMemo(() => {
    return KATALOG.filter((p) => p.stokDummy < 5)
      .sort((a, b) => a.stokDummy - b.stokDummy)
      .slice(0, 4);
  }, []);

  // 5 produk pilihan (tengah distribusi harga)
  const produkPilihan = useMemo(() => {
    const sorted = [...KATALOG].sort((a, b) => a.harga - b.harga);
    return sorted.slice(10, 15);
  }, []);

  return (
    <>
      <Breadcrumb section="RINGKASAN EKSEKUTIF" current="Home Overview" />
      <PageHeader
        titleNormal="Ringkasan operasional"
        titleItalic="Tjah Ayoe"
        subtitle="Metrik katalog riil (33 produk) dipadukan dengan simulasi inventaris dan kepuasan pelanggan untuk memantau performa harian."
      />

      {/* 4 KPI CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '32px',
        }}
      >
        <KpiCard
          label="Total Produk"
          value={String(totalProduk)}
          subtitle="Katalog aktif musim 2026"
          accent="muted"
        />
        <KpiCard
          label="Total Stok (Dummy)"
          value={String(totalStok)}
          subtitle="Simulasi inventaris 33 produk"
          accent="warning"
        />
        <KpiCard
          label="Rata-rata Harga"
          value={formatRupiahShort(avgHarga)}
          subtitle={`Median ${formatRupiahShort(medianHarga)}`}
          accent="muted"
        />
        <KpiCard
          label="Rating (Dummy)"
          value={avgRating.toFixed(2)}
          subtitle={`Dari ${totalUlasan.toLocaleString('id-ID')} ulasan tersimulasi`}
          accent="success"
        />
      </div>

      {/* 2 KOLOM: Donut Kategori + Alert Panel Stok */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '3fr 2fr',
          gap: '16px',
          marginBottom: '40px',
        }}
      >
        {/* Donut Chart */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #EDE8DD',
            borderRadius: '10px',
            padding: '24px',
          }}
        >
          <SectionTitle
            titleNormal="Distribusi"
            titleItalic="Kategori"
            subtitle="Proporsi 33 produk aktif per lini koleksi."
          />
          <div style={{ width: '100%', height: '380px', position: 'relative' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={kategoriData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={85}
                  outerRadius={135}
                  paddingAngle={1}
                  label={({ name, percent }) =>
                    `${name} (${(percent * 100).toFixed(0)}%)`
                  }
                  labelLine={{ stroke: '#CFCFD8' }}
                  style={{
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '11px',
                  }}
                >
                  {kategoriData.map((entry, idx) => (
                    <Cell
                      key={entry.name}
                      fill={CHART_PALETTE[idx % CHART_PALETTE.length]}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  formatter={(value, name) => [`${value} produk`, name]}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div
              style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
                pointerEvents: 'none',
              }}
            >
              <div
                style={{
                  fontFamily: 'Instrument Serif, serif',
                  fontSize: '36px',
                  color: '#1A2238',
                  fontWeight: 700,
                  lineHeight: 1,
                }}
              >
                {totalProduk}
              </div>
              <div
                style={{
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '11px',
                  color: '#6B6B6B',
                  letterSpacing: '0.15em',
                  marginTop: '4px',
                }}
              >
                PRODUK
              </div>
            </div>
          </div>
        </div>

        {/* Alert Panel */}
        <div
          style={{
            background: '#FFFFFF',
            border: '1px solid #EDE8DD',
            borderRadius: '10px',
            padding: '24px',
          }}
        >
          <SectionTitle
            titleNormal="Alert"
            titleItalic="Panel"
            subtitle="Produk dengan stok kritis (&lt; 5 pcs, data simulasi)."
          />
          {stokTipis.length === 0 ? (
            <div
              style={{
                padding: '20px',
                background: '#F0F5E8',
                borderLeft: '3px solid #5E7A3F',
                borderRadius: '6px',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '13px',
                color: '#3C5225',
              }}
            >
              Semua produk memiliki stok di atas threshold minimum.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {stokTipis.map((p) => {
                const namaRaw = p.nama.includes(' - ')
                  ? p.nama.split(' - ').pop()
                  : p.nama;
                const namaUtama = truncate(
                  namaRaw.split(' | ')[0].trim(),
                  34
                );
                return (
                  <div
                    key={p.id}
                    style={{
                      background: '#FFFFFF',
                      border: '1px solid #EDE8DD',
                      padding: '14px 18px',
                      borderRadius: '10px',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '12px',
                    }}
                  >
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          fontFamily: 'DM Sans, sans-serif',
                          fontSize: '13px',
                          color: '#1A2238',
                          fontWeight: 500,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {namaUtama}
                      </div>
                      <div
                        style={{
                          fontFamily: 'DM Sans, sans-serif',
                          fontSize: '11px',
                          color: '#8B8B8B',
                          marginTop: '4px',
                        }}
                      >
                        Motif {p.motif} &middot; {p.kategori}
                      </div>
                    </div>
                    <div
                      style={{
                        padding: '5px 12px',
                        background: '#FBE8EC',
                        color: '#A74E5F',
                        border: '1px solid #E5B8C2',
                        borderRadius: '999px',
                        flexShrink: 0,
                        fontFamily: 'DM Sans, sans-serif',
                        fontSize: '11px',
                        fontWeight: 600,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      Sisa {p.stokDummy} pcs
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* PRODUK PILIHAN */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px' }}>
        <SectionTitle
          titleNormal="Produk"
          titleItalic="Pilihan"
          subtitle="Kurasi editorial 5 produk unggulan untuk ditampilkan di storefront."
        />
        <div style={{ paddingBottom: '12px' }}>
          <span
            style={{
              color: '#B86A4E',
              fontFamily: 'DM Sans, sans-serif',
              fontSize: '13px',
            }}
          >
            Kelola semua 33 produk →
          </span>
        </div>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(5, 1fr)',
          gap: '12px',
        }}
      >
        {produkPilihan.map((p) => {
          const namaPendek = truncate(
            p.nama.includes(' - ') ? p.nama.split(' - ').pop() : p.nama,
            42
          );
          const tierColor = priceTierColor(p.harga);

          return (
            <div
              key={p.id}
              style={{
                background: '#FFFFFF',
                border: '1px solid #EDE8DD',
                borderRadius: '10px',
                overflow: 'hidden',
                transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                cursor: 'default',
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
              <div
                style={{
                  height: '220px',
                  background: '#F2EDE3',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                }}
              >
                <ProductImage
                  product={p}
                  width="100%"
                  height="100%"
                  radius={0}
                  style={{ objectFit: 'cover' }}
                />
              </div>
              <div style={{ padding: '14px 16px' }}>
                <div
                  style={{
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '12px',
                    color: '#1A2238',
                    fontWeight: 500,
                    lineHeight: 1.35,
                    minHeight: '52px',
                  }}
                >
                  {namaPendek}
                </div>
                <div
                  style={{
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '10px',
                    color: '#B86A4E',
                    marginTop: '6px',
                    letterSpacing: '0.1em',
                    textTransform: 'uppercase',
                  }}
                >
                  {p.motif}
                </div>
                <div
                  style={{
                    fontFamily: 'Instrument Serif, serif',
                    fontSize: '18px',
                    color: tierColor,
                    marginTop: '8px',
                  }}
                >
                  {p.hargaFormat}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
