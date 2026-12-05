"""
Modul tema custom untuk Dashboard Admin Batik Tjah Ayoe.
Inject CSS kustom untuk mencapai look editorial sesuai design reference.
"""
import re
import streamlit as st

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
[data-testid="stSidebar"] { background: #1A2238 !important; padding: 0 !important; border-right: 1px solid rgba(255,255,255,0.05) !important; overflow: hidden !important; }
[data-testid="stSidebarContent"], [data-testid="stSidebarUserContent"] { overflow-y: hidden !important; overflow-x: hidden !important; }
[data-testid="stSidebarHeader"] { height: 20px !important; min-height: 20px !important; padding: 4px 12px 0 12px !important; }
[data-testid="stSidebarNav"] { display: none !important; }
[data-testid="stSidebarUserContent"] { padding: 0 8px 12px 8px !important; }
[data-testid="stSidebarUserContent"] [data-testid="stVerticalBlock"] { gap: 4px !important; }
[data-testid="stSidebar"] [data-testid="stPageLink"] { margin: 0 !important; padding: 0 !important; }
[data-testid="stSidebar"] a[data-testid="stPageLink-NavLink"] { height: 36px !important; min-height: 36px !important; padding: 0 16px !important; margin: 0 8px !important; border-radius: 6px !important; display: flex !important; align-items: center !important; background: transparent !important; text-decoration: none !important; transition: background 0.2s ease !important; }
[data-testid="stSidebar"] a[data-testid="stPageLink-NavLink"]:hover { background: rgba(184,106,78,0.14) !important; }
[data-testid="stSidebar"] a[data-testid="stPageLink-NavLink"] p, [data-testid="stSidebar"] a[data-testid="stPageLink-NavLink"] span { font-family: 'DM Sans', -apple-system, sans-serif !important; font-size: 13.5px !important; font-weight: 400 !important; color: #CFCFD8 !important; line-height: 1.3 !important; margin: 0 !important; }
[data-testid="stSidebar"] a[data-testid="stPageLink-NavLink"]:hover p, [data-testid="stSidebar"] a[data-testid="stPageLink-NavLink"]:hover span { color: #FFFFFF !important; }
[data-testid="stSidebar"] .stButton { padding: 0 8px !important; margin-top: 10px !important; }
[data-testid="stSidebar"] .stButton > button { height: 36px !important; min-height: 36px !important; background: rgba(255,255,255,0.06) !important; color: #FAF8F3 !important; border: 1px solid rgba(255,255,255,0.18) !important; border-radius: 6px !important; padding: 0 16px !important; }
[data-testid="stSidebar"] .stButton > button, [data-testid="stSidebar"] .stButton > button p, [data-testid="stSidebar"] .stButton > button span { font-family: 'DM Sans', -apple-system, sans-serif !important; font-size: 13px !important; font-weight: 500 !important; color: #FAF8F3 !important; margin: 0 !important; }
[data-testid="stSidebar"] .stButton > button:hover { background: #A74E5F !important; border-color: #A74E5F !important; color: #FFFFFF !important; transform: none !important; box-shadow: none !important; }
.main .block-container { padding-top: 32px !important; padding-bottom: 60px !important; padding-left: 40px !important; padding-right: 40px !important; max-width: 1400px !important; }
.stButton > button, .stFormSubmitButton > button { background: #1A2238 !important; color: #FFFFFF !important; border: none !important; border-radius: 6px !important; font-family: 'DM Sans', sans-serif !important; font-weight: 500 !important; font-size: 14px !important; padding: 10px 20px !important; transition: all 0.2s ease !important; }
.stButton > button:hover, .stFormSubmitButton > button:hover { background: #2A3450 !important; transform: translateY(-1px); box-shadow: 0 4px 12px rgba(26,34,56,0.15); }
.stTextInput > div > div > input, .stSelectbox > div > div > div { border: 1px solid #DDD6C7 !important; border-radius: 6px !important; font-family: 'DM Sans', sans-serif !important; background: #FFFFFF !important; }
.stDataFrame { border: 1px solid #EDE8DD; border-radius: 8px; overflow: hidden; }
.streamlit-expanderHeader { background: #FFFFFF !important; border: 1px solid #EDE8DD !important; border-radius: 8px !important; font-family: 'DM Sans', sans-serif !important; padding: 14px 20px !important; }
.streamlit-expanderHeader:hover { border-color: #B86A4E !important; background: #FDFBF6 !important; }
footer { visibility: hidden !important; }
#MainMenu { visibility: hidden !important; }
header { background: transparent !important; }
@keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
.main .block-container > * { animation: fadeIn 0.4s ease-out; }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: #F2EDE3; }
::-webkit-scrollbar-thumb { background: #CFCFD8; border-radius: 5px; }
::-webkit-scrollbar-thumb:hover { background: #B86A4E; }
.bta-kpi-card:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(26,34,56,0.06); }
</style>
"""
    st.markdown(css, unsafe_allow_html=True)


def render_sidebar(current_page: str = "home"):
    """
    Render custom sidebar navigation dengan branding BTA dan tombol Logout.
    """
    from utils.auth import logout

    nav_items = [
        ("home",        "Home / Overview",     "Home.py"),
        ("katalog",     "Katalog Produk",      "pages/1_Katalog_Produk.py"),
        ("analisis",    "Analisis Produk",     "pages/2_Analisis_Produk.py"),
        ("stok",        "Stok & Penjualan",    "pages/3_Stok_dan_Penjualan.py"),
        ("prediksi",    "Prediksi Harga",      "pages/4_Prediksi_Harga.py"),
        ("rekomendasi", "Rekomendasi Mirip",   "pages/5_Rekomendasi_Mirip.py"),
        ("faq",         "FAQ Explorer",        "pages/6_FAQ_Explorer.py"),
    ]

    with st.sidebar:
        header_html = (
            '<div style="padding:4px 8px 12px 8px;margin:0 8px 6px 8px;border-bottom:1px solid rgba(255,255,255,0.08);">'
            '<div style="font-family:\'Instrument Serif\',serif;font-size:22px;color:#FAF8F3;line-height:1;">Tjah Ayoe</div>'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:10px;color:#B86A4E;letter-spacing:0.3em;text-transform:uppercase;margin-top:5px;">ADMIN STUDIO</div>'
            '</div>'
        )
        st.markdown(header_html, unsafe_allow_html=True)

        for page_id, label, file_target in nav_items:
            if page_id == current_page:
                active_html = (
                    '<div style="height:36px;padding:0 16px;margin:0 8px;'
                    'display:flex;align-items:center;'
                    'background:linear-gradient(90deg,rgba(184,106,78,0.25) 0%,transparent 100%);'
                    'color:#FFFFFF;border-left:3px solid #B86A4E;border-radius:4px;'
                    'font-size:13.5px;line-height:1.3;font-weight:500;font-family:\'DM Sans\',sans-serif;">'
                    f'{label}</div>'
                )
                st.markdown(active_html, unsafe_allow_html=True)
            else:
                st.page_link(file_target, label=label, use_container_width=True)

        if st.button("Logout", key=f"sidebar_logout_{current_page}", use_container_width=True):
            logout()

        footer_html = (
            '<div style="padding:10px 8px 0 8px;border-top:1px solid rgba(255,255,255,0.08);'
            'margin:8px 8px 0 8px;">'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
            'color:#8B8B9A;line-height:1.45;">'
            'Data Science Specialist<br>Tim A26-CS280 &middot; v1.0.0</div>'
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