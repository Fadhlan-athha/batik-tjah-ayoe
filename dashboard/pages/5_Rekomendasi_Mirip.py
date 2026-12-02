"""
Halaman Rekomendasi Mirip - Eksplorasi kemiripan antar produk dengan Cosine Similarity.
TF-IDF di atas deskripsi + kategori + teknik + motif + bahan.
Tampilkan gambar produk riil dari folder assets.
"""
import streamlit as st
import numpy as np

from utils.auth import check_authentication, login_form
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb
from utils.data_loader import load_katalog, compute_similarity_matrix, get_image_base64
from utils.components import render_page_header, render_section_title, render_price_tier_color

st.set_page_config(page_title="Rekomendasi Mirip - Tjah Ayoe", page_icon="○", layout="wide")
apply_bta_theme()

if not check_authentication():
    login_form()
    st.stop()

render_sidebar(current_page="rekomendasi")

# Header
col_crumb, col_badge = st.columns([3, 2])
with col_crumb:
    render_breadcrumb("SIMILARITY ENGINE", "Rekomendasi Mirip")
with col_badge:
    badge_html = (
        '<div style="text-align:right;padding-top:8px;">'
        '<span style="background:#F2EDE3;color:#1A2238;padding:6px 14px;'
        'border-radius:999px;font-family:\'DM Sans\',sans-serif;font-size:11px;">'
        'Engine: <strong>Cosine Similarity &middot; TF-IDF</strong></span>'
        '</div>'
    )
    st.markdown(badge_html, unsafe_allow_html=True)

render_page_header(
    title_normal="Eksplorasi kemiripan",
    title_italic="motif & siluet",
    subtitle="Pilih produk acuan untuk menemukan 4 produk alternatif terdekat sebagai dasar strategi cross-selling dan substitusi stok."
)

df = load_katalog()
similarity, nama_list, id_list = compute_similarity_matrix()

# Selector
col_left, col_right = st.columns([3, 2])
with col_left:
    st.markdown(
        '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;'
        'color:#6B6B6B;padding-top:10px;">'
        'Pilih produk sebagai titik acuan untuk melihat produk serupa dari 33 produk katalog.</div>',
        unsafe_allow_html=True
    )
with col_right:
    opsi_clean = [f"{row['ID']} · {row['Motif']}" for _, row in df.iterrows()]
    selected = st.selectbox("Produk Acuan", opsi_clean, label_visibility="collapsed")
    selected_id = selected.split(" · ")[0]
    selected_idx = df.index[df["ID"] == selected_id].tolist()[0]

# =============================================================================
# CARD PRODUK ACUAN dengan GAMBAR
# =============================================================================
acuan = df.iloc[selected_idx]
tier_color = render_price_tier_color(acuan["Harga_Numerik"])

# Ambil gambar produk acuan
img_url_acuan = get_image_base64(acuan["ID"], acuan["Kategori"])
if img_url_acuan:
    img_acuan_html = (
        f'<img src="{img_url_acuan}" style="width:100px;height:100px;'
        'object-fit:cover;border-radius:8px;flex-shrink:0;" />'
    )
else:
    motif_short = acuan["Motif"][:6]
    img_acuan_html = (
        '<div style="width:100px;height:100px;'
        f'background:linear-gradient(135deg,{tier_color}22 0%,{tier_color}44 100%);'
        f'border-radius:8px;display:flex;align-items:center;justify-content:center;'
        f'color:{tier_color};font-family:\'Instrument Serif\',serif;font-size:24px;'
        f'font-style:italic;flex-shrink:0;">{motif_short}</div>'
    )

acuan_html = (
    '<div style="background:#FFFFFF;border:1px solid #EDE8DD;border-radius:10px;'
    'padding:24px;margin-bottom:20px;display:flex;gap:24px;align-items:center;">'
    f'{img_acuan_html}'
    '<div style="flex:1;">'
    '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
    f'color:#B86A4E;letter-spacing:0.15em;text-transform:uppercase;">'
    f'PRODUK ACUAN &middot; {acuan["ID"]}</div>'
    '<div style="font-family:\'Instrument Serif\',serif;font-size:28px;'
    f'color:#1A2238;margin-top:6px;line-height:1.2;">{acuan["Motif"]}</div>'
    '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;'
    f'color:#6B6B6B;margin-top:8px;">{acuan["Kategori"]} &middot; {acuan["Bahan"]} &middot; '
    f'{acuan["Teknik Pembuatan"]} &middot; Pewarna {acuan["Jenis Pewarna"]}</div>'
    '</div>'
    '<div style="text-align:right;">'
    '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
    'color:#6B6B6B;letter-spacing:0.15em;text-transform:uppercase;">HARGA RITEL</div>'
    f'<div style="font-family:\'Instrument Serif\',serif;font-size:32px;'
    f'color:{tier_color};margin-top:4px;">{acuan["Harga_Format"]}</div>'
    '</div>'
    '</div>'
)
st.markdown(acuan_html, unsafe_allow_html=True)

# =============================================================================
# 4 REKOMENDASI TERDEKAT
# =============================================================================
col_rec_title, col_rec_sub = st.columns([3, 2])
with col_rec_title:
    render_section_title("4 Rekomendasi", "Terdekat")
with col_rec_sub:
    sub_html = (
        '<div style="text-align:right;padding-top:14px;'
        'font-family:\'DM Sans\',sans-serif;font-size:11px;'
        'color:#6B6B6B;letter-spacing:0.1em;text-transform:uppercase;">'
        'Diurutkan berdasarkan skor kemiripan</div>'
    )
    st.markdown(sub_html, unsafe_allow_html=True)

