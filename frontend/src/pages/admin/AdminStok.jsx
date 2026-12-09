// src/pages/admin/AdminStok.jsx
//
// Dashboard pesanan real-time dari backend FastAPI.
// Polling GET /orders tiap 8 detik + action PATCH (ubah status) dan DELETE.
// Direplikasi dari dashboard/pages/3_Stok_dan_Penjualan.py.

import { useCallback, useEffect, useMemo, useState } from 'react';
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
import KpiCard from '../../components/admin/KpiCard';
import BorderedCard from '../../components/admin/BorderedCard';
import { deleteOrder, fetchOrders, updateOrderStatus } from '../../services/adminApi';
import { formatRupiah, formatRupiahShort, truncate } from '../../utils/adminHelpers';
import {
  CHART_PALETTE,
  TOOLTIP_CONTENT_STYLE,
  TOOLTIP_ITEM_STYLE,
  TOOLTIP_LABEL_STYLE,
} from '../../utils/adminChart';

const STATUS_OPTIONS = [
  'Menunggu Verifikasi',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
];

const STATUS_COLORS = {
  'Menunggu Verifikasi': { bg: '#FDF2E6', fg: '#B86A4E' },
  Diproses: { bg: '#E8EDF5', fg: '#2C4870' },
  Dikirim: { bg: '#F0F5E8', fg: '#5E7A3F' },
  Selesai: { bg: '#E6F4E8', fg: '#2F6A3F' },
  Dibatalkan: { bg: '#FBE8EC', fg: '#A74E5F' },
};

