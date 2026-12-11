"""
Price predictor service untuk Admin Dashboard.

Modul ini meng-encapsulate logika loading model Ridge Regression dari file
`.pkl` dan menghitung prediksi harga retail untuk SKU baru.

Dipanggil dari endpoint `POST /admin/predict-price` di `app/main.py`.

Model di-train dan di-pickle di notebook `Model_Prediksi_Harga.ipynb` dan
ditempatkan di `app/models/model_harga.pkl` saat server start.

CATATAN:
- Model Ridge Regression (alpha=10) dengan log-transform target
- Feature categorical: Kategori, Teknik Pembuatan, Jenis Pewarna
- Feature numeric: Jumlah_Size, Jumlah_Warna
- Metrik LOOCV: R2=0.166, MAE=Rp 176.621, MAPE=17.8% (status underfit MVP)

PENTING: Service ini SAMA SEKALI TIDAK MENGUBAH chatbot engine, RAG service,
catalog service, atau order store yang sudah ada. Service ini di-import di
`main.py` sebagai additive-only module.
"""
from functools import lru_cache
from pathlib import Path
from typing import Any

import numpy as np
import pandas as pd


# =============================================================================
# KONSTANTA PATH MODEL
# =============================================================================
# Path relatif terhadap root backend/ (resolved saat service di-load).
# Model .pkl di-copy dari dashboard/models/ saat pertama setup Admin Dashboard.
_MODEL_PATH = Path(__file__).resolve().parents[1] / "models" / "model_harga.pkl"


# =============================================================================
# SINGLETON MODEL LOADER
# =============================================================================
@lru_cache(maxsize=1)
def _load_bundle() -> dict[str, Any]:
    """
    Load model pickle sekali, cache di-memory.
    Dipanggil lazy di call pertama `predict_price`, bukan di import time,
    agar server tetap bisa start walaupun file .pkl belum ada.
    """
    import joblib
    if not _MODEL_PATH.exists():
        raise FileNotFoundError(
            f"Model Ridge Regression tidak ditemukan di {_MODEL_PATH}. "
            "Pastikan file model_harga.pkl sudah di-copy ke app/models/ "
            "sebelum memanggil endpoint /admin/predict-price."
        )
    return joblib.load(_MODEL_PATH)


def is_model_ready() -> bool:
    """Return True kalau file model ada dan bisa di-load."""
    if not _MODEL_PATH.exists():
        return False
    try:
        _load_bundle()
        return True
    except Exception:
        return False


def get_model_metadata() -> dict[str, Any]:
    """Return info ringkas tentang model (nama, metrik, feature values)."""
    bundle = _load_bundle()
    return {
        "best_model_name": bundle["best_model_name"],
        "metrics": {
            "loocv_r2": float(bundle["metrics"]["loocv_r2"]),
            "loocv_mae": float(bundle["metrics"]["loocv_mae"]),
            "loocv_rmse": float(bundle["metrics"]["loocv_rmse"]),
            "loocv_mape": float(bundle["metrics"]["loocv_mape"]),
        },
        "feature_values": {
            key: list(map(str, values))
            for key, values in bundle["feature_values"].items()
        },
    }


# =============================================================================
# PREDIKSI
# =============================================================================
def predict_price(
    kategori: str,
    teknik_pembuatan: str,
    jenis_pewarna: str,
    jumlah_size: int,
    jumlah_warna: int,
) -> dict[str, Any]:
    """
    Prediksi harga retail optimal untuk SKU baru.

    Pipeline:
    1. Load bundle (cache singleton)
    2. Build DataFrame 1-baris dari input user
    3. Prediksi log(harga) via pipeline
    4. Transform balik dengan np.expm1 untuk dapat Rupiah
    5. Hitung confidence range ±MAE
    6. Hitung kontribusi feature dari koef pipeline (absolute weight per group)

    Returns:
        dict dengan key:
            - predicted_price (int, Rupiah)
            - predicted_price_lower (int)
            - predicted_price_upper (int)
            - mae (float)
            - r2 (float)
            - model_name (str)
            - feature_contribution (dict feature_name -> pct 0-100)
    """
    bundle = _load_bundle()
    pipeline = bundle["pipeline"]
    feature_categorical = bundle["feature_categorical"]
    feature_numeric = bundle["feature_numeric"]
    metrics = bundle["metrics"]

    # Build input DataFrame 1 baris
    input_data = pd.DataFrame([{
        "Kategori": kategori,
        "Teknik Pembuatan": teknik_pembuatan,
        "Jenis Pewarna": jenis_pewarna,
        "Jumlah_Size": int(jumlah_size),
        "Jumlah_Warna": int(jumlah_warna),
    }])

    # Prediksi log-harga, lalu balikkan ke Rupiah
    pred_log = pipeline.predict(input_data)[0]
    pred = float(np.expm1(pred_log))

    # Confidence range ±MAE
    mae = float(metrics["loocv_mae"])
    pred_lower = max(0.0, pred - mae)
    pred_upper = pred + mae

    # Kontribusi feature dari Ridge coefficients
    feature_contribution = _compute_feature_contribution(
        pipeline, feature_categorical, feature_numeric
    )

    return {
        "predicted_price": int(round(pred)),
        "predicted_price_lower": int(round(pred_lower)),
        "predicted_price_upper": int(round(pred_upper)),
        "mae": mae,
        "r2": float(metrics["loocv_r2"]),
        "model_name": str(bundle["best_model_name"]),
        "feature_contribution": feature_contribution,
    }


def _compute_feature_contribution(
    pipeline,
    feature_categorical: list[str],
    feature_numeric: list[str],
) -> dict[str, float]:
    """
    Hitung kontribusi relatif tiap feature group berdasarkan |coef| Ridge.

    Categorical features di-expand jadi beberapa kolom via one-hot encoder,
    jadi kita jumlah absolut coef untuk tiap group.

    Returns:
        dict nama_feature -> persentase 0-100 (total 100%)
    """
    try:
        coefs = pipeline.named_steps["model"].coef_
        feature_names = pipeline.named_steps["preprocessor"].get_feature_names_out()

        contribution: dict[str, float] = {}

        # Categorical: sum |coef| untuk semua kolom yang dimulai dengan "cat__<name>_"
        for feat in feature_categorical:
            prefix = f"cat__{feat}_"
            contribution[feat] = float(sum(
                abs(coefs[i]) for i, name in enumerate(feature_names)
                if name.startswith(prefix)
            ))

        # Numeric: coef langsung
        for feat in feature_numeric:
            key = f"num__{feat}"
            contribution[feat] = float(sum(
                abs(coefs[i]) for i, name in enumerate(feature_names)
                if name == key
            ))

        # Normalisasi jadi persentase
        total = sum(contribution.values())
        if total <= 0:
            return {k: 0.0 for k in contribution}

        return {k: round(v / total * 100.0, 2) for k, v in contribution.items()}
    except Exception:
        # Kalau ada error di introspeksi pipeline, return dict kosong
        # agar endpoint tetap return prediksi utamanya
        return {}
