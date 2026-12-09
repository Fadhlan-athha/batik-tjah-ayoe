"""
Halaman Stok & Penjualan - Simulasi performa penjualan dan perputaran stok.
SEMUA DATA DUMMY untuk prototipe. Banner besar di atas untuk tegaskan.

PERUBAHAN: Angka KPI dan chart sekarang derive langsung dari kolom Stok,
Jumlah Terjual, dan Rating di CSV (yang sudah dummy dengan seed 26112026 di
source dataset). Chart Pendapatan Bulanan tidak lagi pakai random generator,
tapi hitung dari total pendapatan CSV dibagi ke 6 bulan dengan pola growth
deterministik.
"""
import streamlit as st
import plotly.graph_objects as go

from utils.auth import check_authentication, login_form
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb, BTA_CHART_PALETTE
from utils.data_loader import generate_dummy_metrics, format_rupiah_short, format_rupiah
from utils.components import render_page_header, render_section_title, get_plotly_layout_defaults, render_kpi_card

st.set_page_config(page_title="Stok & Penjualan - Tjah Ayoe", page_icon="◈", layout="wide")
apply_bta_theme()

if not check_authentication():
    login_form()
    st.stop()

render_sidebar(current_page="stok")

# Breadcrumb saja (tanpa badge pojok yang suka tabrakan)
render_breadcrumb("SIMULASI", "Stok & Penjualan")

# =============================================================================
# BANNER DUMMY BESAR DAN PROMINENT
# =============================================================================
big_banner_html = (
    '<div style="background:linear-gradient(90deg,#B86A4E 0%,#C97E60 100%);'
    'color:#FFFFFF;padding:22px 28px;border-radius:12px;margin-bottom:28px;'
    'display:flex;align-items:center;gap:20px;'
    'box-shadow:0 4px 16px rgba(184,106,78,0.15);">'
    '<div style="background:#FFFFFF;color:#B86A4E;padding:8px 16px;'
    'border-radius:999px;font-family:\'DM Sans\',sans-serif;font-size:13px;'
    'font-weight:700;letter-spacing:0.2em;white-space:nowrap;">DATA DUMMY</div>'
    '<div style="flex:1;">'
    '<div style="font-family:\'Instrument Serif\',serif;font-size:22px;'
    'line-height:1.2;color:#FFFFFF;">Halaman ini menampilkan data simulasi dari dataset</div>'
    '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;'
    'color:#FDE8DC;margin-top:4px;line-height:1.5;">'
    'Angka Stok, Jumlah Terjual, dan Rating di-load langsung dari kolom dummy '
    'di katalog_clean.csv (seed 26112026 di source dataset). Data operasional '
    'riil akan menggantikan simulasi setelah integrasi dengan sistem POS UMKM.</div>'
    '</div>'
    '</div>'
)
st.markdown(big_banner_html, unsafe_allow_html=True)

render_page_header(
    title_normal="Tren penjualan &",
    title_italic="perputaran stok",
    subtitle="Simulasi performa 33 produk berdasarkan kolom dummy di katalog_clean.csv."
)

df = generate_dummy_metrics()

# =============================================================================
# HITUNG KPI DARI DATA CSV (DETERMINISTIK, KONSISTEN DENGAN DATASET)
# =============================================================================
# Total pendapatan simulasi: sum(harga * terjual) untuk semua produk
total_pendapatan = int((df["Harga_Numerik"] * df["Terjual_Dummy"]).sum())
total_terjual = int(df["Terjual_Dummy"].sum())
avg_turnover = df["Terjual_Dummy"].mean()
best_seller_row = df.loc[df["Terjual_Dummy"].idxmax()]
avg_rating = df["Rating_Dummy"].mean()

# =============================================================================
# 4 KPI ROW
# =============================================================================
col_k1, col_k2, col_k3, col_k4 = st.columns(4, gap="medium")

