// src/components/admin/BorderedCard.jsx
//
// Wrapper card standar untuk mengelompokkan konten di dashboard.
// Direplikasi dari st.container(border=True) di dashboard Streamlit.

export default function BorderedCard({ children, style, className = '' }) {
  return (
    <div
      className={className}
      style={{
        background: '#FFFFFF',
        border: '1px solid #EDE8DD',
        borderRadius: '10px',
        padding: '24px',
        ...style,
      }}
    >
      {children}
    </div>
  );
}
