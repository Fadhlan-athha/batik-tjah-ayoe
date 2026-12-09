// src/components/admin/PageHeader.jsx
//
// Editorial page header: judul besar normal + italic accent + subtitle.
// Direplikasi dari render_page_header() di dashboard/utils/components.py

export default function PageHeader({ titleNormal, titleItalic, subtitle }) {
  return (
    <div className="mb-8">
      <h1
        className="m-0 font-display text-indigo-ink"
        style={{
          fontSize: '48px',
          lineHeight: '1.1',
          letterSpacing: '-0.02em',
          fontWeight: 400,
        }}
      >
        {titleNormal}{' '}
        <span className="italic" style={{ color: '#2C4870' }}>
          {titleItalic}
        </span>
      </h1>
      {subtitle && (
        <p
          className="mt-3 font-body"
          style={{
            fontSize: '15px',
            color: '#6B6B6B',
            maxWidth: '720px',
            lineHeight: 1.55,
            margin: '12px 0 0 0',
          }}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
