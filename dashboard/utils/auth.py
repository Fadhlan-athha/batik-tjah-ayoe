"""
Modul autentikasi sederhana untuk Dashboard Admin Batik Tjah Ayoe.
Credential hardcoded untuk MVP capstone (admin / bta2026).
"""
import streamlit as st

ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "asah2026"


def check_authentication():
    """Cek apakah user sudah login."""
    if "authenticated" not in st.session_state:
        st.session_state.authenticated = False
    return st.session_state.authenticated


def login_form():
    """Render form login editorial dengan branding BTA."""
    # Container terpusat
    col_left, col_center, col_right = st.columns([1, 2, 1])

    with col_center:
        # Logo brand BTA (flat HTML single-line)
        brand_html = (
            '<div style="text-align:center;padding:48px 0 24px 0;">'
            '<div style="font-family:\'Instrument Serif\',serif;font-size:48px;'
            'color:#1A2238;line-height:1;letter-spacing:-0.02em;">Tjah Ayoe</div>'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:11px;'
            'color:#B86A4E;letter-spacing:0.3em;text-transform:uppercase;'
            'margin-top:8px;">ADMIN STUDIO</div>'
            '</div>'
        )
        st.markdown(brand_html, unsafe_allow_html=True)

        # Heading login (flat HTML)
        heading_html = (
            '<div style="text-align:center;padding:0 0 32px 0;">'
            '<div style="font-family:\'Instrument Serif\',serif;font-size:32px;'
            'color:#1A2238;line-height:1.2;font-style:italic;">'
            'Masuk ke dashboard</div>'
            '<div style="font-family:\'DM Sans\',sans-serif;font-size:14px;'
            'color:#6B6B6B;margin-top:8px;">'
            'Khusus admin Batik Tjah Ayoe untuk memantau katalog, '
            'performa, dan prediksi harga.</div>'
            '</div>'
        )
        st.markdown(heading_html, unsafe_allow_html=True)

        # Form input Streamlit native
        with st.form("login_form", clear_on_submit=False):
            username = st.text_input(
                "Username",
                placeholder="Masukkan username admin",
                label_visibility="visible"
            )
            password = st.text_input(
                "Password",
                type="password",
                placeholder="Masukkan password",
                label_visibility="visible"
            )

            submitted = st.form_submit_button(
                "Masuk ke Dashboard",
                use_container_width=True,
                type="primary"
            )

            if submitted:
                if username == ADMIN_USERNAME and password == ADMIN_PASSWORD:
                    st.session_state.authenticated = True
                    st.session_state.admin_username = username
                    st.rerun()
                else:
                    st.error("Username atau password salah. Silakan coba lagi.")

        # Footer info credential (flat HTML)
        footer_html = (
            '<div style="text-align:center;margin-top:32px;padding:20px;'
            'background:#F2EDE3;border-radius:8px;'
            'font-family:\'DM Sans\',sans-serif;font-size:12px;color:#6B6B6B;">'
            '<strong style="color:#1A2238;">Demo Credential (Capstone Asah 2026)</strong><br>'
            'Username: <code style="background:#FFF;padding:2px 6px;border-radius:3px;">admin</code>'
            ' &middot; '
            'Password: <code style="background:#FFF;padding:2px 6px;border-radius:3px;">bta2026</code>'
            '</div>'
        )
        st.markdown(footer_html, unsafe_allow_html=True)


def logout():
    """Logout user dan clear session state."""
    st.session_state.authenticated = False
    if "admin_username" in st.session_state:
        del st.session_state.admin_username
    st.rerun()
