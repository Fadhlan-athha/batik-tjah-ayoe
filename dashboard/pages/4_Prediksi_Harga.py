"""
Halaman Prediksi Harga - Simulator prediksi harga retail optimal SKU baru.
Model: Ridge Regression (alpha=10) dengan log-transform target.
"""
import streamlit as st
import pandas as pd
import numpy as np

from utils.auth import check_authentication, login_form
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb
from utils.data_loader import load_katalog, load_model, format_rupiah, format_rupiah_short, get_image_base64
from utils.components import render_page_header, render_section_title

st.set_page_config(page_title="Prediksi Harga - Tjah Ayoe", page_icon="◉", layout="wide")
apply_bta_theme()

if not check_authentication():
    login_form()
    st.stop()

render_sidebar(current_page="prediksi")

# Load model dan data
model_bundle = load_model()
df = load_katalog()

if model_bundle is None:
    st.error(
        "Model prediksi belum tersedia. Pastikan file `models/model_harga.pkl` ada. "
        "Jalankan notebook `Model_Prediksi_Harga.ipynb` untuk melatih model."
    )
    st.stop()

pipeline = model_bundle["pipeline"]
feature_categorical = model_bundle["feature_categorical"]
feature_numeric = model_bundle["feature_numeric"]
feature_values = model_bundle["feature_values"]
metrics = model_bundle["metrics"]
best_model_name = model_bundle["best_model_name"]

# =============================================================================
# HEADER
# =============================================================================
col_crumb, col_metrics = st.columns([3, 2])
with col_crumb:
    render_breadcrumb("PRICE PREDICTION MODEL", "Prediksi Harga")
with col_metrics:
    metrics_html = (
        '<div style="text-align:right;padding-top:8px;">'
        '<span style="background:#F2EDE3;color:#1A2238;padding:6px 14px;'
        'border-radius:999px;font-family:\'DM Sans\',sans-serif;font-size:11px;'
        f'margin-right:6px;">Model: <strong>{best_model_name}</strong></span>'
        '<span style="background:#F2EDE3;color:#1A2238;padding:6px 14px;'
        'border-radius:999px;font-family:\'DM Sans\',sans-serif;font-size:11px;'
        f'margin-right:6px;">R&sup2; CV: <strong>{metrics["loocv_r2"]:.2f}</strong></span>'
        '<span style="background:#F2EDE3;color:#1A2238;padding:6px 14px;'
        'border-radius:999px;font-family:\'DM Sans\',sans-serif;font-size:11px;">'
        f'MAE: <strong>{format_rupiah_short(int(metrics["loocv_mae"]))}</strong></span>'
        '</div>'
    )
    st.markdown(metrics_html, unsafe_allow_html=True)

render_page_header(
    title_normal="Simulator prediksi",
    title_italic="harga atelier",
    subtitle="Estimasi harga ritel optimal untuk SKU baru berdasarkan lini koleksi, teknik pembatikan, dan jenis pewarnaan."
)

# =============================================================================
# 2 KOLOM: Form Input + Hasil Prediksi
# =============================================================================
col_form, col_hasil = st.columns([2, 3], gap="large")

with col_form:
    with st.container(border=True):
        render_section_title(
            "Parameter",
            "Produk",
            "Atur spesifikasi untuk melihat estimasi harga."
        )

        with st.form("form_prediksi"):
            kategori = st.selectbox(
                "KATEGORI PRODUK",
                feature_values["Kategori"],
                index=0,
                help="Lini koleksi tempat produk akan ditempatkan"
            )
            teknik = st.selectbox(
                "TEKNIK PEMBATIKAN",
                feature_values["Teknik Pembuatan"],
                index=0,
                help="Metode produksi batik yang digunakan"
            )
            pewarna = st.selectbox(
                "JENIS PEWARNA",
                feature_values["Jenis Pewarna"],
                index=0,
                help="Alami (indigofera, sogan) atau sintetis"
            )

            st.markdown(
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
                'color:#6B6B6B;letter-spacing:0.15em;text-transform:uppercase;margin-top:16px;">'
                'JUMLAH OPSI</div>',
                unsafe_allow_html=True
            )

            col_s1, col_s2 = st.columns(2)
            with col_s1:
                jml_size = st.slider("Ukuran", 1, 6, 4, help="Jumlah variasi ukuran")
            with col_s2:
                jml_warna = st.slider("Warna", 1, 5, 3, help="Jumlah variasi warna")

            submitted = st.form_submit_button(
                "Hitung Prediksi Harga",
                use_container_width=True,
                type="primary"
            )

