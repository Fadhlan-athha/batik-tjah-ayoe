"""
Halaman Analisis Produk - Analisis struktur portofolio 33 produk BTA.
Memakai st.container(border=True) untuk hindari empty card wrapper issue.
"""
import streamlit as st
import pandas as pd
import plotly.graph_objects as go

from utils.auth import check_authentication, login_form
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb, BTA_CHART_PALETTE
from utils.data_loader import load_katalog, format_rupiah_short
from utils.components import render_page_header, render_section_title, get_plotly_layout_defaults

st.set_page_config(page_title="Analisis Produk - Tjah Ayoe", page_icon="◧", layout="wide")
apply_bta_theme()

if not check_authentication():
    login_form()
    st.stop()

render_sidebar(current_page="analisis")

render_breadcrumb("ANALYTICS", "Analisis Produk (33 Produk)")
render_page_header(
    title_normal="Analisis struktur",
    title_italic="portofolio",
    subtitle="Sebaran harga berdasarkan teknik batik, motif unggulan, dan tier koleksi dari 33 produk aktif."
)

df = load_katalog()

# =============================================================================
# ROW 1: Rata-rata Harga per Teknik + Frekuensi Motif Heritage
# =============================================================================
col1, col2 = st.columns(2, gap="medium")

with col1:
    # Pakai st.container(border=True) - built-in Streamlit tanpa HTML wrapper issue
    with st.container(border=True):
        harga_per_teknik = df.groupby("Teknik Pembuatan").agg(
            mean_harga=("Harga_Numerik", "mean"),
            count=("Harga_Numerik", "count")
        ).sort_values("mean_harga", ascending=True)

        render_section_title(
            "Rata-rata Harga per",
            "Teknik",
            f"Teknik {harga_per_teknik.index[-1]} memiliki premi harga tertinggi di portofolio."
        )

        labels = [f"{t} ({c} produk)" for t, c in zip(harga_per_teknik.index, harga_per_teknik["count"])]
        colors_bar = [BTA_CHART_PALETTE[i % len(BTA_CHART_PALETTE)] for i in range(len(harga_per_teknik))]

        fig_teknik = go.Figure(data=[go.Bar(
            y=labels,
            x=harga_per_teknik["mean_harga"],
            orientation="h",
            marker=dict(color=colors_bar, line=dict(width=0)),
            text=[format_rupiah_short(int(v)) for v in harga_per_teknik["mean_harga"]],
            textposition="outside",
            textfont=dict(family="DM Sans", size=12, color="#1A2238"),
            hovertemplate="<b>%{y}</b><br>Rata-rata: Rp %{x:,.0f}<extra></extra>"
        )])

        layout1 = {**get_plotly_layout_defaults(),
                   "height": 320, "showlegend": False,
                   "xaxis": dict(gridcolor="#EDE8DD", linecolor="#EDE8DD", showticklabels=False,
                                  range=[0, harga_per_teknik["mean_harga"].max() * 1.3]),
                   "yaxis": dict(gridcolor="#FFFFFF", linecolor="#FFFFFF",
                                  tickfont=dict(size=12, color="#1A2238")),
                   "margin": dict(l=20, r=90, t=10, b=20)}
        fig_teknik.update_layout(**layout1)
        st.plotly_chart(fig_teknik, use_container_width=True, config={"displayModeBar": False})

with col2:
    with st.container(border=True):
        motif_counts = df["Motif"].value_counts().head(5)

        render_section_title(
            "Frekuensi Motif",
            "Heritage",
            f"{len(motif_counts)} motif paling dominan di katalog."
        )

        fig_motif = go.Figure(data=[go.Bar(
            x=motif_counts.index.tolist(),
            y=motif_counts.values.tolist(),
            marker=dict(color=BTA_CHART_PALETTE[:len(motif_counts)], line=dict(width=0)),
            text=motif_counts.values.tolist(),
            textposition="outside",
            textfont=dict(family="DM Sans", size=12, color="#1A2238"),
            hovertemplate="<b>%{x}</b><br>%{y} produk<extra></extra>"
        )])

        layout2 = {**get_plotly_layout_defaults(),
                   "height": 320, "showlegend": False,
                   "xaxis": dict(gridcolor="#FFFFFF", linecolor="#EDE8DD",
                                  tickfont=dict(size=11, color="#1A2238")),
                   "yaxis": dict(gridcolor="#EDE8DD", linecolor="#EDE8DD",
                                  showticklabels=False, range=[0, motif_counts.max() * 1.25]),
                   "margin": dict(l=20, r=20, t=30, b=40)}
        fig_motif.update_layout(**layout2)
        st.plotly_chart(fig_motif, use_container_width=True, config={"displayModeBar": False})