export default function AdminStok() {
  const [orders, setOrders] = useState([]);
  const [metrics, setMetrics] = useState({
    total_revenue: 0,
    total_orders: 0,
    total_items: 0,
    pending_orders: 0,
  });
  const [loadError, setLoadError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderNo, setSelectedOrderNo] = useState('');
  const [nextStatus, setNextStatus] = useState(STATUS_OPTIONS[0]);
  const [savingAction, setSavingAction] = useState(false);

  // Fetch orders dan set state
  const loadOrders = useCallback(async () => {
    const res = await fetchOrders();
    if (res.ok) {
      setOrders(res.data.orders || []);
      setMetrics(res.data.metrics || {});
      setLoadError(null);
    } else {
      setLoadError(res.error);
    }
  }, []);

  // Initial load + polling tiap 8 detik (sama persis Streamlit fragment)
  useEffect(() => {
    loadOrders();
    const interval = setInterval(loadOrders, 8000);
    return () => clearInterval(interval);
  }, [loadOrders]);

  // Default-kan selectedOrderNo ke order pertama
  useEffect(() => {
    if (orders.length > 0 && !orders.find((o) => o.order_number === selectedOrderNo)) {
      setSelectedOrderNo(orders[0].order_number);
      setNextStatus(orders[0].status || STATUS_OPTIONS[0]);
    }
  }, [orders, selectedOrderNo]);

  // Filtered orders untuk tabel
  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'Semua' && o.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const cust = o.customer || {};
        const fullName = `${cust.firstName || ''} ${cust.lastName || ''}`.trim();
        const itemsText = (o.items || []).map((it) => it.name || '').join(' ');
        const haystack = `${o.order_number || ''} ${fullName} ${cust.city || ''} ${o.payment_method || ''} ${itemsText}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchQuery]);

  // Current selected order
  const currentOrder = useMemo(
    () => orders.find((o) => o.order_number === selectedOrderNo) || null,
    [orders, selectedOrderNo]
  );

  // Update nextStatus saat selectedOrder berubah
  useEffect(() => {
    if (currentOrder && STATUS_OPTIONS.includes(currentOrder.status)) {
      setNextStatus(currentOrder.status);
    }
  }, [currentOrder]);

  const activeOrders = useMemo(
    () => orders.filter((o) => o.status !== 'Dibatalkan'),
    [orders]
  );

  // Chart: produk terlaris dari active orders
  const produkTerlaris = useMemo(() => {
    const counter = {};
    for (const o of activeOrders) {
      for (const it of o.items || []) {
        const key = it.name || 'Produk';
        counter[key] = (counter[key] || 0) + Number(it.quantity || 1);
      }
    }
    return Object.entries(counter)
      .map(([name, value]) => ({ name: truncate(name, 28), value }))
      .sort((a, b) => a.value - b.value)
      .slice(-8);
  }, [activeOrders]);

  // Chart: metode pembayaran
  const metodePembayaran = useMemo(() => {
    const counter = {};
    for (const o of activeOrders) {
      const pm = o.payment_method || '-';
      counter[pm] = (counter[pm] || 0) + 1;
    }
    return Object.entries(counter).map(([name, value]) => ({ name, value }));
  }, [activeOrders]);

  const handleSaveStatus = async () => {
    if (!selectedOrderNo) return;
    setSavingAction(true);
    const res = await updateOrderStatus(selectedOrderNo, nextStatus);
    setSavingAction(false);
    if (res.ok) {
      await loadOrders();
    } else {
      alert('Gagal update status. Backend tidak merespons.');
    }
  };

  const handleDelete = async () => {
    if (!selectedOrderNo) return;
    if (!confirm(`Yakin hapus pesanan ${selectedOrderNo}?`)) return;
    setSavingAction(true);
    const res = await deleteOrder(selectedOrderNo);
    setSavingAction(false);
    if (res.ok) {
      setSelectedOrderNo('');
      await loadOrders();
    } else {
      alert('Gagal hapus pesanan. Backend tidak merespons.');
    }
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
      <Breadcrumb section="OPERASIONAL" current="Stok & Penjualan" />
      <PageHeader
        titleNormal="Penjualan &"
        titleItalic="pesanan masuk"
        subtitle="Ringkasan transaksi pelanggan dan status pengiriman Batik Tjah Ayoe."
      />

      {loadError && (
        <div
          style={{
            background: '#FBE8EC',
            color: '#A74E5F',
            border: '1px solid #E5B8C2',
            borderRadius: '6px',
            padding: '12px 16px',
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            marginBottom: '16px',
          }}
        >
          Gagal tarik data pesanan. Pastikan backend FastAPI jalan di {' '}
          <code>{(import.meta.env && import.meta.env.VITE_API_BASE_URL) || 'http://localhost:8000'}</code>.
        </div>
      )}

      {/* 4 KPI CARDS */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: '16px',
          marginBottom: '20px',
        }}
      >
        <KpiCard
          label="Total Pendapatan"
          value={formatRupiahShort(metrics.total_revenue || 0)}
          subtitle="Dari pesanan aktif"
          accent="success"
        />
        <KpiCard
          label="Total Pesanan"
          value={`${metrics.total_orders || 0} pesanan`}
          subtitle="Transaksi masuk"
          accent="muted"
        />
        <KpiCard
          label="Produk Terjual"
          value={`${metrics.total_items || 0} pcs`}
          subtitle="Total unit dipesan"
          accent="muted"
        />
        <KpiCard
          label="Perlu Diproses"
          value={`${metrics.pending_orders || 0} pesanan`}
          subtitle="Menunggu verifikasi & kirim"
          accent="warning"
        />
      </div>

      {/* DAFTAR PESANAN */}
      <BorderedCard style={{ marginBottom: '16px' }}>
        <SectionTitle
          titleNormal="Daftar Pesanan"
          titleItalic="Pelanggan"
          subtitle="Kelola status verifikasi dan pengiriman setiap transaksi."
        />

        {orders.length === 0 ? (
          <div
            style={{
              padding: '28px 20px',
              textAlign: 'center',
              border: '1px dashed #DED7C8',
              borderRadius: '8px',
              background: '#FAF8F3',
              margin: '8px 0',
            }}
          >
            <div style={{ fontFamily: 'Instrument Serif, serif', fontSize: '20px', color: '#1A2238' }}>
              Belum ada pesanan tercatat
            </div>
            <div style={{ fontFamily: 'DM Sans, sans-serif', fontSize: '13px', color: '#6B6B6B', marginTop: '4px' }}>
              Transaksi baru dari halaman checkout akan otomatis tampil di tabel ini.
            </div>
          </div>
        ) : (
          <>
            {/* Filter */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 2fr',
                gap: '12px',
                marginBottom: '16px',
              }}
            >
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={inputStyle}
              >
                <option value="Semua">Semua Status</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari no pesanan, pembeli, kota, atau produk..."
                style={inputStyle}
              />
            </div>

            {/* Tabel */}
            {filteredOrders.length === 0 ? (
              <div
                style={{
                  padding: '16px',
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '13px',
                  color: '#6B6B6B',
                  textAlign: 'center',
                }}
              >
                Tidak ada pesanan yang sesuai dengan kriteria pencarian.
              </div>
            ) : (
              <div style={{ overflowX: 'auto', border: '1px solid #EDE8DD', borderRadius: '8px' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontFamily: 'DM Sans, sans-serif',
                    fontSize: '12px',
                  }}
                >
                  <thead style={{ background: '#F2EDE3' }}>
                    <tr>
                      {['No. Pesanan', 'Waktu', 'Pembeli', 'Produk', 'Qty', 'Bayar', 'Total', 'Status'].map((h) => (
                        <th
                          key={h}
                          style={{
                            padding: '12px 14px',
                            textAlign: 'left',
                            fontSize: '11px',
                            color: '#6B6B6B',
                            textTransform: 'uppercase',
                            letterSpacing: '0.1em',
                            fontWeight: 500,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o) => {
                      const cust = o.customer || {};
                      const fullName = `${cust.firstName || ''} ${cust.lastName || ''}`.trim() || '-';
                      const itemsSummary = (o.items || [])
                        .map((it) => `${it.name} (${it.color}, ${it.size}) ×${it.quantity}`)
                        .join(', ');
                      const shipName = o.shipping_option?.name || '-';
                      const statusColor = STATUS_COLORS[o.status] || STATUS_COLORS['Menunggu Verifikasi'];
                      return (
                        <tr key={o.order_number} style={{ borderTop: '1px solid #EDE8DD' }}>
                          <td style={{ padding: '10px 14px', color: '#1A2238', fontWeight: 500 }}>
                            {o.order_number}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#6B6B6B', whiteSpace: 'nowrap' }}>
                            {o.created_at_label || o.created_at || '-'}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#1A2238' }}>
                            <div>{fullName}</div>
                            <div style={{ fontSize: '11px', color: '#8B8B8B' }}>
                              {cust.city || '-'} &middot; {cust.phone || '-'}
                            </div>
                          </td>
                          <td style={{ padding: '10px 14px', color: '#6B6B6B', maxWidth: '280px' }}>
                            {truncate(itemsSummary, 80)}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#1A2238', textAlign: 'center' }}>
                            {o.total_qty || 0}
                          </td>
                          <td style={{ padding: '10px 14px', color: '#6B6B6B' }}>
                            <div>{o.payment_method || '-'}</div>
                            <div style={{ fontSize: '11px', color: '#8B8B8B' }}>{shipName}</div>
                          </td>
                          <td style={{ padding: '10px 14px', color: '#1A2238', whiteSpace: 'nowrap' }}>
                            {formatRupiah(o.grand_total || 0)}
                          </td>
                          <td style={{ padding: '10px 14px' }}>
                            <span
                              style={{
                                display: 'inline-block',
                                padding: '4px 10px',
                                borderRadius: '999px',
                                fontSize: '11px',
                                fontWeight: 500,
                                whiteSpace: 'nowrap',
                                background: statusColor.bg,
                                color: statusColor.fg,
                                border: `1px solid ${statusColor.fg}44`,
                              }}
                            >
                              {o.status || 'Menunggu Verifikasi'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Admin control */}
            {orders.length > 0 && (
              <div style={{ marginTop: '16px', display: 'grid', gridTemplateColumns: '2fr 2fr 1fr 1fr', gap: '12px' }}>
                <div>
                  <label style={{ fontSize: '11px', color: '#6B6B6B', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Pilih No. Pesanan
                  </label>
                  <select
                    value={selectedOrderNo}
                    onChange={(e) => setSelectedOrderNo(e.target.value)}
                    style={{ ...inputStyle, marginTop: '6px' }}
                  >
                    {orders.map((o) => (
                      <option key={o.order_number} value={o.order_number}>
                        {o.order_number}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: '11px', color: '#6B6B6B', textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                    Ubah Status Menjadi
                  </label>
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value)}
                    style={{ ...inputStyle, marginTop: '6px' }}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <button
                  type="button"
                  onClick={handleSaveStatus}
                  disabled={savingAction || !selectedOrderNo}
                  style={{
                    alignSelf: 'end',
                    background: '#1A2238',
                    color: '#FFFFFF',
                    border: 'none',
                    borderRadius: '6px',
                    fontFamily: 'DM Sans, sans-serif',
                    fontWeight: 500,
                    fontSize: '13px',
                    padding: '10px 16px',
                    cursor: savingAction ? 'not-allowed' : 'pointer',
                    opacity: savingAction ? 0.6 : 1,
                  }}
                >
                  {savingAction ? 'Menyimpan...' : 'Simpan Status'}
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={savingAction || !selectedOrderNo}
                  style={{
                    alignSelf: 'end',
                    background: '#FFFFFF',
                    color: '#A74E5F',
                    border: '1px solid #A74E5F',
                    borderRadius: '6px',
                    fontFamily: 'DM Sans, sans-serif',
                    fontWeight: 500,
                    fontSize: '13px',
                    padding: '10px 16px',
                    cursor: savingAction ? 'not-allowed' : 'pointer',
                    opacity: savingAction ? 0.6 : 1,
                  }}
                >
                  Hapus Pesanan
                </button>
              </div>
            )}
          </>
        )}
      </BorderedCard>

      {/* GRAFIK RINGKASAN - muncul saat ada pesanan aktif */}
      {activeOrders.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '16px', marginTop: '20px' }}>
          <BorderedCard>
            <SectionTitle
              titleNormal="Produk"
              titleItalic="Terlaris"
              subtitle="Akumulasi kuantitas produk dari pesanan aktif."
            />
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <BarChart data={produkTerlaris} layout="vertical" margin={{ left: 100, right: 40, top: 10, bottom: 20 }}>
                  <XAxis type="number" hide domain={[0, 'dataMax * 1.25']} />
                  <YAxis dataKey="name" type="category" tick={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238' }} width={180} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={TOOLTIP_CONTENT_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    formatter={(v) => [`${v} pcs`, 'Terjual']}
                  />
                  <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                    {produkTerlaris.map((e, i) => (
                      <Cell key={e.name} fill={CHART_PALETTE[i % CHART_PALETTE.length]} />
                    ))}
                    <LabelList
                      dataKey="value"
                      position="right"
                      formatter={(v) => `${v} pcs`}
                      style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11, fill: '#1A2238' }}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </BorderedCard>

          <BorderedCard>
            <SectionTitle
              titleNormal="Metode"
              titleItalic="Pembayaran"
              subtitle="Distribusi pilihan pembayaran pelanggan."
            />
            <div style={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={metodePembayaran}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={75}
                    outerRadius={115}
                    paddingAngle={2}
                    label={({ name, value }) => `${name} (${value})`}
                    labelLine={{ stroke: '#CFCFD8' }}
                    style={{ fontFamily: 'DM Sans, sans-serif', fontSize: 11 }}
                  >
                    {metodePembayaran.map((e, i) => (
                      <Cell key={e.name} fill={CHART_PALETTE[i % CHART_PALETTE.length]} stroke="#FFFFFF" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={TOOLTIP_CONTENT_STYLE}
                    labelStyle={TOOLTIP_LABEL_STYLE}
                    itemStyle={TOOLTIP_ITEM_STYLE}
                    formatter={(v, n) => [`${v} pesanan`, n]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </BorderedCard>
        </div>
      )}
    </>
  );
}
