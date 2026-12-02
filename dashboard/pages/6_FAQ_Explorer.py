"""
Halaman FAQ Explorer - Basis pengetahuan 35 FAQ Batik Tjah Ayoe.
Fitur: search real-time, filter per kategori, scrollable list, export CSV.
Scroll effect: hanya daftar pertanyaan yang scroll (pattern seperti katalog FE).
Semua HTML flat.
"""
import streamlit as st
import pandas as pd

from utils.auth import check_authentication, login_form
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb
from utils.data_loader import load_faq
from utils.components import render_page_header

st.set_page_config(page_title="FAQ Explorer - Tjah Ayoe", page_icon="?", layout="wide")
apply_bta_theme()

# Tambah CSS khusus FAQ scrollable (flat, satu block tanpa indent)
scroll_css = """
<style>
.bta-faq-scroll { max-height: 650px; overflow-y: auto; padding-right: 8px; scroll-behavior: smooth; }
.bta-faq-scroll::-webkit-scrollbar { width: 6px; }
.bta-faq-scroll::-webkit-scrollbar-track { background: transparent; }
.bta-faq-scroll::-webkit-scrollbar-thumb { background: #CFCFD8; border-radius: 3px; }
.bta-faq-scroll::-webkit-scrollbar-thumb:hover { background: #B86A4E; }
</style>
"""
st.markdown(scroll_css, unsafe_allow_html=True)

if not check_authentication():
    login_form()
    st.stop()

render_sidebar(current_page="faq")

# Header + export button
col_crumb, col_export = st.columns([4, 1])
with col_crumb:
    render_breadcrumb("KNOWLEDGE BASE", "FAQ Explorer")

render_page_header(
    title_normal="Basis pengetahuan",
    title_italic="layanan pelanggan",
    subtitle="35 entri FAQ terkurasi yang menjadi sumber jawaban asisten Batik Tjah Ayoe dan tim showroom."
)

# Load data
faq = load_faq()

# Search bar + export
col_search, col_count = st.columns([3, 1])
with col_search:
    query = st.text_input(
        "Cari pertanyaan atau kata kunci",
        placeholder="mis. lerak, sutra, pengiriman, ukuran...",
        label_visibility="collapsed"
    )

with col_export:
    csv_bytes = faq.to_csv(index=False).encode("utf-8")
    st.download_button(
        "Export CSV",
        data=csv_bytes,
        file_name="faq_batik_tjah_ayoe.csv",
        mime="text/csv",
        use_container_width=True
    )

# Filter kategori
kategori_list = ["Semua"] + sorted(faq["kategori_faq"].unique().tolist())
kategori_sel = st.radio(
    "Filter kategori",
    kategori_list,
    horizontal=True,
    label_visibility="collapsed",
    key="kategori_radio"
)

st.markdown('<div style="height:16px;"></div>', unsafe_allow_html=True)

# Apply filter
faq_filtered = faq.copy()
if kategori_sel != "Semua":
    faq_filtered = faq_filtered[faq_filtered["kategori_faq"] == kategori_sel]
if query:
    mask = (
        faq_filtered["pertanyaan"].str.contains(query, case=False, na=False) |
        faq_filtered["jawaban"].str.contains(query, case=False, na=False)
    )
    faq_filtered = faq_filtered[mask]

# Counter
counter_html = (
    '<div style="font-family:\'DM Sans\',sans-serif;font-size:12px;color:#6B6B6B;'
    'margin-bottom:12px;">'
    f'Menampilkan <strong style="color:#1A2238;">{len(faq_filtered)}</strong> '
    f'dari {len(faq)} FAQ</div>'
)
st.markdown(counter_html, unsafe_allow_html=True)

# Render FAQ list
if len(faq_filtered) == 0:
    st.info(f"Tidak ada FAQ yang cocok dengan '{query}'. Coba kata kunci lain.")
else:
    kategori_colors = {
        "Produk": "#2C4870",
        "Perawatan Produk": "#5E7A3F",
        "Brand & Profil": "#B86A4E",
        "Pembelian": "#A74E5F",
        "Lokasi & Kontak": "#C9A96B",
        "Pengiriman & Retur": "#1A2238",
    }

    # Buka scroll container
    st.markdown('<div class="bta-faq-scroll">', unsafe_allow_html=True)

    for _, row in faq_filtered.iterrows():
        kat_color = kategori_colors.get(row["kategori_faq"], "#6B6B6B")

        # Pakai expander native
        with st.expander(f"**{row['id']}** · {row['pertanyaan']}", expanded=False):
            # Content jawaban (flat HTML single string)
            content_html = (
                '<div style="padding:8px 4px;">'
                '<div style="display:inline-block;padding:3px 10px;'
                f'background:{kat_color}22;color:{kat_color};'
                f'border:1px solid {kat_color}66;border-radius:999px;'
                'font-family:\'DM Sans\',sans-serif;font-size:10px;font-weight:500;'
                'letter-spacing:0.1em;text-transform:uppercase;margin-bottom:12px;">'
                f'{row["kategori_faq"]}</div>'
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:14px;'
                f'color:#1A2238;line-height:1.7;margin-bottom:14px;">{row["jawaban"]}</div>'
                '</div>'
            )
            st.markdown(content_html, unsafe_allow_html=True)

            # Sumber (jika ada)
            if pd.notna(row.get("sumber")) and str(row["sumber"]).strip():
                sumber_html = (
                    '<div style="padding:10px 14px;background:#F2EDE3;border-radius:6px;'
                    'font-family:\'DM Sans\',sans-serif;font-size:11px;color:#6B6B6B;margin-top:10px;">'
                    f'<strong style="color:#1A2238;">Sumber:</strong> {row["sumber"]}</div>'
                )
                st.markdown(sumber_html, unsafe_allow_html=True)

            # Catatan keterbatasan (jika ada)
            if pd.notna(row.get("catatan_keterbatasan")) and str(row["catatan_keterbatasan"]).strip():
                catatan_html = (
                    '<div style="padding:10px 14px;background:#FFF8EC;border-left:2px solid #C9A96B;'
                    'border-radius:4px;font-family:\'DM Sans\',sans-serif;'
                    'font-size:11px;color:#6B5533;margin-top:8px;">'
                    f'<strong>Catatan:</strong> {row["catatan_keterbatasan"]}</div>'
                )
                st.markdown(catatan_html, unsafe_allow_html=True)

    # Tutup scroll container
    st.markdown('</div>', unsafe_allow_html=True)