# =============================================================================
# ROW 2: Distribusi Harga + Komposisi Bahan
# =============================================================================
st.markdown('<div style="height:16px;"></div>', unsafe_allow_html=True)
col3, col4 = st.columns(2, gap="medium")

with col3:
    with st.container(border=True):
        render_section_title(
            "Distribusi",
            "Harga",
            "Sebaran 33 produk pada tiga tier: Entry, Core, Premium."
        )

        tiers = pd.cut(
            df["Harga_Numerik"],
            bins=[0, 800_000, 1_100_000, float("inf")],
            labels=["Entry (< Rp 800K)", "Core (Rp 800K - 1.1M)", "Premium (> Rp 1.1M)"]
        )
        tier_counts = tiers.value_counts().reindex(
            ["Entry (< Rp 800K)", "Core (Rp 800K - 1.1M)", "Premium (> Rp 1.1M)"]
        )
        tier_colors = ["#5E7A3F", "#2C4870", "#B86A4E"]

        fig_tier = go.Figure(data=[go.Bar(
            x=tier_counts.index.tolist(),
            y=tier_counts.values.tolist(),
            marker=dict(color=tier_colors, line=dict(width=0)),
            text=[f"{v} produk<br>({v/len(df)*100:.0f}%)" for v in tier_counts.values],
            textposition="outside",
            textfont=dict(family="DM Sans", size=11, color="#1A2238"),
            hovertemplate="<b>%{x}</b><br>%{y} produk<extra></extra>"
        )])

        layout3 = {**get_plotly_layout_defaults(),
                   "height": 320, "showlegend": False,
                   "xaxis": dict(gridcolor="#FFFFFF", linecolor="#EDE8DD",
                                  tickfont=dict(size=11, color="#1A2238")),
                   "yaxis": dict(gridcolor="#EDE8DD", linecolor="#EDE8DD",
                                  showticklabels=False, range=[0, tier_counts.max() * 1.45]),
                   "margin": dict(l=20, r=20, t=30, b=40)}
        fig_tier.update_layout(**layout3)
        st.plotly_chart(fig_tier, use_container_width=True, config={"displayModeBar": False})

with col4:
    with st.container(border=True):
        render_section_title(
            "Komposisi",
            "Bahan",
            "Dominasi Katun sebagai bahan utama koleksi."
        )

        def simplify_bahan(b):
            if pd.isna(b):
                return "Lainnya"
            b_str = str(b).lower()
            if "katun" in b_str and "," not in b_str:
                return "Katun"
            elif "katun" in b_str:
                return "Katun + Bahan Lain"
            elif "duchess" in b_str:
                return "Duchess/Satin"
            else:
                return b

        df_tmp = df.copy()
        df_tmp["Bahan_Simple"] = df_tmp["Bahan"].apply(simplify_bahan)
        bahan_counts = df_tmp["Bahan_Simple"].value_counts()

        fig_bahan = go.Figure(data=[go.Pie(
            labels=bahan_counts.index.tolist(),
            values=bahan_counts.values.tolist(),
            hole=0.5,
            marker=dict(colors=BTA_CHART_PALETTE[:len(bahan_counts)], line=dict(color="#FFFFFF", width=2)),
            textinfo="label+percent",
            textposition="outside",
            hovertemplate="<b>%{label}</b><br>%{value} produk (%{percent})<extra></extra>",
        )])

        fig_bahan.add_annotation(
            text=f"<b>{len(df)}</b><br><span style='font-size:11px;color:#6B6B6B'>PRODUK</span>",
            x=0.5, y=0.5, showarrow=False,
            font=dict(size=24, color="#1A2238", family="Instrument Serif")
        )

        layout4 = {**get_plotly_layout_defaults(),
                   "height": 320, "showlegend": False,
                   "margin": dict(l=20, r=20, t=10, b=20)}
        fig_bahan.update_layout(**layout4)
        st.plotly_chart(fig_bahan, use_container_width=True, config={"displayModeBar": False})

# =============================================================================
# ROW 3: Rata-rata Harga per Kategori + Komposisi Pewarna
# =============================================================================
st.markdown('<div style="height:16px;"></div>', unsafe_allow_html=True)
col5, col6 = st.columns(2, gap="medium")

