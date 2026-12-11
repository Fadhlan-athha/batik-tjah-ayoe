// src/pages/admin/AdminAnalisis.jsx
//
// 6 chart analisis portofolio 33 produk.
// Direplikasi dari dashboard/pages/2_Analisis_Produk.py.

import { useMemo } from 'react';
import {
  Bar,
  BarChart,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import Breadcrumb from '../../components/admin/Breadcrumb';
import PageHeader from '../../components/admin/PageHeader';
import SectionTitle from '../../components/admin/SectionTitle';
import BorderedCard from '../../components/admin/BorderedCard';
import { KATALOG } from '../../data/adminKatalog';
import { formatRupiahShort } from '../../utils/adminHelpers';
import {
  CHART_PALETTE,
  TOOLTIP_CONTENT_STYLE,
  TOOLTIP_ITEM_STYLE,
  TOOLTIP_LABEL_STYLE,
} from '../../utils/adminChart';

// Simplifier bahan: sesuai logika di Streamlit
function simplifyBahan(bahan) {
  if (!bahan) return 'Lainnya';
  const lower = String(bahan).toLowerCase();
  if (lower.includes('katun') && !lower.includes(',')) return 'Katun';
  if (lower.includes('katun')) return 'Katun + Bahan Lain';
  if (lower.includes('duchess')) return 'Duchess/Satin';
  return bahan;
}

export default function AdminAnalisis() {
  // Data chart 1: Rata-rata harga per teknik
  const hargaPerTeknik = useMemo(() => {
    const groups = {};
    for (const p of KATALOG) {
      if (!groups[p.teknikPembuatan]) groups[p.teknikPembuatan] = [];
      groups[p.teknikPembuatan].push(p.harga);
    }
    return Object.entries(groups)
      .map(([name, arr]) => ({
        name,
        label: `${name} (${arr.length} produk)`,
        value: arr.reduce((s, h) => s + h, 0) / arr.length,
        count: arr.length,
      }))
      .sort((a, b) => a.value - b.value);
  }, []);

  // Data chart 2: Frekuensi motif heritage (top 5)
  const motifTop5 = useMemo(() => {
    const counts = {};
    for (const p of KATALOG) {
      counts[p.motif] = (counts[p.motif] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, []);

  // Data chart 3: Distribusi tier harga
  const distribusiTier = useMemo(() => {
    const tiers = { Entry: 0, Core: 0, Premium: 0 };
    for (const p of KATALOG) {
      if (p.harga < 800_000) tiers.Entry++;
      else if (p.harga <= 1_100_000) tiers.Core++;
      else tiers.Premium++;
    }
    const total = KATALOG.length;
    return [
      { name: 'Entry (< Rp 800K)', value: tiers.Entry, pct: ((tiers.Entry / total) * 100).toFixed(0), color: '#5E7A3F' },
      { name: 'Core (Rp 800K - 1.1M)', value: tiers.Core, pct: ((tiers.Core / total) * 100).toFixed(0), color: '#2C4870' },
      { name: 'Premium (> Rp 1.1M)', value: tiers.Premium, pct: ((tiers.Premium / total) * 100).toFixed(0), color: '#B86A4E' },
    ];
  }, []);

  // Data chart 4: Komposisi bahan
  const komposisiBahan = useMemo(() => {
    const counts = {};
    for (const p of KATALOG) {
      const b = simplifyBahan(p.bahan);
      counts[b] = (counts[b] || 0) + 1;
    }
    return Object.entries(counts)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, []);

  // Data chart 5: Rata-rata harga per kategori
  const hargaPerKategori = useMemo(() => {
    const groups = {};
    for (const p of KATALOG) {
      if (!groups[p.kategori]) groups[p.kategori] = [];
      groups[p.kategori].push(p.harga);
    }
    return Object.entries(groups)
      .map(([name, arr]) => ({
        name,
        label: `${name} (${arr.length} produk)`,
        value: arr.reduce((s, h) => s + h, 0) / arr.length,
        count: arr.length,
      }))
      .sort((a, b) => a.value - b.value);
  }, []);

  // Data chart 6: Komposisi pewarna
  const komposisiPewarna = useMemo(() => {
    const counts = {};
    for (const p of KATALOG) {
      counts[p.jenisPewarna] = (counts[p.jenisPewarna] || 0) + 1;
    }
    const total = KATALOG.length;
    return Object.entries(counts)
      .map(([name, value]) => ({
        name,
        value,
        pct: ((value / total) * 100).toFixed(1),
      }))
      .sort((a, b) => b.value - a.value);
  }, []);

  const axisTickStyle = { fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238' };
  const smallTickStyle = { fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#6B6B6B' };

  return (
    <>
      <Breadcrumb section="ANALYTICS" current="Analisis Produk (33 Produk)" />
      <PageHeader
        titleNormal="Analisis struktur"
        titleItalic="portofolio"
        subtitle="Sebaran harga berdasarkan teknik batik, motif unggulan, dan tier koleksi dari 33 produk aktif."
      />

      {/* ROW 1: Harga per Teknik + Motif Heritage */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <BorderedCard>
          <SectionTitle
            titleNormal="Rata-rata Harga per"
            titleItalic="Teknik"
            subtitle={`Teknik ${hargaPerTeknik[hargaPerTeknik.length - 1]?.name} memiliki premi harga tertinggi di portofolio.`}
          />
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={hargaPerTeknik} layout="vertical" margin={{ left: 100, right: 60, top: 10, bottom: 20 }}>
                <XAxis type="number" hide domain={[0, 'dataMax * 1.3']} />
                <YAxis dataKey="label" type="category" tick={axisTickStyle} width={140} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  formatter={(v) => [`Rp ${Math.round(v).toLocaleString('id-ID')}`, 'Rata-rata']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {hargaPerTeknik.map((e, i) => (
                    <Cell key={e.name} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(v) => formatRupiahShort(v)}
                    style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BorderedCard>

        <BorderedCard>
          <SectionTitle
            titleNormal="Frekuensi Motif"
            titleItalic="Heritage"
            subtitle={`${motifTop5.length} motif paling dominan di katalog.`}
          />
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={motifTop5} margin={{ left: 10, right: 10, top: 30, bottom: 40 }}>
                <XAxis dataKey="name" tick={axisTickStyle} axisLine={false} tickLine={false} />
                <YAxis hide domain={[0, 'dataMax * 1.25']} />
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  formatter={(v) => [`${v} produk`, 'Jumlah']}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {motifTop5.map((e, i) => (
                    <Cell key={e.name} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="top"
                    style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BorderedCard>
      </div>

      {/* ROW 2: Distribusi Tier + Komposisi Bahan */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
        <BorderedCard>
          <SectionTitle
            titleNormal="Distribusi"
            titleItalic="Harga"
            subtitle="Sebaran 33 produk pada tiga tier: Entry, Core, Premium."
          />
          <div style={{ width: '100%', height: 320 }}>
            <ResponsiveContainer>
              <BarChart data={distribusiTier} margin={{ left: 10, right: 10, top: 30, bottom: 40 }}>
                <XAxis dataKey="name" tick={{ ...axisTickStyle, fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis hide domain={[0, 'dataMax * 1.45']} />
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  formatter={(v) => [`${v} produk`, 'Jumlah']}
                />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {distribusiTier.map((e) => (
                    <Cell key={e.name} fill={e.color} />
                  ))}
                  <LabelList
                    position="top"
                    content={({ x, y, width, value, index }) => {
                      const tier = distribusiTier[index];
                      return (
                        <g>
                          <text
                            x={x + width / 2}
                            y={y - 20}
                            textAnchor="middle"
                            style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238', fontWeight: 500 }}
                          >
                            {value} produk
                          </text>
                          <text
                            x={x + width / 2}
                            y={y - 8}
                            textAnchor="middle"
                            style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 10, fill: '#6B6B6B' }}
                          >
                            ({tier.pct}%)
                          </text>
                        </g>
                      );
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BorderedCard>

        <BorderedCard>
          <SectionTitle
            titleNormal="Komposisi"
            titleItalic="Bahan"
            subtitle="Dominasi Katun sebagai bahan utama koleksi."
          />
          <div style={{ width: '100%', height: 320, position: 'relative' }}>
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={komposisiBahan}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={75}
                  outerRadius={115}
                  paddingAngle={1}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  labelLine={{ stroke: '#CFCFD8' }}
                  style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11 }}
                >
                  {komposisiBahan.map((e, i) => (
                    <Cell key={e.name} fill={CHART_PALETTE[i % CHART_PALETTE.length]} stroke="#FFFFFF" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  formatter={(v, n) => [`${v} produk`, n]}
                />
              </PieChart>
            </ResponsiveContainer>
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
              <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '28px', color: '#1A2238', fontWeight: 700 }}>
                {KATALOG.length}
              </div>
              <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '10px', color: '#6B6B6B', letterSpacing: '0.15em' }}>
                PRODUK
              </div>
            </div>
          </div>
        </BorderedCard>
      </div>

      {/* ROW 3: Harga per Kategori + Pewarna */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '20px' }}>
        <BorderedCard>
          <SectionTitle
            titleNormal="Rata-rata Harga per"
            titleItalic="Kategori"
            subtitle="Benchmark harga antar lini koleksi untuk kalibrasi positioning."
          />
          <div style={{ width: '100%', height: 340 }}>
            <ResponsiveContainer>
              <BarChart data={hargaPerKategori} layout="vertical" margin={{ left: 100, right: 60, top: 10, bottom: 20 }}>
                <XAxis type="number" hide domain={[0, 'dataMax * 1.35']} />
                <YAxis dataKey="label" type="category" tick={axisTickStyle} width={160} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  formatter={(v) => [`Rp ${Math.round(v).toLocaleString('id-ID')}`, 'Rata-rata']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {hargaPerKategori.map((e, i) => (
                    <Cell key={e.name} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    formatter={(v) => formatRupiahShort(v)}
                    style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238' }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BorderedCard>

        <BorderedCard>
          <SectionTitle
            titleNormal="Komposisi"
            titleItalic="Pewarnaan"
            subtitle="Perbandingan pewarna alami dan sintetis."
          />
          <div style={{ width: '100%', height: 340 }}>
            <ResponsiveContainer>
              <BarChart data={komposisiPewarna} layout="vertical" margin={{ left: 80, right: 110, top: 10, bottom: 20 }}>
                <XAxis type="number" hide domain={[0, 'dataMax * 1.45']} />
                <YAxis dataKey="name" type="category" tick={axisTickStyle} width={100} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={TOOLTIP_CONTENT_STYLE}
                  labelStyle={TOOLTIP_LABEL_STYLE}
                  itemStyle={TOOLTIP_ITEM_STYLE}
                  formatter={(v) => [`${v} produk`, 'Jumlah']}
                />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {komposisiPewarna.map((e, i) => (
                    <Cell key={e.name} fill={i === 0 ? '#B86A4E' : '#5E7A3F'} />
                  ))}
                  <LabelList
                    dataKey="value"
                    position="right"
                    content={({ x, y, width, height, value, index }) => {
                      const d = komposisiPewarna[index];
                      return (
                        <text
                          x={x + width + 8}
                          y={y + height / 2 + 4}
                          style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238' }}
                        >
                          {value} produk ({d.pct}%)
                        </text>
                      );
                    }}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </BorderedCard>
      </div>

      {/* FOOTER INSIGHT */}
      <div
        style={{
          padding: '20px 24px',
          background: '#1A2238',
          borderRadius: '10px',
          color: '#FAF8F3',
        }}
      >
        <div
          style={{
            fontFamily: 'Instrument Serif, serif',
            fontSize: '22px',
            color: '#C9A96B',
            marginBottom: '12px',
          }}
        >
          Insight utama dari analisis
        </div>
        <ul
          style={{
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '14px',
            color: '#D4D4DC',
            lineHeight: 1.7,
            paddingLeft: '20px',
            margin: 0,
          }}
        >
          <li>
            <strong style={{ color: '#FAF8F3' }}>Dominasi Batik Kombinasi</strong>{' '}
            menunjukkan positioning mid-premium yang efisien antara biaya produksi
            dan nilai jual.
          </li>
          <li>
            <strong style={{ color: '#FAF8F3' }}>Mayoritas produk ada di tier Entry</strong>{' '}
            (di bawah Rp 800K) yang strategis untuk akuisisi pelanggan baru.
          </li>
          <li>
            <strong style={{ color: '#FAF8F3' }}>Katun sebagai bahan utama</strong>{' '}
            menjaga positioning yang breathable untuk iklim tropis dan sesuai
            target Gen Z Millennial.
          </li>
        </ul>
      </div>
    </>
  );
}
