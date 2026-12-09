// src/components/admin/DummyBanner.jsx
//
// Banner warning/notice untuk halaman yang pakai data dummy atau catatan khusus.
// Direplikasi dari render_banner_dummy() di dashboard/utils/components.py

export default function DummyBanner({ message, title = 'Catatan' }) {
  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #FDF2E6 0%, #FAF4EA 100%)',
        borderLeft: '4px solid #B86A4E',
        padding: '14px 20px',
        borderRadius: '6px',
        marginBottom: '24px',
        fontFamily: 'DM Sans, sans-serif',
        fontSize: '13px',
        color: '#6B4E32',
      }}
    >
      <strong style={{ color: '#1A2238' }}>{title}:</strong> {message}
    </div>
  );
}