with col_hasil:
    input_data = pd.DataFrame([{
        "Kategori": kategori,
        "Teknik Pembuatan": teknik,
        "Jenis Pewarna": pewarna,
        "Jumlah_Size": jml_size,
        "Jumlah_Warna": jml_warna
    }])

    # Prediksi
    pred_log = pipeline.predict(input_data)[0]
    pred = np.expm1(pred_log)

    confidence_width = metrics["loocv_mae"]
    pred_lower = max(0, pred - confidence_width)
    pred_upper = pred + confidence_width

    cogs_est = pred * 0.55
    margin_pct = ((pred - cogs_est) / pred) * 100

    if pred < 800_000:
        segmen = "Entry - Akuisisi Pelanggan"
        segmen_color = "#5E7A3F"
    elif pred <= 1_100_000:
        segmen = "Mid-Core Heritage"
        segmen_color = "#2C4870"
    else:
        segmen = "Premium Atelier"
        segmen_color = "#B86A4E"

    hasil_html = (
        '<div style="background:#FFFFFF;border:1px solid #EDE8DD;border-radius:10px;'
        'padding:28px 32px;margin-bottom:16px;">'
        '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
        'color:#6B6B6B;letter-spacing:0.15em;text-transform:uppercase;">'
        'ESTIMASI HARGA RITEL OPTIMAL</div>'
        '<div style="display:flex;align-items:baseline;justify-content:space-between;margin-top:16px;">'
        f'<div style="font-family:\'Instrument Serif\',serif;font-size:56px;'
        f'color:{segmen_color};line-height:1;letter-spacing:-0.02em;">'
        f'{format_rupiah(int(pred))}</div>'
        '<div style="text-align:right;">'
        '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
        'color:#6B6B6B;margin-bottom:4px;">Margin Proyeksi</div>'
        f'<div style="font-family:\'Instrument Serif\',serif;font-size:28px;color:#1A2238;">'
        f'{margin_pct:.0f}%</div>'
        '</div></div>'
        '<div style="margin-top:20px;display:flex;justify-content:space-between;'
        'padding-top:16px;border-top:1px solid #EDE8DD;">'
        '<div>'
        '<span style="font-family:\'DM Sans\',sans-serif;font-size:12px;color:#6B6B6B;">Rentang kepercayaan: </span>'
        '<span style="font-family:\'DM Sans\',sans-serif;font-size:13px;color:#1A2238;font-weight:500;">'
        f'{format_rupiah(int(pred_lower))} - {format_rupiah(int(pred_upper))}</span>'
        '</div>'
        '<div>'
        f'<span style="background:{segmen_color}22;color:{segmen_color};'
        'padding:4px 12px;border-radius:999px;font-family:\'DM Sans\',sans-serif;'
        f'font-size:11px;font-weight:500;">Segmen: {segmen}</span>'
        '</div></div>'
        '</div>'
    )
    st.markdown(hasil_html, unsafe_allow_html=True)

    # Kontribusi faktor harga
    try:
        coefs = pipeline.named_steps["model"].coef_
        feature_names = pipeline.named_steps["preprocessor"].get_feature_names_out()

        contribution = {}
        for feat_cat in feature_categorical:
            prefix = f"cat__{feat_cat}_"
            contribution[feat_cat] = sum(abs(coefs[i]) for i, name in enumerate(feature_names) if name.startswith(prefix))
        for feat_num in feature_numeric:
            prefix = f"num__{feat_num}"
            contribution[feat_num] = sum(abs(coefs[i]) for i, name in enumerate(feature_names) if name == prefix)

        total = sum(contribution.values())
        contribution_pct = {k: (v / total * 100) if total > 0 else 0 for k, v in contribution.items()}

        label_map = {
            "Teknik Pembuatan": "Teknik Pembatikan",
            "Kategori": "Lini Koleksi",
            "Jenis Pewarna": "Jenis Pewarnaan",
            "Jumlah_Size": "Variasi Ukuran",
            "Jumlah_Warna": "Variasi Warna",
        }

        with st.container(border=True):
            render_section_title(
                "Kontribusi Faktor",
                "Harga",
                "Bobot relatif setiap fitur pada keputusan model regresi."
            )

            contribution_sorted = sorted(contribution_pct.items(), key=lambda x: x[1], reverse=True)
            bars_html = ""
            for feat, pct in contribution_sorted:
                label = label_map.get(feat, feat)
                bars_html += (
                    '<div style="margin-bottom:14px;">'
                    '<div style="display:flex;justify-content:space-between;margin-bottom:6px;'
                    'font-family:\'DM Sans\',sans-serif;font-size:13px;">'
                    f'<span style="color:#1A2238;">{label}</span>'
                    f'<span style="color:#B86A4E;font-weight:600;">{pct:.0f}%</span>'
                    '</div>'
                    '<div style="height:6px;background:#F2EDE3;border-radius:3px;overflow:hidden;">'
                    f'<div style="height:100%;width:{pct}%;background:#B86A4E;'
                    'border-radius:3px;transition:width 0.6s ease;"></div>'
                    '</div></div>'
                )
            st.markdown(bars_html, unsafe_allow_html=True)
    except Exception as e:
        st.warning(f"Analisis kontribusi tidak tersedia: {str(e)[:100]}")

# =============================================================================
# PRODUK SERUPA - TIERED MATCHING (exact → partial → broad)
# =============================================================================
st.markdown('<div style="height:16px;"></div>', unsafe_allow_html=True)

# Tiered matching strategy agar selalu dapat 3 produk relevan
tier1 = df[(df["Kategori"] == kategori) & (df["Teknik Pembuatan"] == teknik) &
           (df["Jenis Pewarna"] == pewarna)]