with col_k1:
    render_kpi_card(
        label="TOTAL PENDAPATAN",
        value=format_rupiah_short(total_pendapatan),
        subtitle="Simulasi harga x terjual",
        accent="warning"
    )

with col_k2:
    render_kpi_card(
        label="TOTAL TERJUAL",
        value=f"{total_terjual:,} pcs",
        subtitle="Agregat 33 produk",
        accent="muted"
    )

with col_k3:
    render_kpi_card(
        label="RATA-RATA TURNOVER",
        value=f"{avg_turnover:.1f} pcs",
        subtitle="Per produk (dummy)",
        accent="success"
    )

with col_k4:
    render_kpi_card(
        label="BEST SELLER",
        value=f"{int(best_seller_row['Terjual_Dummy'])} pcs",
        subtitle=best_seller_row["Motif"][:25],
        accent="warning"
    )

st.markdown('<div style="height:24px;"></div>', unsafe_allow_html=True)

# =============================================================================
# LINE CHART: Pendapatan Bulanan dengan Pola Growth Deterministik
# =============================================================================
# Sebelumnya pakai random generator. Sekarang derive dari total pendapatan CSV
# dengan pola growth linear yang deterministik (konsisten tiap run).
# Weight 6 bulan: Jun=11%, Jul=13%, Agu=15%, Sep=17%, Okt=20%, Nov=24%
# (total 100%, growth menuju puncak November saat peluncuran koleksi baru)
with st.container(border=True):
    col_title, col_total = st.columns([3, 1])
    with col_title:
        render_section_title(
            "Pendapatan Bulanan",
            "(Simulasi)",
            "Dalam jutaan Rupiah. Pola growth mengikuti peluncuran Koleksi Musim Tanam di November."
        )

    bulan_labels = ["Jun", "Jul", "Agu", "Sep", "Okt", "Nov"]
    bulan_weights = [0.11, 0.13, 0.15, 0.17, 0.20, 0.24]  # total 1.0

    # Konversi total pendapatan ke jutaan
    total_jt = total_pendapatan / 1_000_000
    tren = [round(total_jt * w, 1) for w in bulan_weights]

    with col_total:
        total_html = (
            '<div style="text-align:right;padding-top:12px;">'
            '<div style="font-family:\'Instrument Serif\',serif;font-size:36px;'
            f'color:#2C4870;line-height:1;">Rp {tren[-1]:.1f} Jt</div>'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
            'color:#8B8B8B;margin-top:4px;">Puncak November</div>'
            '</div>'
        )
        st.markdown(total_html, unsafe_allow_html=True)

    fig_line = go.Figure()
    fig_line.add_trace(go.Scatter(
        x=bulan_labels, y=tren,
        mode="lines+markers",
        line=dict(color="#2C4870", width=3, shape="spline"),
        marker=dict(size=10, color="#1A2238", line=dict(color="#FFFFFF", width=2)),
        fill="tozeroy",
        fillcolor="rgba(44,72,112,0.08)",
        hovertemplate="<b>%{x} 2026</b><br>Rp %{y:.1f} Juta<extra></extra>",
        name=""
    ))
    fig_line.add_trace(go.Scatter(
        x=[bulan_labels[-1]], y=[tren[-1]],
        mode="markers",
        marker=dict(size=14, color="#B86A4E", line=dict(color="#FFFFFF", width=2)),
        hoverinfo="skip", showlegend=False
    ))

    layout_line = {**get_plotly_layout_defaults(),
                   "height": 340, "showlegend": False,
                   "xaxis": dict(gridcolor="#FFFFFF", linecolor="#EDE8DD",
                                  tickfont=dict(size=13, color="#1A2238")),
                   "yaxis": dict(gridcolor="#EDE8DD", linecolor="#EDE8DD",
                                  tickfont=dict(size=11, color="#6B6B6B"), ticksuffix=" Jt"),
                   "margin": dict(l=40, r=20, t=10, b=30)}
    fig_line.update_layout(**layout_line)
    st.plotly_chart(fig_line, use_container_width=True, config={"displayModeBar": False})

