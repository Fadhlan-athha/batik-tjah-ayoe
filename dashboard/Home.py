"""
Dashboard Admin Batik Tjah Ayoe - Halaman Home / Overview.
"""
import streamlit as st
import plotly.graph_objects as go

from utils.auth import check_authentication, login_form, logout
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb, BTA_CHART_PALETTE
from utils.data_loader import load_katalog, generate_dummy_metrics, format_rupiah_short, get_image_base64
from utils.components import (
    render_page_header, render_kpi_card, render_section_title,
    render_price_tier_color, get_plotly_layout_defaults
)

# Konfigurasi halaman browser
st.set_page_config(
    page_title="Tjah Ayoe - Admin Studio",
    page_icon="◉",
    layout="wide",
    initial_sidebar_state="expanded"
)

# Inject CSS kustom BTA
apply_bta_theme()

# Guard: wajib login dulu
if not check_authentication():
    login_form()
    st.stop()

# Sidebar dengan item home ditandai aktif
render_sidebar(current_page="home")

# =============================================================================
# HEADER
# =============================================================================
render_breadcrumb("RINGKASAN EKSEKUTIF", "Home Overview")

render_page_header(
    title_normal="Ringkasan operasional",
    title_italic="Tjah Ayoe",
    subtitle="Metrik katalog riil (33 produk) dipadukan dengan simulasi inventaris dan kepuasan pelanggan untuk memantau performa harian."
)

# =============================================================================
# LOAD DATA
# =============================================================================
df = load_katalog()
df_metrics = generate_dummy_metrics()

# =============================================================================
# 4 KPI CARDS
# =============================================================================
col1, col2, col3, col4 = st.columns(4, gap="medium")

with col1:
    render_kpi_card(
        label="TOTAL PRODUK",
        value=str(len(df)),
        subtitle="Katalog aktif musim 2026",
        accent="muted"
    )

with col2:
    total_stok = int(df_metrics["Stok_Dummy"].sum())
    render_kpi_card(
        label="TOTAL STOK (DUMMY)",
        value=str(total_stok),
        subtitle="Simulasi inventaris 33 produk",
        accent="warning"
    )

with col3:
    avg_harga = int(df["Harga_Numerik"].mean())
    median_harga = int(df["Harga_Numerik"].median())
    render_kpi_card(
        label="RATA-RATA HARGA",
        value=format_rupiah_short(avg_harga),
        subtitle=f"Median {format_rupiah_short(median_harga)}",
        accent="muted"
    )

with col4:
    avg_rating = df_metrics["Rating_Dummy"].mean()
    total_ulasan = int(df_metrics["Ulasan_Dummy"].sum())
    render_kpi_card(
        label="RATING (DUMMY)",
        value=f"{avg_rating:.2f}",
        subtitle=f"Dari {total_ulasan:,} ulasan tersimulasi",
        accent="success"
    )

st.markdown('<div style="height:32px;"></div>', unsafe_allow_html=True)

# =============================================================================
# DUA KOLOM: Distribusi Kategori + Alert Panel Stok
# =============================================================================
col_chart, col_alert = st.columns([3, 2], gap="medium")

with col_chart:
    render_section_title(
        "Distribusi",
        "Kategori",
        "Proporsi 33 produk aktif per lini koleksi."
    )

    kategori_counts = df["Kategori"].value_counts()

    fig_donut = go.Figure(data=[go.Pie(
        labels=kategori_counts.index.tolist(),
        values=kategori_counts.values.tolist(),
        hole=0.55,
        marker=dict(
            colors=BTA_CHART_PALETTE[:len(kategori_counts)],
            line=dict(color="#FFFFFF", width=2)
        ),
        textinfo="label+percent",
        textposition="outside",
        hovertemplate="<b>%{label}</b><br>%{value} produk (%{percent})<extra></extra>",
        showlegend=False
    )])

    fig_donut.add_annotation(
        text=f"<b>{len(df)}</b><br><span style='font-size:12px;color:#6B6B6B'>PRODUK</span>",
        x=0.5, y=0.5,
        font=dict(size=28, color="#1A2238", family="Instrument Serif"),
        showarrow=False
    )

    layout = {**get_plotly_layout_defaults(), "height": 380,
              "margin": dict(l=20, r=20, t=20, b=20)}
    fig_donut.update_layout(**layout)
    st.plotly_chart(fig_donut, use_container_width=True, config={"displayModeBar": False})

