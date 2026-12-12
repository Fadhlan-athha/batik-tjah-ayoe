"""
Halaman Katalog Produk - Tabel interaktif 33 produk dengan thumbnail gambar.
"""
import streamlit as st

from utils.auth import check_authentication, login_form
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb
from utils.data_loader import generate_dummy_metrics, get_image_base64
from utils.components import render_page_header

st.set_page_config(page_title="Katalog Produk - Tjah Ayoe", page_icon="◱", layout="wide")
apply_bta_theme()

if not check_authentication():
    login_form()
    st.stop()

render_sidebar(current_page="katalog")

render_breadcrumb("KATALOG REFERENSI", "Katalog Produk")
render_page_header(
    title_normal="Katalog",
    title_italic="produk",
    subtitle="Tabel referensi 33 produk aktif dengan pencarian, filter kategori, teknik pembuatan, dan pengurutan harga. Dipakai untuk eksplorasi karakteristik portofolio, bukan untuk manajemen stok operasional."
)

df = generate_dummy_metrics()

# =============================================================================
# FILTER & SEARCH BAR
# =============================================================================
st.markdown(
    '<div style="background:#F2EDE3;border-radius:10px;padding:16px 20px;margin-bottom:16px;">',
    unsafe_allow_html=True
)

col_search, col_kat, col_teknik, col_sort = st.columns([3, 2, 2, 2])

with col_search:
    query = st.text_input("Pencarian", placeholder="Cari nama produk atau motif...", label_visibility="collapsed")

with col_kat:
    kategori_list = ["Semua Kategori"] + sorted(df["Kategori"].unique().tolist())
    kategori_sel = st.selectbox("Kategori", kategori_list, label_visibility="collapsed")

with col_teknik:
    teknik_list = ["Semua Teknik"] + sorted(df["Teknik Pembuatan"].unique().tolist())
    teknik_sel = st.selectbox("Teknik", teknik_list, label_visibility="collapsed")

with col_sort:
    sort_opt = st.selectbox(
        "Urutkan",
        ["Harga: Rendah ke Tinggi", "Harga: Tinggi ke Rendah", "Nama A-Z", "Stok Terendah"],
        label_visibility="collapsed"
    )

st.markdown('</div>', unsafe_allow_html=True)

# Apply filter
df_filtered = df.copy()
if query:
    mask = (
        df_filtered["Nama"].str.contains(query, case=False, na=False) |
        df_filtered["Motif"].str.contains(query, case=False, na=False) |
        df_filtered["Deskripsi"].str.contains(query, case=False, na=False)
    )
    df_filtered = df_filtered[mask]
if kategori_sel != "Semua Kategori":
    df_filtered = df_filtered[df_filtered["Kategori"] == kategori_sel]
if teknik_sel != "Semua Teknik":
    df_filtered = df_filtered[df_filtered["Teknik Pembuatan"] == teknik_sel]

sort_map = {
    "Harga: Rendah ke Tinggi": ("Harga_Numerik", True),
    "Harga: Tinggi ke Rendah": ("Harga_Numerik", False),
    "Nama A-Z": ("Nama", True),
    "Stok Terendah": ("Stok_Dummy", True),
}
sort_col, sort_asc = sort_map[sort_opt]
df_filtered = df_filtered.sort_values(sort_col, ascending=sort_asc)

# Count + Export
col_count, col_btn = st.columns([3, 1])
with col_count:
    count_html = (
        '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;'
        'color:#6B6B6B;padding-top:6px;">'
        f'Menampilkan <strong style="color:#1A2238;">{len(df_filtered)} produk</strong> '
        f'dari total {len(df)} produk aktif.</div>'
    )
    st.markdown(count_html, unsafe_allow_html=True)

with col_btn:
    export_df = df_filtered[[
        "ID", "Nama", "Kategori", "Teknik Pembuatan", "Motif", "Bahan",
        "Jenis Pewarna", "Warna", "Size", "Harga_Format", "Stok_Dummy", "Status_Stok"
    ]].rename(columns={
        "Harga_Format": "Harga",
        "Stok_Dummy": "Stok (Dummy)",
        "Status_Stok": "Status"
    })
    csv_bytes = export_df.to_csv(index=False).encode("utf-8")
    st.download_button(
        "Export CSV Katalog",
        data=csv_bytes,
        file_name="katalog_batik_tjah_ayoe.csv",
        mime="text/csv",
        use_container_width=True
    )

st.markdown('<div style="height:12px;"></div>', unsafe_allow_html=True)

# =============================================================================
# RENDER TABLE dengan thumbnail GAMBAR
# =============================================================================
def status_badge(status: str) -> str:
    if status == "Tersedia":
        return ('<span style="color:#5E7A3F;background:#F0F5E8;border:1px solid #5E7A3F;'
                'padding:3px 10px;border-radius:999px;font-size:11px;font-weight:500;">Tersedia</span>')
    elif status == "Terbatas":
        return ('<span style="color:#B86A4E;background:#FDF2E6;border:1px solid #B86A4E;'
                'padding:3px 10px;border-radius:999px;font-size:11px;font-weight:500;">Terbatas</span>')
    else:
        return ('<span style="color:#A74E5F;background:#FBE8EC;border:1px solid #A74E5F;'
                'padding:3px 10px;border-radius:999px;font-size:11px;font-weight:500;">Stok Tipis</span>')


if len(df_filtered) == 0:
    st.info("Tidak ada produk yang cocok dengan filter. Coba ubah kata kunci atau reset filter.")
