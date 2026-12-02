"""
Komponen reusable untuk Dashboard Admin Batik Tjah Ayoe.

PENTING: Streamlit markdown parser (CommonMark) akan keluar dari mode HTML saat
ketemu blank line, lalu line selanjutnya yang punya leading whitespace 4+ space
akan di-treat sebagai code block. Solusi: semua HTML dibangun sebagai single
flat string tanpa newline, dirender via helper `_render_html`.
"""
import re
import streamlit as st
from utils.theme import BTA_COLORS


def _render_html(html: str):
    """
    Render HTML ke Streamlit setelah collapse semua whitespace (newline + indent).
    Ini mencegah bug dimana HTML multi-line dengan indentasi malah muncul
    sebagai raw text karena parser markdown treat sebagai code block.
    """
    # Collapse semua sequence whitespace jadi single space
    # Safe untuk HTML karena spasi antar tag tidak signifikan
    cleaned = re.sub(r"\s+", " ", html).strip()
    st.markdown(cleaned, unsafe_allow_html=True)


def render_page_header(title_normal: str, title_italic: str, subtitle: str = None):
    """
    Render heading editorial dengan bagian italic serif untuk accent.
    Semua HTML dibangun sebagai satu string flat tanpa newline.
    """
    # Build HTML sebagai single string tanpa baris baru
    html = '<div style="margin-bottom: 32px;">'
    html += (
        '<h1 style="margin:0;font-family:\'Instrument Serif\',serif;'
        'font-size:48px;font-weight:400;color:#1A2238;line-height:1.1;'
        'letter-spacing:-0.02em;">'
        f'{title_normal} '
        '<span style="font-style:italic;color:#2C4870;">'
        f'{title_italic}</span></h1>'
    )
    if subtitle:
        html += (
            '<p style="margin:12px 0 0 0;font-family:\'DM Sans\',sans-serif;'
            'font-size:15px;color:#6B6B6B;max-width:720px;line-height:1.55;">'
            f'{subtitle}</p>'
        )
    html += '</div>'
    _render_html(html)


def render_kpi_card(label: str, value: str, subtitle: str = None,
                     icon: str = None, accent: str = None):
    """Render KPI card dengan styling editorial."""
    # Mapping warna accent untuk subtitle
    accent_colors = {
        "success": "#5E7A3F",
        "warning": "#B86A4E",
        "danger": "#A74E5F",
        "muted": "#8B8B8B",
    }
    sub_color = accent_colors.get(accent, "#8B8B8B")

    # Build card HTML flat
    html = (
        '<div style="background:#FFFFFF;border:1px solid #EDE8DD;'
        'border-radius:10px;padding:20px 24px;position:relative;'
        'transition:transform 0.2s ease,box-shadow 0.2s ease;height:100%;">'
    )
    # Icon kecil di pojok kanan atas (opsional)
    if icon:
        html += (
            '<div style="position:absolute;top:20px;right:24px;'
            f'color:#CFCFD8;font-size:18px;">{icon}</div>'
        )
    # Label uppercase
    html += (
        '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
        'font-weight:500;color:#6B6B6B;letter-spacing:0.15em;'
        'text-transform:uppercase;margin-bottom:12px;">'
        f'{label}</div>'
    )
    # Angka utama
    html += (
        '<div style="font-family:\'Instrument Serif\',serif;font-size:40px;'
        'font-weight:400;color:#1A2238;line-height:1;letter-spacing:-0.02em;">'
        f'{value}</div>'
    )
    # Subtitle (opsional)
    if subtitle:
        html += (
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:12px;'
            f'color:{sub_color};margin-top:10px;">{subtitle}</div>'
        )
    html += '</div>'
    _render_html(html)


def render_banner_dummy(message: str):
    """Render banner warning untuk halaman dengan data dummy."""
    html = (
        '<div style="background:linear-gradient(90deg,#FDF2E6 0%,#FAF4EA 100%);'
        'border-left:4px solid #B86A4E;padding:14px 20px;border-radius:6px;'
        'margin-bottom:24px;font-family:\'DM Sans\',sans-serif;'
        'font-size:13px;color:#6B4E32;">'
        f'<strong style="color:#1A2238;">Catatan:</strong> {message}</div>'
    )
    _render_html(html)


def render_section_title(title_normal: str, title_italic: str = "",
                          subtitle: str = None):
    """Render sub-section heading dalam card (lebih kecil dari page header)."""
    html = '<div style="margin-bottom:16px;">'
    html += (
        '<div style="font-family:\'Instrument Serif\',serif;font-size:26px;'
        'color:#1A2238;line-height:1.2;margin:0;">'
        f'{title_normal} '
        '<span style="font-style:italic;color:#2C4870;">'
        f'{title_italic}</span></div>'
    )
    if subtitle:
        html += (
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:13px;'
            'color:#6B6B6B;margin-top:6px;line-height:1.5;">'
            f'{subtitle}</div>'
        )
    html += '</div>'
    _render_html(html)


def get_plotly_layout_defaults():
    """
    Return dict konfigurasi default untuk plotly chart agar konsisten dengan tema BTA.
    Pakai sebagai: fig.update_layout(**get_plotly_layout_defaults())
    """
    return {
        "font": dict(family="DM Sans, sans-serif", size=12, color="#1A2238"),
        "paper_bgcolor": "#FFFFFF",
        "plot_bgcolor": "#FFFFFF",
        "margin": dict(l=40, r=20, t=40, b=40),
        "xaxis": dict(
            gridcolor="#EDE8DD",
            linecolor="#EDE8DD",
            tickfont=dict(size=11, color="#6B6B6B")
        ),
        "yaxis": dict(
            gridcolor="#EDE8DD",
            linecolor="#EDE8DD",
            tickfont=dict(size=11, color="#6B6B6B")
        ),
        "hoverlabel": dict(
            bgcolor="#1A2238",
            font=dict(family="DM Sans", color="#FFFFFF", size=12),
            bordercolor="#1A2238"
        ),
    }


def render_price_tier_color(price: int) -> str:
    """Return warna sesuai tier harga produk."""
    if price < 800_000:
        return "#5E7A3F"
    elif price <= 1_100_000:
        return "#2C4870"
    else:
        return "#B86A4E"


def render_price_tier_label(price: int) -> str:
    """Return label tier harga untuk display."""
    if price < 800_000:
        return "Entry"
    elif price <= 1_100_000:
        return "Core"
    else:
        return "Premium"


def render_card_wrapper_open():
    """Open div wrapper untuk card content."""
    st.markdown(
        '<div style="background:#FFFFFF;border:1px solid #EDE8DD;'
        'border-radius:10px;padding:24px;margin-bottom:20px;">',
        unsafe_allow_html=True
    )


def render_card_wrapper_close():
    """Close div wrapper untuk card content."""
    st.markdown('</div>', unsafe_allow_html=True)
