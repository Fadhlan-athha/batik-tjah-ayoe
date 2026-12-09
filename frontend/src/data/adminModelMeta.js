// Metadata model prediksi harga (feature values + metrics).
// FILE INI DI-GENERATE OTOMATIS oleh scripts/generate_admin_data.py.
// Dipakai buat dropdown form Prediksi dan badge R2/MAE di header.

export const MODEL_META = {
  "featureValues": {
    "Kategori": [
      "Atasan",
      "Atasan Batik",
      "Bawahan",
      "Outer Batik",
      "Set Pakaian Tradisional"
    ],
    "Teknik Pembuatan": [
      "Batik Cap",
      "Batik Kombinasi",
      "Batik Printing",
      "Opnaisel"
    ],
    "Jenis Pewarna": [
      "Alami",
      "Sintetis"
    ]
  },
  "metrics": {
    "loocv_r2": 0.1660108778184579,
    "loocv_mae": 176621.49220600273,
    "loocv_rmse": 230199.09398953177,
    "loocv_mape": 17.8227211293033,
    "best_model_name": "Ridge (alpha=10)"
  }
};

export default MODEL_META;
