// src/components/admin/Breadcrumb.jsx
//
// Breadcrumb kecil di atas setiap page header.
// Format: "SECTION / Current Page"
// Direplikasi dari render_breadcrumb() di dashboard/utils/theme.py

export default function Breadcrumb({ section, current }) {
  return (
    <div
      style={{
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '11px',
        color: '#B86A4E',
        letterSpacing: '0.15em',
        textTransform: 'uppercase',
        marginBottom: '8px',
      }}
    >
      {section}
      <span style={{ color: '#CFCFD8', margin: '0 8px' }}>/</span>
      <span
        style={{
          color: '#1A2238',
          textTransform: 'none',
          letterSpacing: 0,
          fontSize: '13px',
        }}
      >
        {current}
      </span>
    </div>
  );
}