# =============================================================================
# ROW: Top Best Seller + Perputaran Stok
# =============================================================================
st.markdown('<div style="height:16px;"></div>', unsafe_allow_html=True)
col_bar, col_turnover = st.columns([3, 2], gap="medium")

with col_bar:
    with st.container(border=True):
        render_section_title(
            "Top 10",
            "Best Seller",
            "Produk terlaris berdasarkan kolom Jumlah Terjual di dataset."
        )

        top10 = df.sort_values("Terjual_Dummy", ascending=True).tail(10)
        labels_top = [f"{row['Motif'][:20]}" for _, row in top10.iterrows()]

        fig_top = go.Figure(data=[go.Bar(
            y=labels_top,
            x=top10["Terjual_Dummy"].tolist(),
            orientation="h",
            marker=dict(
                color=[BTA_CHART_PALETTE[i % len(BTA_CHART_PALETTE)] for i in range(len(top10))],
                line=dict(width=0)
            ),
            text=[f"{v} pcs" for v in top10["Terjual_Dummy"]],
            textposition="outside",
            textfont=dict(family="DM Sans", size=11, color="#1A2238"),
            hovertemplate="<b>%{y}</b><br>Terjual: %{x} pcs<extra></extra>"
        )])

        layout_top = {**get_plotly_layout_defaults(),
                      "height": 440, "showlegend": False,
                      "xaxis": dict(gridcolor="#EDE8DD", linecolor="#EDE8DD", showticklabels=False,
                                     range=[0, top10["Terjual_Dummy"].max() * 1.2]),
                      "yaxis": dict(gridcolor="#FFFFFF", linecolor="#FFFFFF",
                                     tickfont=dict(size=11, color="#1A2238")),
                      "margin": dict(l=30, r=60, t=10, b=20)}
        fig_top.update_layout(**layout_top)
        st.plotly_chart(fig_top, use_container_width=True, config={"displayModeBar": False})

with col_turnover:
    with st.container(border=True):
        render_section_title(
            "Perputaran",
            "Stok",
            "Rasio terjual vs sisa stok (dari kolom dummy di dataset)."
        )

        fig_scatter = go.Figure(data=[go.Scatter(
            x=df["Stok_Dummy"],
            y=df["Terjual_Dummy"],
            mode="markers",
            marker=dict(
                size=14,
                color=df["Harga_Numerik"],
                colorscale=[[0, "#5E7A3F"], [0.5, "#2C4870"], [1, "#B86A4E"]],
                showscale=True,
                colorbar=dict(title=dict(text="Harga", font=dict(size=11)),
                              tickfont=dict(size=10), thickness=12, len=0.7),
                line=dict(color="#FFFFFF", width=1.5)
            ),
            text=[row["Motif"] for _, row in df.iterrows()],
            hovertemplate="<b>%{text}</b><br>Stok: %{x} pcs<br>Terjual: %{y} pcs<extra></extra>"
        )])

        layout_scat = {**get_plotly_layout_defaults(),
                       "height": 440, "showlegend": False,
                       "xaxis": dict(title=dict(text="Stok Tersisa (pcs)",
                                                  font=dict(size=11, color="#6B6B6B")),
                                       gridcolor="#EDE8DD", linecolor="#EDE8DD"),
                       "yaxis": dict(title=dict(text="Jumlah Terjual (pcs)",
                                                  font=dict(size=11, color="#6B6B6B")),
                                       gridcolor="#EDE8DD", linecolor="#EDE8DD"),
                       "margin": dict(l=55, r=30, t=10, b=55)}
        fig_scatter.update_layout(**layout_scat)
        st.plotly_chart(fig_scatter, use_container_width=True, config={"displayModeBar": False})
