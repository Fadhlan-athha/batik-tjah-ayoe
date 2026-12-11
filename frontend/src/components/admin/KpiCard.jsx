// src/components/admin/KpiCard.jsx
//
// KPI card standar untuk halaman Home dan Stok.
// Direplikasi dari render_kpi_card() di dashboard/utils/components.py

const ACCENT_COLORS = {
  success: '#5E7A3F',
  warning: '#B86A4E',
  danger: '#A74E5F',
  muted: '#8B8B8B',
};

export default function KpiCard({ label, value, subtitle, accent = 'muted' }) {
  const subColor = ACCENT_COLORS[accent] || ACCENT_COLORS.muted;

  return (
    <div
      className="bg-white border rounded-[10px] h-full transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
      style={{
        border: '1px solid #EDE8DD',
        padding: '20px 24px',
      }}
    >
      {/* Label uppercase */}
      <div
        style={{
          fontFamily: 'DM Sans, sans-serif',
          fontSize: '11px',
          fontWeight: 500,
          color: '#6B6B6B',
          letterSpacing: '0.15em',
          textTransform: 'uppercase',
          marginBottom: '12px',
        }}
      >
        {label}
      </div>
      {/* Angka utama (serif besar) */}
      <div
        style={{
          fontFamily: 'Instrument Serif, serif',
          fontSize: '40px',
          fontWeight: 400,
          color: '#1A2238',
          lineHeight: 1,
          letterSpacing: '-0.02em',
        }}
      >
        {value}
      </div>
      {/* Subtitle opsional */}
      {subtitle && (
        <div
          style={{
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '12px',
            color: subColor,
            marginTop: '10px',
          }}
        >
          {subtitle}
        </div>
      )}
    </div>
  );
}