with col_alert:
    render_section_title(
        "Alert",
        "Panel",
        "Produk dengan stok kritis (< 5 pcs, data simulasi)."
    )

    stok_tipis = df_metrics[df_metrics["Stok_Dummy"] < 5].sort_values("Stok_Dummy").head(4)

    if len(stok_tipis) == 0:
        st.markdown(
            '<div style="padding:20px;background:#F0F5E8;'
            'border-left:3px solid #5E7A3F;border-radius:6px;'
            'font-family:\'DM Sans\',sans-serif;font-size:13px;color:#3C5225;">'
            'Semua produk memiliki stok di atas threshold minimum.</div>',
            unsafe_allow_html=True
        )
    else:
        for _, row in stok_tipis.iterrows():
            raw_nama = row["Nama"].split(" - ")[-1] if " - " in row["Nama"] else row["Nama"]
            nama_utama = raw_nama.split(" | ")[0].strip()
            if len(nama_utama) > 34:
                nama_utama = nama_utama[:32].rstrip() + "..."
            item_html = (
                '<div style="background:#FFFFFF;border:1px solid #EDE8DD;'
                'padding:14px 18px;margin-bottom:10px;border-radius:10px;'
                'display:flex;justify-content:space-between;align-items:center;gap:12px;">'
                '<div style="flex:1;min-width:0;">'
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;'
                f'color:#1A2238;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">{nama_utama}</div>'
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
                f'color:#8B8B8B;margin-top:4px;">Motif {row["Motif"]} &middot; {row["Kategori"]}</div>'
                '</div>'
                '<div style="padding:5px 12px;background:#FBE8EC;color:#A74E5F;'
                'border:1px solid #E5B8C2;border-radius:999px;flex-shrink:0;'
                'font-family:\'DM Sans\',sans-serif;font-size:11px;font-weight:600;'
                'white-space:nowrap;line-height:1.2;">'
                f'Sisa {row["Stok_Dummy"]} pcs</div>'
                '</div>'
            )
            st.markdown(item_html, unsafe_allow_html=True)

st.markdown('<div style="height:40px;"></div>', unsafe_allow_html=True)

# =============================================================================
# PRODUK PILIHAN dengan GAMBAR
# =============================================================================
col_pt_title, col_pt_link = st.columns([3, 1])
with col_pt_title:
    render_section_title(
        "Produk",
        "Pilihan",
        "Kurasi editorial 5 produk unggulan untuk ditampilkan di storefront."
    )
with col_pt_link:
    link_html = (
        '<div style="text-align:right;padding-top:14px;">'
        '<span style="color:#B86A4E;font-family:\'DM Sans\',sans-serif;'
        'font-size:13px;">Kelola semua 33 produk →</span></div>'
    )
    st.markdown(link_html, unsafe_allow_html=True)

# Ambil 5 produk tengah distribusi (median range) untuk featured
produk_pilihan = df.sort_values("Harga_Numerik").iloc[10:15]

cols = st.columns(5, gap="small")
for idx, (_, row) in enumerate(produk_pilihan.iterrows()):
    with cols[idx]:
        nama_pendek = row["Nama"].split(" - ")[-1] if " - " in row["Nama"] else row["Nama"]
        if len(nama_pendek) > 42:
            nama_pendek = nama_pendek[:40] + "..."
        tier_color = render_price_tier_color(row["Harga_Numerik"])

        # Ambil gambar produk sebagai base64 data URL
        img_data_url = get_image_base64(row["ID"], row["Kategori"])

        if img_data_url:
            # Gambar riil produk
            image_html = (
                f'<div style="height:220px;background:#F2EDE3;'
                'display:flex;align-items:center;justify-content:center;overflow:hidden;">'
                f'<img src="{img_data_url}" style="width:100%;height:100%;object-fit:cover;" />'
                '</div>'
            )
        else:
            # Fallback ke placeholder motif text
            image_html = (
                f'<div style="height:220px;'
                f'background:linear-gradient(135deg,{tier_color}22 0%,{tier_color}44 100%);'
                'display:flex;align-items:center;justify-content:center;'
                f'color:{tier_color};font-family:\'Instrument Serif\',serif;'
                f'font-size:28px;font-style:italic;">{row["Motif"][:10]}</div>'
            )

        card_html = (
            '<div style="background:#FFFFFF;border:1px solid #EDE8DD;'
            'border-radius:10px;overflow:hidden;'
            'transition:transform 0.2s ease,box-shadow 0.2s ease;">'
            f'{image_html}'
            '<div style="padding:14px 16px;">'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:12px;'
            f'color:#1A2238;font-weight:500;line-height:1.35;min-height:52px;">{nama_pendek}</div>'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:10px;'
            f'color:#B86A4E;margin-top:6px;letter-spacing:0.1em;'
            f'text-transform:uppercase;">{row["Motif"]}</div>'
            '<div style="font-family:\'Instrument Serif\',serif;font-size:18px;'
            f'color:{tier_color};margin-top:8px;">{row["Harga_Format"]}</div>'
            '</div>'
            '</div>'
        )
        st.markdown(card_html, unsafe_allow_html=True)