else:
    # Build table HTML dengan kolom gambar sebagai thumbnail
    table_parts = []
    table_parts.append(
        '<style>.bta-catalog-table tbody tr:hover { background:#FDFBF6; cursor:pointer; }</style>'
    )
    table_parts.append(
        '<div style="background:#FFFFFF;border:1px solid #EDE8DD;border-radius:10px;overflow:hidden;">'
    )
    table_parts.append(
        '<table class="bta-catalog-table" style="width:100%;border-collapse:collapse;">'
    )

    # Table header
    table_parts.append('<thead style="background:#F2EDE3;"><tr>')
    headers = [
        ("Foto", "center", 72),
        ("Produk", "left", None),
        ("Kategori", "left", None),
        ("Motif", "left", None),
        ("Teknik", "left", None),
    ]
    for name, align, width in headers:
        w = f"width:{width}px;" if width else ""
        table_parts.append(
            f'<th style="padding:14px 16px;text-align:{align};{w}'
            'font-family:\'DM Sans\',sans-serif;font-size:11px;color:#6B6B6B;'
            f'text-transform:uppercase;letter-spacing:0.1em;">{name}</th>'
        )
    table_parts.append(
        '<th style="padding:14px 16px;text-align:right;font-family:\'DM Sans\',sans-serif;'
        'font-size:11px;color:#6B6B6B;text-transform:uppercase;letter-spacing:0.1em;">Harga</th>'
    )
    table_parts.append(
        '<th style="padding:14px 16px;text-align:center;font-family:\'DM Sans\',sans-serif;'
        'font-size:11px;color:#6B6B6B;text-transform:uppercase;letter-spacing:0.1em;">Stok (Dummy)</th>'
    )
    table_parts.append(
        '<th style="padding:14px 16px;text-align:center;font-family:\'DM Sans\',sans-serif;'
        'font-size:11px;color:#6B6B6B;text-transform:uppercase;letter-spacing:0.1em;">Status</th>'
    )
    table_parts.append('</tr></thead>')

    # Table body
    table_parts.append('<tbody>')
    for _, row in df_filtered.iterrows():
        nama_pendek = row["Nama"].split(" - ")[-1] if " - " in row["Nama"] else row["Nama"]
        if len(nama_pendek) > 48:
            nama_pendek = nama_pendek[:46] + "..."
        stok_color = "#A74E5F" if row["Stok_Dummy"] < 5 else "#1A2238"

        # Ambil gambar sebagai base64 data URL
        img_url = get_image_base64(row["ID"], row["Kategori"])
        if img_url:
            img_cell = (
                f'<img src="{img_url}" style="width:56px;height:56px;object-fit:cover;'
                'border-radius:6px;display:block;margin:auto;" />'
            )
        else:
            img_cell = (
                '<div style="width:56px;height:56px;background:#F2EDE3;border-radius:6px;'
                'display:flex;align-items:center;justify-content:center;margin:auto;'
                'font-family:\'Instrument Serif\',serif;font-size:10px;color:#B86A4E;">'
                f'{row["ID"]}</div>'
            )

        table_parts.append('<tr style="border-bottom:1px solid #EDE8DD;transition:background 0.15s ease;">')
        table_parts.append(f'<td style="padding:10px 16px;text-align:center;">{img_cell}</td>')
        table_parts.append(
            '<td style="padding:14px 16px;font-family:\'DM Sans\',sans-serif;'
            f'font-size:13px;color:#1A2238;font-weight:500;">{nama_pendek}</td>'
        )
        table_parts.append(
            '<td style="padding:14px 16px;font-family:\'DM Sans\',sans-serif;'
            f'font-size:12px;color:#6B6B6B;">{row["Kategori"]}</td>'
        )
        table_parts.append(
            '<td style="padding:14px 16px;font-family:\'DM Sans\',sans-serif;'
            f'font-size:12px;color:#6B6B6B;">{row["Motif"]}</td>'
        )
        table_parts.append(
            '<td style="padding:14px 16px;font-family:\'DM Sans\',sans-serif;'
            f'font-size:12px;color:#6B6B6B;">{row["Teknik Pembuatan"]}</td>'
        )
        table_parts.append(
            '<td style="padding:14px 16px;font-family:\'Instrument Serif\',serif;'
            f'font-size:15px;color:#1A2238;text-align:right;">{row["Harga_Format"]}</td>'
        )
        table_parts.append(
            '<td style="padding:14px 16px;font-family:\'DM Sans\',sans-serif;'
            f'font-size:13px;color:{stok_color};text-align:center;font-weight:500;">'
            f'{row["Stok_Dummy"]}</td>'
        )
        table_parts.append(
            f'<td style="padding:14px 16px;text-align:center;">{status_badge(row["Status_Stok"])}</td>'
        )
        table_parts.append('</tr>')

    table_parts.append('</tbody></table></div>')
    st.markdown(''.join(table_parts), unsafe_allow_html=True)

# Footer catatan
footer_html = (
    '<div style="margin-top:20px;padding:16px;background:#FFF8EC;'
    'border-radius:8px;border-left:3px solid #C9A96B;'
    'font-family:\'DM Sans\',sans-serif;font-size:12px;color:#6B5533;">'
    '<strong style="color:#1A2238;">Catatan:</strong> Kolom <em>Stok</em>, '
    '<em>Status</em>, dan <em>Rating</em> menggunakan data simulasi untuk '
    'keperluan prototipe. Angka produksi riil akan menggantikan data dummy ini '
    'setelah integrasi dengan sistem inventaris UMKM.</div>'
)
st.markdown(footer_html, unsafe_allow_html=True)
