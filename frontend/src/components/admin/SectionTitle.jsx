// src/components/admin/SectionTitle.jsx
//
// Sub-section heading di dalam card: judul lebih kecil dari page header,
// dengan accent italic di kata kedua.
// Direplikasi dari render_section_title() di dashboard/utils/components.py

export default function SectionTitle({ titleNormal, titleItalic = '', subtitle }) {
  return (
    <div className="mb-4">
      <div
        style={{
          fontFamily: 'Instrument Serif, serif',
          fontSize: '26px',
          color: '#1A2238',
          lineHeight: 1.2,
          margin: 0,
        }}
      >
        {titleNormal}{' '}
        {titleItalic && (
          <span className="italic" style={{ color: '#2C4870' }}>
            {titleItalic}
          </span>
        )}
      </div>
      {subtitle && (
        <div
          style={{
            fontFamily: 'DM Sans, sans-serif',
            fontSize: '13px',
            color: '#6B6B6B',
            marginTop: '6px',
            lineHeight: 1.5,
          }}
          // Pakai dangerouslySetInnerHTML untuk subtitle yang kadang pakai <strong>
          dangerouslySetInnerHTML={{ __html: subtitle }}
        />
      )}
    </div>
  );
}
