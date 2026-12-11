// src/utils/adminChart.js
//
// Default styling untuk chart Recharts di halaman admin.
// Konsisten dengan plotly layout defaults di dashboard Streamlit.

// Palet warna chart (brand-cohesive BTA)
export const CHART_PALETTE = [
  '#1A2238', // indigo-ink
  '#B86A4E', // sogan-clay
  '#2C4870', // biru-pesisir
  '#5E7A3F', // hijau-daun
  '#A74E5F', // nyonya-rose
  '#C9A96B', // emas
];

// Default styling untuk axis Recharts
export const AXIS_STYLE = {
  fontFamily: 'DM Sans, sans-serif',
  fontSize: 11,
  fill: '#6B6B6B',
};

// Default styling untuk tooltip Recharts
export const TOOLTIP_CONTENT_STYLE = {
  background: '#1A2238',
  border: '1px solid #1A2238',
  borderRadius: '6px',
  fontFamily: 'DM Sans, sans-serif',
  fontSize: '12px',
  color: '#FFFFFF',
};

export const TOOLTIP_LABEL_STYLE = {
  color: '#FFFFFF',
  fontWeight: 500,
};

export const TOOLTIP_ITEM_STYLE = {
  color: '#FFFFFF',
};

// Default grid styling
export const GRID_STYLE = {
  stroke: '#EDE8DD',
  strokeDasharray: '3 3',
};
