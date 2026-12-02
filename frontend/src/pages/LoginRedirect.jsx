import { useEffect } from "react";

export default function LoginRedirect() {
  useEffect(() => {
    // Ganti URL ini dengan URL Streamlit yang lu dapet dari step C
    window.location.href = "https://bta-dashboard-a26cs280.streamlit.app";
  }, []);

  return (
    <div
      style={{
        textAlign: "center",
        padding: "80px 20px",
        fontFamily: "Instrument Serif, serif",
        fontSize: "18px",
        color: "#1A2238",
      }}
    >
      Mengarahkan ke Dashboard Admin...
    </div>
  );
}
