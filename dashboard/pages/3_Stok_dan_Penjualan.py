"""
Halaman Stok & Penjualan - Pemantauan Penjualan & Pesanan Pelanggan.
"""
from collections import Counter
import streamlit as st
import pandas as pd
import plotly.graph_objects as go

from utils.auth import check_authentication, login_form
from utils.theme import apply_bta_theme, render_sidebar, render_breadcrumb, BTA_CHART_PALETTE
from utils.data_loader import (
    format_rupiah,
    format_rupiah_short,
    fetch_live_orders,
    update_live_order_status,
    delete_live_order,
)
from utils.components import (
    render_page_header,
    render_section_title,
    get_plotly_layout_defaults,
    render_kpi_card,
)

st.set_page_config(page_title="Stok & Penjualan - Tjah Ayoe", page_icon="◈", layout="wide")
apply_bta_theme()

if not check_authentication():
    login_form()
    st.stop()

render_sidebar(current_page="stok")
render_breadcrumb("OPERASIONAL", "Stok & Penjualan")

render_page_header(
    title_normal="Penjualan &",
    title_italic="pesanan masuk",
    subtitle="Ringkasan transaksi pelanggan dan status pengiriman Batik Tjah Ayoe."
)


def render_sales_dashboard():
    live_payload = fetch_live_orders()
    orders = live_payload.get("orders", [])
    metrics = live_payload.get("metrics", {})

    # =========================================================================
    # 4 KPI RINGKASAN PENJUALAN
    # =========================================================================
    col_l1, col_l2, col_l3, col_l4 = st.columns(4, gap="medium")

    with col_l1:
        render_kpi_card(
            label="TOTAL PENDAPATAN",
            value=format_rupiah_short(int(metrics.get("total_revenue", 0))),
            subtitle="Dari pesanan aktif",
            accent="success"
        )

    with col_l2:
        render_kpi_card(
            label="TOTAL PESANAN",
            value=f"{int(metrics.get('total_orders', 0))} pesanan",
            subtitle="Transaksi masuk",
            accent="muted"
        )

    with col_l3:
        render_kpi_card(
            label="PRODUK TERJUAL",
            value=f"{int(metrics.get('total_items', 0))} pcs",
            subtitle="Total unit dipesan",
            accent="muted"
        )

    with col_l4:
        render_kpi_card(
            label="PERLU DIPROSES",
            value=f"{int(metrics.get('pending_orders', 0))} pesanan",
            subtitle="Menunggu verifikasi & kirim",
            accent="warning"
        )

    st.markdown('<div style="height:20px;"></div>', unsafe_allow_html=True)

    # =========================================================================
    # TABEL DAFTAR PESANAN PELANGGAN & KONTROL STATUS ADMIN
    # =========================================================================
    with st.container(border=True):
        render_section_title(
            "Daftar Pesanan",
            "Pelanggan",
            "Kelola status verifikasi dan pengiriman setiap transaksi."
        )

        if not orders:
            st.markdown(
                '<div style="padding:28px 20px;text-align:center;border:1px dashed #DED7C8;'
                'border-radius:8px;background:#FAF8F3;margin:8px 0;">'
                '<div style="font-family:\'Instrument Serif\',serif;font-size:20px;color:#1A2238;">'
                'Belum ada pesanan tercatat</div>'
                '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;color:#6B6B6B;margin-top:4px;">'
                'Transaksi baru dari halaman checkout akan otomatis tampil di tabel ini.</div>'
                '</div>',
                unsafe_allow_html=True,
            )
        else:
            col_f1, col_f2 = st.columns([1, 2])
            with col_f1:
                status_filter = st.selectbox(
                    "Filter Status Pesanan",
                    ["Semua", "Menunggu Verifikasi", "Diproses", "Dikirim", "Selesai", "Dibatalkan"],
                    key="orders_status_filter",
                )
            with col_f2:
                search_query = st.text_input(
                    "Cari No. Pesanan, Pembeli, Kota, atau Produk",
                    placeholder="Ketik kata kunci pencarian...",
                    key="orders_search_query",
                ).strip().lower()

            filtered_orders = []
            for o in orders:
                if status_filter != "Semua" and o.get("status") != status_filter:
                    continue
                cust = o.get("customer", {})
                full_name = f"{cust.get('firstName', '')} {cust.get('lastName', '')}".strip()
                items_text = " ".join(str(it.get("name", "")) for it in o.get("items", []))
                haystack = (
                    f"{o.get('order_number', '')} {full_name} {cust.get('city', '')} "
                    f"{o.get('payment_method', '')} {items_text}"
                ).lower()
                if search_query and search_query not in haystack:
                    continue
                filtered_orders.append(o)

            rows = []
            for o in filtered_orders:
                cust = o.get("customer", {})
                full_name = f"{cust.get('firstName', '')} {cust.get('lastName', '')}".strip() or "-"
                items_summary = ", ".join(
                    f"{it.get('name')} ({it.get('color')}, {it.get('size')}) ×{it.get('quantity')}"
                    for it in o.get("items", [])
                )
                ship_name = o.get("shipping_option", {}).get("name", "-")
                rows.append({
                    "No. Pesanan": o.get("order_number", "-"),
                    "Waktu Checkout": o.get("created_at_label", o.get("created_at", "-")),
                    "Pembeli": f"{full_name} ({cust.get('phone', '-')})",
                    "Alamat & Kota": f"{cust.get('address', '-')}, {cust.get('city', '-')}",
                    "Produk Dibeli": items_summary,
                    "Qty": int(o.get("total_qty", 0)),
                    "Pembayaran & Kurir": f"{o.get('payment_method', '-')} · {ship_name}",
                    "Total Bayar": format_rupiah(int(o.get("grand_total", 0))),
                    "Status": o.get("status", "Menunggu Verifikasi"),
                })

            if rows:
                st.dataframe(
                    pd.DataFrame(rows),
                    use_container_width=True,
                    hide_index=True,
                )
            else:
                st.caption("Tidak ada pesanan yang sesuai dengan kriteria pencarian.")

            # Kontrol aksi admin untuk ubah status atau hapus pesanan
            st.markdown('<div style="height:12px;"></div>', unsafe_allow_html=True)
            order_numbers = [o.get("order_number") for o in orders if o.get("order_number")]
            if order_numbers:
                col_a1, col_a2, col_a3, col_a4 = st.columns([2, 2, 1, 1])
                with col_a1:
                    selected_order_no = st.selectbox(
                        "Pilih No. Pesanan",
                        order_numbers,
                        key="manage_order_select",
                    )
                current_order = next(
                    (o for o in orders if o.get("order_number") == selected_order_no), {}
                )
                status_options = [
                    "Menunggu Verifikasi",
                    "Diproses",
                    "Dikirim",
                    "Selesai",
                    "Dibatalkan",
                ]
                current_idx = (
                    status_options.index(current_order.get("status"))
                    if current_order.get("status") in status_options
                    else 0
                )
                with col_a2:
                    next_status = st.selectbox(
                        "Ubah Status Menjadi",
                        status_options,
                        index=current_idx,
                        key="manage_status_select",
                    )
                with col_a3:
                    st.markdown('<div style="height:28px;"></div>', unsafe_allow_html=True)
                    if st.button("Simpan Status", type="primary", use_container_width=True):
                        if update_live_order_status(selected_order_no, next_status):
                            st.rerun()
                with col_a4:
                    st.markdown('<div style="height:28px;"></div>', unsafe_allow_html=True)
                    if st.button("Hapus Pesanan", use_container_width=True):
                        if delete_live_order(selected_order_no):
                            st.rerun()

    # =========================================================================
    # GRAFIK RINGKASAN PENJUALAN (MUNCUL OTOMATIS SAAT ADA PESANAN AKTIF)
    # =========================================================================
    active_orders = [o for o in orders if o.get("status") != "Dibatalkan"]
    if active_orders:
        st.markdown('<div style="height:20px;"></div>', unsafe_allow_html=True)
        col_c1, col_c2 = st.columns([3, 2], gap="medium")

        with col_c1:
            with st.container(border=True):
                render_section_title(
                    "Produk",
                    "Terlaris",
                    "Akumulasi kuantitas produk dari pesanan aktif."
                )
                product_counter = Counter()
                for o in active_orders:
                    for it in o.get("items", []):
                        product_counter[it.get("name", "Produk")] += int(it.get("quantity", 1))

                top_items = product_counter.most_common(8)[::-1]
                if top_items:
                    names = [item[0][:28] for item in top_items]
                    qtys = [item[1] for item in top_items]

                    fig_prod = go.Figure(data=[go.Bar(
                        y=names,
                        x=qtys,
                        orientation="h",
                        marker=dict(
                            color=[BTA_CHART_PALETTE[i % len(BTA_CHART_PALETTE)] for i in range(len(names))]
                        ),
                        text=[f"{q} pcs" for q in qtys],
                        textposition="outside",
                        textfont=dict(family="DM Sans", size=11, color="#1A2238"),
                        hovertemplate="<b>%{y}</b><br>Terjual: %{x} pcs<extra></extra>",
                    )])
                    layout_prod = {
                        **get_plotly_layout_defaults(),
                        "height": 320,
                        "showlegend": False,
                        "xaxis": dict(
                            gridcolor="#EDE8DD",
                            linecolor="#EDE8DD",
                            showticklabels=False,
                            range=[0, max(qtys) * 1.25],
                        ),
                        "yaxis": dict(
                            gridcolor="#FFFFFF",
                            linecolor="#FFFFFF",
                            tickfont=dict(size=11, color="#1A2238"),
                        ),
                        "margin": dict(l=20, r=55, t=10, b=20),
                    }
                    fig_prod.update_layout(**layout_prod)
                    st.plotly_chart(fig_prod, use_container_width=True, config={"displayModeBar": False})

        with col_c2:
            with st.container(border=True):
                render_section_title(
                    "Metode",
                    "Pembayaran",
                    "Distribusi pilihan pembayaran pelanggan."
                )
                pay_counter = Counter(o.get("payment_method", "-") for o in active_orders)
                pay_labels = list(pay_counter.keys())
                pay_values = list(pay_counter.values())

                fig_pay = go.Figure(data=[go.Pie(
                    labels=pay_labels,
                    values=pay_values,
                    hole=0.55,
                    marker=dict(colors=BTA_CHART_PALETTE[:len(pay_labels)]),
                    textinfo="label+value",
                    textfont=dict(family="DM Sans", size=11),
                    hovertemplate="<b>%{label}</b><br>Jumlah: %{value} pesanan<extra></extra>",
                )])
                layout_pay = {
                    **get_plotly_layout_defaults(),
                    "height": 320,
                    "showlegend": False,
                    "margin": dict(l=20, r=20, t=10, b=20),
                }
                fig_pay.update_layout(**layout_pay)
                st.plotly_chart(fig_pay, use_container_width=True, config={"displayModeBar": False})


_fragment = getattr(st, "fragment", None)
if _fragment is not None:
    _fragment(run_every=8)(render_sales_dashboard)()
else:
    render_sales_dashboard()