sim_scores = similarity[selected_idx]
top_indices = np.argsort(sim_scores)[::-1][1:5]
top_scores = sim_scores[top_indices]


def compute_subscores(acuan_row, target_row):
    motif_sim = 1.0 if acuan_row["Motif"] == target_row["Motif"] else (
        0.6 if any(w in target_row["Motif"].lower() for w in acuan_row["Motif"].lower().split()) else 0.3
    )
    bahan_a = str(acuan_row["Bahan"]).lower()
    bahan_t = str(target_row["Bahan"]).lower()
    if bahan_a == bahan_t:
        bahan_sim = 1.0
    elif any(b in bahan_t for b in bahan_a.split(",")):
        bahan_sim = 0.75
    else:
        bahan_sim = 0.4
    selisih = abs(acuan_row["Harga_Numerik"] - target_row["Harga_Numerik"])
    max_range = 950_000
    harga_sim = max(0, 1 - selisih / max_range)
    return motif_sim, bahan_sim, harga_sim


# Grid 2x2 rekomendasi dengan gambar
for row_grp in range(2):
    cols = st.columns(2, gap="medium")
    for col_grp in range(2):
        idx = row_grp * 2 + col_grp
        if idx >= len(top_indices):
            continue
        target_idx = top_indices[idx]
        target = df.iloc[target_idx]
        score = top_scores[idx] * 100

        motif_sim, bahan_sim, harga_sim = compute_subscores(acuan, target)
        tier_col = render_price_tier_color(target["Harga_Numerik"])

        # Ambil gambar target
        img_url = get_image_base64(target["ID"], target["Kategori"])
        if img_url:
            img_html = (
                f'<img src="{img_url}" style="width:80px;height:80px;'
                'object-fit:cover;border-radius:8px;flex-shrink:0;" />'
            )
        else:
            target_motif_short = target["Motif"][:5]
            img_html = (
                f'<div style="width:80px;height:80px;border-radius:8px;'
                f'background:linear-gradient(135deg,{tier_col}22 0%,{tier_col}44 100%);'
                f'display:flex;align-items:center;justify-content:center;'
                f'color:{tier_col};font-family:\'Instrument Serif\',serif;'
                f'font-size:18px;font-style:italic;flex-shrink:0;">{target_motif_short}</div>'
            )

        # Alasan kesamaan dinamis
        if motif_sim > 0.8:
            alasan = "Motif identik dengan acuan"
        elif bahan_sim > 0.8:
            alasan = "Bahan dan karakter serupa"
        elif harga_sim > 0.9:
            alasan = "Rentang harga identik"
        else:
            alasan = f"Segmen {target['Kategori'].lower()} yang sama"

        with cols[col_grp]:
            rec_html = (
                '<div style="background:#FFFFFF;border:1px solid #EDE8DD;'
                'border-radius:10px;padding:20px;margin-bottom:16px;'
                'transition:transform 0.2s ease,box-shadow 0.2s ease;">'
                '<div style="display:flex;gap:16px;align-items:start;">'
                f'{img_html}'
                '<div style="flex:1;">'
                '<div style="display:flex;justify-content:space-between;align-items:start;">'
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:10px;'
                f'color:#B86A4E;letter-spacing:0.1em;text-transform:uppercase;">{target["Kategori"]}</div>'
                '<div style="background:#F0F5E8;color:#5E7A3F;padding:3px 10px;'
                'border-radius:999px;font-family:\'DM Sans\',sans-serif;'
                f'font-size:10px;font-weight:600;">{score:.0f}% MIRIP</div>'
                '</div>'
                f'<div style="font-family:\'Instrument Serif\',serif;font-size:20px;'
                f'color:#1A2238;margin-top:4px;">{target["Motif"]}</div>'
                f'<div style="font-family:\'Instrument Serif\',serif;font-size:16px;'
                f'color:{tier_col};margin-top:4px;">{target["Harga_Format"]}</div>'
                f'<div style="font-family:\'DM Sans\',sans-serif;font-size:12px;'
                f'color:#6B6B6B;margin-top:8px;">{alasan}</div>'
                '</div></div>'
                '<div style="margin-top:16px;padding-top:14px;border-top:1px solid #EDE8DD;'
                'display:grid;grid-template-columns:1fr 1fr 1fr;gap:12px;">'
                '<div>'
                f'<div style="font-family:\'DM Sans\',sans-serif;font-size:10px;color:#6B6B6B;">'
                f'Motif {motif_sim*100:.0f}%</div>'
                '<div style="height:4px;background:#F2EDE3;border-radius:2px;margin-top:4px;">'
                f'<div style="height:100%;width:{motif_sim*100}%;background:#1A2238;border-radius:2px;"></div>'
                '</div></div>'
                '<div>'
                f'<div style="font-family:\'DM Sans\',sans-serif;font-size:10px;color:#6B6B6B;">'
                f'Bahan {bahan_sim*100:.0f}%</div>'
                '<div style="height:4px;background:#F2EDE3;border-radius:2px;margin-top:4px;">'
                f'<div style="height:100%;width:{bahan_sim*100}%;background:#2C4870;border-radius:2px;"></div>'
                '</div></div>'
                '<div>'
                f'<div style="font-family:\'DM Sans\',sans-serif;font-size:10px;color:#6B6B6B;">'
                f'Harga {harga_sim*100:.0f}%</div>'
                '<div style="height:4px;background:#F2EDE3;border-radius:2px;margin-top:4px;">'
                f'<div style="height:100%;width:{harga_sim*100}%;background:#B86A4E;border-radius:2px;"></div>'
                '</div></div>'
                '</div>'
                '</div>'
            )
            st.markdown(rec_html, unsafe_allow_html=True)
