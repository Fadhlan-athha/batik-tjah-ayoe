"""
Modul tema custom untuk Dashboard Admin Batik Tjah Ayoe.
Inject CSS kustom untuk mencapai look editorial sesuai design reference.
"""
from pathlib import Path
import streamlit as st

# Base directory dashboard (parent dari utils/) untuk resolve absolute path ke pages
# Pakai absolute path agar st.page_link bisa find file apapun halaman aktif
DASHBOARD_DIR = Path(__file__).parent.parent

# Palet warna brand BTA
BTA_COLORS = {
    'indigo_ink': '#1A2238',
    'sogan_clay': '#B86A4E',
    'biru_pesisir': '#2C4870',
    'nyonya_rose': '#A74E5F',
    'hijau_daun': '#5E7A3F',
    'emas': '#C9A96B',
    'paper_white': '#FAF8F3',
    'cream': '#F2EDE3',
    'ink_muted': '#6B6B6B',
}

# Palet khusus chart (brand-cohesive)
BTA_CHART_PALETTE = [
    '#1A2238', '#B86A4E', '#2C4870',
    '#5E7A3F', '#A74E5F', '#C9A96B',
]


def apply_bta_theme():
    """Inject CSS kustom untuk mendapat look editorial BTA."""
    # CSS flat string tanpa indentasi berlebih agar tidak di-parse sebagai code block
    css = """
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:wght@300;400;500;600;700&display=swap" rel="stylesheet">
<style>
html, body, [class*="css"], .stApp { font-family: 'DM Sans', -apple-system, sans-serif !important; background: #FAF8F3 !important; color: #1A2238 !important; }
h1, h2, h3 { font-family: 'Instrument Serif', Georgia, serif !important; color: #1A2238 !important; font-weight: 400 !important; letter-spacing: -0.01em !important; line-height: 1.15 !important; }
.stApp h1 { font-size: 44px !important; margin-top: 0 !important; margin-bottom: 8px !important; }
.stApp h2 { font-size: 28px !important; margin-top: 24px !important; margin-bottom: 12px !important; }
.stApp h3 { font-size: 20px !important; margin-top: 16px !important; margin-bottom: 8px !important; }
[data-testid="stSidebar"] { background: #1A2238 !important; padding: 0 !important; border-right: 1px solid rgba(255,255,255,0.05) !important; }
[data-testid="stSidebar"] * { color: #FAF8F3 !important; }
[data-testid="stSidebar"] a { color: #CFCFD8 !important; text-decoration: none !important; font-size: 14px !important; padding: 10px 16px !important; display: block !important; border-radius: 6px !important; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important; position: relative !important; }
[data-testid="stSidebar"] a:hover { background: rgba(184,106,78,0.18) !important; color: #FFFFFF !important; transform: translateX(4px) !important; }
[data-testid="stSidebarNav"] { display: none !important; }
html { scroll-behavior: smooth !important; }
.main .block-container { padding-top: 32px !important; padding-bottom: 60px !important; padding-left: 40px !important; padding-right: 40px !important; max-width: 1400px !important; }
.stButton > button, .stFormSubmitButton > button { background: #1A2238 !important; color: #FFFFFF !important; border: none !important; border-radius: 6px !important; font-family: 'DM Sans', sans-serif !important; font-weight: 500 !important; font-size: 14px !important; padding: 10px 20px !important; transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important; position: relative !important; overflow: hidden !important; }
.stButton > button:hover, .stFormSubmitButton > button:hover { background: #2A3450 !important; transform: translateY(-2px) scale(1.01) !important; box-shadow: 0 8px 20px rgba(26,34,56,0.2) !important; }
.stButton > button:active, .stFormSubmitButton > button:active { transform: translateY(0) scale(0.99) !important; }
.stTextInput > div > div > input, .stSelectbox > div > div > div { border: 1px solid #DDD6C7 !important; border-radius: 6px !important; font-family: 'DM Sans', sans-serif !important; background: #FFFFFF !important; transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important; }
.stTextInput > div > div > input:focus { border-color: #B86A4E !important; box-shadow: 0 0 0 3px rgba(184, 106, 78, 0.12) !important; transform: translateY(-1px) !important; }
.stSelectbox > div > div > div:hover { border-color: #B86A4E !important; }
.stDataFrame { border: 1px solid #EDE8DD; border-radius: 8px; overflow: hidden; transition: all 0.3s ease; }
.stDataFrame:hover { box-shadow: 0 4px 16px rgba(26,34,56,0.06); }
.streamlit-expanderHeader { background: #FFFFFF !important; border: 1px solid #EDE8DD !important; border-radius: 8px !important; font-family: 'DM Sans', sans-serif !important; padding: 14px 20px !important; transition: all 0.25s cubic-bezier(0.16, 1, 0.3, 1) !important; }
.streamlit-expanderHeader:hover { border-color: #B86A4E !important; background: #FDFBF6 !important; transform: translateX(4px); }
footer { visibility: hidden !important; }
#MainMenu { visibility: hidden !important; }
header { background: transparent !important; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeInUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
@keyframes fadeInScale { from { opacity: 0; transform: scale(0.96); } to { opacity: 1; transform: scale(1); } }
@keyframes slideInLeft { from { opacity: 0; transform: translateX(-16px); } to { opacity: 1; transform: translateX(0); } }
@keyframes slideInRight { from { opacity: 0; transform: translateX(16px); } to { opacity: 1; transform: translateX(0); } }
@keyframes shimmer { 0% { background-position: -1000px 0; } 100% { background-position: 1000px 0; } }
@keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.6; } }
.main .block-container { animation: fadeInUp 0.6s cubic-bezier(0.16, 1, 0.3, 1); }
.main .block-container > div { animation: fadeInUp 0.5s cubic-bezier(0.16, 1, 0.3, 1); animation-fill-mode: both; }
.main .block-container > div:nth-child(1) { animation-delay: 0.05s; }
.main .block-container > div:nth-child(2) { animation-delay: 0.10s; }
.main .block-container > div:nth-child(3) { animation-delay: 0.15s; }
.main .block-container > div:nth-child(4) { animation-delay: 0.20s; }
.main .block-container > div:nth-child(5) { animation-delay: 0.25s; }
.main .block-container > div:nth-child(6) { animation-delay: 0.30s; }
.main .block-container > div:nth-child(7) { animation-delay: 0.35s; }
.main .block-container > div:nth-child(8) { animation-delay: 0.40s; }
[data-testid="stSidebar"] a { animation: slideInLeft 0.4s cubic-bezier(0.16, 1, 0.3, 1); animation-fill-mode: both; }
[data-testid="stSidebar"] a:nth-of-type(1) { animation-delay: 0.1s; }
[data-testid="stSidebar"] a:nth-of-type(2) { animation-delay: 0.15s; }
[data-testid="stSidebar"] a:nth-of-type(3) { animation-delay: 0.2s; }
[data-testid="stSidebar"] a:nth-of-type(4) { animation-delay: 0.25s; }
[data-testid="stSidebar"] a:nth-of-type(5) { animation-delay: 0.3s; }
[data-testid="stSidebar"] a:nth-of-type(6) { animation-delay: 0.35s; }
[data-testid="stVerticalBlockBorderWrapper"] { transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1); animation: fadeInScale 0.5s cubic-bezier(0.16, 1, 0.3, 1); animation-fill-mode: both; }
[data-testid="stVerticalBlockBorderWrapper"]:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(26,34,56,0.08); }
.bta-kpi-card { transition: all 0.35s cubic-bezier(0.16, 1, 0.3, 1); }
.bta-kpi-card:hover { transform: translateY(-4px) scale(1.01); box-shadow: 0 12px 28px rgba(26,34,56,0.1); }
[data-testid="stImage"] img { transition: transform 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
[data-testid="stImage"] img:hover { transform: scale(1.02); }
.main img { transition: transform 0.5s cubic-bezier(0.16, 1, 0.3, 1); }
.stSlider { transition: all 0.25s ease; }
[data-baseweb="slider"] [role="slider"] { transition: all 0.2s ease; }
[data-baseweb="slider"] [role="slider"]:hover { transform: scale(1.15); box-shadow: 0 0 0 6px rgba(184, 106, 78, 0.15); }
[data-testid="stSpinner"] { animation: fadeInScale 0.3s ease-out; }
[data-testid="stMetricValue"] { transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.js-plotly-plot { animation: fadeInScale 0.6s cubic-bezier(0.16, 1, 0.3, 1); animation-fill-mode: both; animation-delay: 0.2s; }
.main .block-container > div:first-child { animation: slideInLeft 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
.stFormSubmitButton > button::before { content: ''; position: absolute; top: 50%; left: 50%; width: 0; height: 0; border-radius: 50%; background: rgba(255,255,255,0.3); transform: translate(-50%, -50%); transition: width 0.6s, height 0.6s; }
.stFormSubmitButton > button:active::before { width: 300px; height: 300px; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: #F2EDE3; }
::-webkit-scrollbar-thumb { background: #CFCFD8; border-radius: 5px; transition: background 0.2s ease; }
::-webkit-scrollbar-thumb:hover { background: #B86A4E; }
::selection { background: rgba(184, 106, 78, 0.25); color: #1A2238; }
hr { animation: fadeIn 0.6s ease-out; }
[data-testid="stAlert"] { animation: fadeInScale 0.4s cubic-bezier(0.16, 1, 0.3, 1); }
button[kind="secondary"] { transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1) !important; }
button[kind="secondary"]:hover { background: #B86A4E !important; color: #FFFFFF !important; border-color: #B86A4E !important; }
</style>
"""
    st.markdown(css, unsafe_allow_html=True)