tier2 = df[(df["Kategori"] == kategori) & (df["Teknik Pembuatan"] == teknik) &
           (~df["ID"].isin(tier1["ID"]))]
tier3 = df[(df["Kategori"] == kategori) & (~df["ID"].isin(tier1["ID"])) &
           (~df["ID"].isin(tier2["ID"]))]

# Gabungkan tier dengan label match level
def label_tier(tier_df, match_level):
    tmp = tier_df.copy()
    tmp["match_level"] = match_level
    return tmp

serupa_combined = pd.concat([
    label_tier(tier1, "Exact match (kategori + teknik + pewarna)"),
    label_tier(tier2, "Partial match (kategori + teknik)"),
    label_tier(tier3, "Partial match (kategori saja)"),
]).head(3)

with st.container(border=True):
    render_section_title(
        "Produk Serupa di",
        "Katalog",
        f"Referensi 3 produk katalog yang paling mirip dengan spesifikasi input "
        f"(Kategori: <strong>{kategori}</strong>, Teknik: <strong>{teknik}</strong>, "
        f"Pewarna: <strong>{pewarna}</strong>) untuk validasi harga pasar."
    )

    if len(serupa_combined) == 0:
        st.info("Belum ada produk dengan kategori yang sama di katalog.")
    else:
        # Render 3 produk sebagai grid cards horizontal dengan gambar
        for _, row in serupa_combined.iterrows():
            selisih = int(pred - row["Harga_Numerik"])
            selisih_color = "#5E7A3F" if selisih < 0 else "#B86A4E"
            selisih_sign = "+" if selisih > 0 else "-"

            # Match level badge color
            if "Exact" in row["match_level"]:
                badge_color = "#5E7A3F"
                badge_bg = "#F0F5E8"
            elif "teknik" in row["match_level"]:
                badge_color = "#2C4870"
                badge_bg = "#E8EDF5"
            else:
                badge_color = "#B86A4E"
                badge_bg = "#FDF2E6"

            # Ambil gambar produk
            img_url = get_image_base64(row["ID"], row["Kategori"])
            if img_url:
                img_html = (
                    f'<img src="{img_url}" style="width:72px;height:72px;'
                    'object-fit:cover;border-radius:8px;flex-shrink:0;" />'
                )
            else:
                img_html = (
                    '<div style="width:72px;height:72px;background:#F2EDE3;'
                    'border-radius:8px;display:flex;align-items:center;justify-content:center;'
                    f'color:#B86A4E;font-family:\'Instrument Serif\',serif;font-size:14px;'
                    f'flex-shrink:0;">{row["ID"]}</div>'
                )

            card_html = (
                '<div style="display:flex;gap:16px;align-items:center;'
                'padding:14px 16px;background:#FDFBF6;border:1px solid #EDE8DD;'
                'border-radius:10px;margin-bottom:10px;">'
                f'{img_html}'
                '<div style="flex:1;">'
                '<div style="display:flex;align-items:center;gap:8px;margin-bottom:4px;">'
                '<span style="font-family:\'Instrument Serif\',serif;font-size:17px;'
                f'color:#1A2238;">{row["Motif"]}</span>'
                f'<span style="background:{badge_bg};color:{badge_color};'
                'padding:2px 10px;border-radius:999px;font-family:\'DM Sans\',sans-serif;'
                f'font-size:10px;font-weight:600;">{row["match_level"]}</span>'
                '</div>'
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:12px;color:#6B6B6B;">'
                f'{row["Kategori"]} &middot; {row["Teknik Pembuatan"]} &middot; '
                f'Pewarna {row["Jenis Pewarna"]} &middot; {row["Bahan"]}</div>'
                '</div>'
                '<div style="text-align:right;">'
                '<div style="font-family:\'Instrument Serif\',serif;font-size:18px;'
                f'color:#1A2238;">{row["Harga_Format"]}</div>'
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;'
                f'color:{selisih_color};font-weight:500;margin-top:4px;">'
                f'Selisih: {selisih_sign}{format_rupiah(abs(selisih))}</div>'
                '</div>'
                '</div>'
            )
            st.markdown(card_html, unsafe_allow_html=True)

# =============================================================================
# DISCLAIMER MODEL
# =============================================================================
st.markdown('<div style="height:16px;"></div>', unsafe_allow_html=True)
disclaimer_html = (
    '<div style="padding:16px 20px;background:#FFF8EC;border-left:3px solid #C9A96B;'
    'border-radius:8px;font-family:\'DM Sans\',sans-serif;font-size:12px;color:#6B5533;">'
    '<strong style="color:#1A2238;">Keterbatasan Model:</strong> '
    f'Dataset latih hanya 33 produk, sehingga R&sup2; LOOCV {metrics["loocv_r2"]:.2f} '
    f'dan MAE {format_rupiah_short(int(metrics["loocv_mae"]))} masih bersifat MVP. '
    'Disarankan menambah data (target 100+ produk) dan fitur kontekstual '
    '(musim rilis, biaya produksi) untuk meningkatkan akurasi production.</div>'
)
st.markdown(disclaimer_html, unsafe_allow_html=True)
