"""
Autentikasi Admin Studio Batik Tjah Ayoe.
"""
import streamlit as st


def _get_credentials() -> tuple[str, str]:
    try:
        username = st.secrets.get("ADMIN_USERNAME", "admin")
        password = st.secrets.get("ADMIN_PASSWORD", "asah2026")
        return str(username), str(password)
    except Exception:
        return "admin", "asah2026"


def check_authentication() -> bool:
    if st.session_state.get("authenticated", False):
        if st.query_params.get("auth") != "1":
            st.query_params["auth"] = "1"
        return True

    if st.query_params.get("auth") == "1":
        st.session_state["authenticated"] = True
        return True

    return False


def logout() -> None:
    st.session_state["authenticated"] = False
    st.query_params.clear()
    st.rerun()


def login_form() -> None:
    st.markdown(
        """
        <style>
            section[data-testid="stSidebar"],
            [data-testid="stSidebar"],
            [data-testid="stSidebarNav"],
            [data-testid="stSidebarCollapseButton"],
            [data-testid="stExpandSidebarButton"],
            [data-testid="collapsedControl"] {
                display: none !important;
            }
            .block-container {
                max-width: 100% !important;
                padding-top: 3.5rem !important;
            }
        </style>
        """,
        unsafe_allow_html=True,
    )

    _, col_center, _ = st.columns([1.15, 1.3, 1.15])

    with col_center:
        st.markdown(
            """
            <div style="text-align:center; margin-bottom:28px;">
                <div style="font-family:'Instrument Serif', serif; font-size:44px; color:#1A2238; line-height:1.1;">
                    Tjah Ayoe
                </div>
                <div style="font-family:'DM Sans', sans-serif; font-size:11px; color:#B86A4E; letter-spacing:0.24em; text-transform:uppercase; margin-top:6px; font-weight:500;">
                    ADMIN STUDIO
                </div>
                <div style="font-family:'Instrument Serif', serif; font-style:italic; font-size:28px; color:#1A2238; margin-top:24px;">
                    Masuk ke dashboard
                </div>
                <p style="font-family:'DM Sans', sans-serif; font-size:13px; color:#6B6B6B; margin-top:8px; line-height:1.5;">
                    Khusus admin Batik Tjah Ayoe untuk memantau katalog, performa, dan prediksi harga.
                </p>
            </div>
            """,
            unsafe_allow_html=True,
        )

        with st.form("bta_login_form", border=True):
            username_input = st.text_input(
                "Username",
                placeholder="Masukkan username admin",
            )
            password_input = st.text_input(
                "Password",
                type="password",
                placeholder="Masukkan password",
            )
            st.markdown('<div style="height:6px;"></div>', unsafe_allow_html=True)
            submitted = st.form_submit_button(
                "Masuk ke Dashboard",
                use_container_width=True,
            )

            if submitted:
                valid_user, valid_pass = _get_credentials()
                if (
                    username_input.strip() == valid_user
                    and password_input == valid_pass
                ):
                    st.session_state["authenticated"] = True
                    st.query_params["auth"] = "1"
                    st.rerun()
                else:
                    st.error("Username atau password tidak sesuai.")