def render_sidebar(current_page: str = "home"):
    """
    Render custom sidebar navigation dengan branding BTA.
    Tanpa emoji - label text only agar clean.
    """
    # Pakai absolute path via DASHBOARD_DIR agar Streamlit selalu bisa resolve
    # file target, tidak peduli halaman aktif saat ini.
    # Page "stok" di-rename jadi "perputaran" untuk membedakan dari halaman
    # "Stok & Penjualan" di React Admin yang konteksnya operational (dummy
    # checkout), sedangkan halaman Streamlit ini adalah analitik simulasi
    # dari kolom dummy di CSV.
    nav_items = [
        ("home",        "Home / Overview",     str(DASHBOARD_DIR / "Home.py")),
        ("katalog",     "Katalog Produk",      str(DASHBOARD_DIR / "pages" / "1_Katalog_Produk.py")),
        ("analisis",    "Analisis Produk",     str(DASHBOARD_DIR / "pages" / "2_Analisis_Produk.py")),
        ("perputaran",  "Analitik Perputaran", str(DASHBOARD_DIR / "pages" / "3_Stok_dan_Penjualan.py")),
        ("prediksi",    "Prediksi Harga",      str(DASHBOARD_DIR / "pages" / "4_Prediksi_Harga.py")),
        ("rekomendasi", "Rekomendasi Mirip",   str(DASHBOARD_DIR / "pages" / "5_Rekomendasi_Mirip.py")),
        ("faq",         "FAQ Explorer",        str(DASHBOARD_DIR / "pages" / "6_FAQ_Explorer.py")),
    ]

    with st.sidebar:
        # Logo brand di top sidebar (flat single-line HTML)
        # "ANALYTICS STUDIO" untuk membedakan dari React Admin Dashboard yang
        # bersifat operational (OLTP). Streamlit ini adalah OLAP: analitik
        # historis simulasi untuk eksplorasi pola dan referensi tim DS.
        header_html = (
            '<div style="padding:24px 16px 20px 16px;border-bottom:1px solid rgba(255,255,255,0.08);">'
            '<div style="font-family:\'Instrument Serif\',serif;font-size:22px;color:#FAF8F3;line-height:1;">Tjah Ayoe</div>'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:10px;color:#B86A4E;letter-spacing:0.3em;text-transform:uppercase;margin-top:6px;">ANALYTICS STUDIO</div>'
            '</div>'
        )
        st.markdown(header_html, unsafe_allow_html=True)

        # Spacing atas nav
        st.markdown('<div style="height:12px;"></div>', unsafe_allow_html=True)

        # Render tiap nav item
        for page_id, label, file_target in nav_items:
            if page_id == current_page:
                # Item aktif dengan background accent dan border kiri
                active_html = (
                    '<div style="padding:10px 16px;margin:0 8px 4px 8px;'
                    'background:linear-gradient(90deg,rgba(184,106,78,0.25) 0%,transparent 100%);'
                    'color:#FFFFFF;border-left:3px solid #B86A4E;border-radius:4px;'
                    'font-size:14px;font-weight:500;font-family:\'DM Sans\',sans-serif;">'
                    f'{label}</div>'
                )
                st.markdown(active_html, unsafe_allow_html=True)
            else:
                # Link ke halaman lain
                st.page_link(file_target, label=label, use_container_width=True)

        # Spacing bawah
        st.markdown('<div style="height:40px;"></div>', unsafe_allow_html=True)

        # Footer credit tim (flat HTML)
        footer_html = (
            '<div style="padding:16px;border-top:1px solid rgba(255,255,255,0.08);'
            'margin-top:20px;">'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
            'color:#8B8B9A;line-height:1.5;">'
            'Data Science Specialist<br>Tim A26-CS280</div>'
            '</div>'
        )
        st.markdown(footer_html, unsafe_allow_html=True)


def render_breadcrumb(section: str, current: str):
    """Render breadcrumb di atas setiap halaman (flat HTML)."""
    html = (
        '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
        'color:#B86A4E;letter-spacing:0.15em;text-transform:uppercase;'
        'margin-bottom:8px;">'
        f'{section}'
        '<span style="color:#CFCFD8;margin:0 8px;">/</span>'
        '<span style="color:#1A2238;text-transform:none;letter-spacing:0;'
        f'font-size:13px;">{current}</span>'
        '</div>'
    )
    st.markdown(html, unsafe_allow_html=True)