with col5:
    with st.container(border=True):
        harga_per_kat = df.groupby("Kategori").agg(
            mean_harga=("Harga_Numerik", "mean"),
            count=("Harga_Numerik", "count")
        ).sort_values("mean_harga", ascending=True)

        render_section_title(
            "Rata-rata Harga per",
            "Kategori",
            "Benchmark harga antar lini koleksi untuk kalibrasi positioning."
        )

        labels_kat = [f"{t} ({c} produk)" for t, c in zip(harga_per_kat.index, harga_per_kat["count"])]
        colors_kat = [BTA_CHART_PALETTE[i % len(BTA_CHART_PALETTE)] for i in range(len(harga_per_kat))]

        fig_kat = go.Figure(data=[go.Bar(
            y=labels_kat,
            x=harga_per_kat["mean_harga"],
            orientation="h",
            marker=dict(color=colors_kat, line=dict(width=0)),
            text=[format_rupiah_short(int(v)) for v in harga_per_kat["mean_harga"]],
            textposition="outside",
            textfont=dict(family="DM Sans", size=11, color="#1A2238"),
            hovertemplate="<b>%{y}</b><br>Rata-rata: Rp %{x:,.0f}<extra></extra>"
        )])

        layout5 = {**get_plotly_layout_defaults(),
                   "height": 340, "showlegend": False,
                   "xaxis": dict(gridcolor="#EDE8DD", linecolor="#EDE8DD", showticklabels=False,
                                  range=[0, harga_per_kat["mean_harga"].max() * 1.35]),
                   "yaxis": dict(gridcolor="#FFFFFF", linecolor="#FFFFFF",
                                  tickfont=dict(size=11, color="#1A2238")),
                   "margin": dict(l=20, r=90, t=10, b=20)}
        fig_kat.update_layout(**layout5)
        st.plotly_chart(fig_kat, use_container_width=True, config={"displayModeBar": False})

with col6:
    with st.container(border=True):
        render_section_title(
            "Komposisi",
            "Pewarnaan",
            "Perbandingan pewarna alami dan sintetis."
        )

        pewarna_counts = df["Jenis Pewarna"].value_counts()

        fig_pewarna = go.Figure(data=[go.Bar(
            y=pewarna_counts.index.tolist(),
            x=pewarna_counts.values.tolist(),
            orientation="h",
            marker=dict(color=["#B86A4E", "#5E7A3F"][:len(pewarna_counts)], line=dict(width=0)),
            text=[f"{v} produk ({v/len(df)*100:.1f}%)" for v in pewarna_counts.values],
            textposition="outside",
            textfont=dict(family="DM Sans", size=12, color="#1A2238"),
            hovertemplate="<b>%{y}</b><br>%{x} produk<extra></extra>"
        )])

        layout6 = {**get_plotly_layout_defaults(),
                   "height": 340, "showlegend": False,
                   "xaxis": dict(gridcolor="#EDE8DD", linecolor="#EDE8DD", showticklabels=False,
                                  range=[0, pewarna_counts.max() * 1.45]),
                   "yaxis": dict(gridcolor="#FFFFFF", linecolor="#FFFFFF",
                                  tickfont=dict(size=13, color="#1A2238")),
                   "margin": dict(l=60, r=130, t=10, b=20)}
        fig_pewarna.update_layout(**layout6)
        st.plotly_chart(fig_pewarna, use_container_width=True, config={"displayModeBar": False})

# =============================================================================
# FOOTER INSIGHT
# =============================================================================
st.markdown('<div style="height:20px;"></div>', unsafe_allow_html=True)

insight_html = (
    '<div style="padding:20px 24px;background:#1A2238;border-radius:10px;color:#FAF8F3;">'
    '<div style="font-family:\'Instrument Serif\',serif;font-size:22px;'
    'color:#C9A96B;margin-bottom:12px;">Insight utama dari analisis</div>'
    '<ul style="font-family:\'DM Sans\',sans-serif;font-size:14px;'
    'color:#D4D4DC;line-height:1.7;padding-left:20px;margin:0;">'
    '<li><strong style="color:#FAF8F3;">Dominasi Batik Kombinasi</strong> menunjukkan '
    'positioning mid-premium yang efisien antara biaya produksi dan nilai jual.</li>'
    '<li><strong style="color:#FAF8F3;">Mayoritas produk ada di tier Entry</strong> '
    '(di bawah Rp 800K) yang strategis untuk akuisisi pelanggan baru.</li>'
    '<li><strong style="color:#FAF8F3;">Katun sebagai bahan utama</strong> menjaga '
    'positioning yang breathable untuk iklim tropis dan sesuai target Gen Z Millennial.</li>'
    '</ul>'
    '</div>'
)
st.markdown(insight_html, unsafe_allow_html=True)
