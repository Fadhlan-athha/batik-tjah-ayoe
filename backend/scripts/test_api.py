import json
import urllib.request
import urllib.error

BASE_URL = "http://127.0.0.1:8000"


def request_json(method: str, path: str, payload: dict | None = None) -> tuple[int, dict | list]:
    url = f"{BASE_URL}{path}"
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    headers = {"Content-Type": "application/json"} if payload is not None else {}
    req = urllib.request.Request(url, data=data, headers=headers, method=method)

    try:
        with urllib.request.urlopen(req, timeout=30.0) as resp:
            body = resp.read().decode("utf-8")
            return resp.status, json.loads(body)
    except urllib.error.HTTPError as e:
        body = e.read().decode("utf-8")
        raise RuntimeError(f"HTTP {e.code} pada {method} {path}: {body}") from e


def main():
    # 1. Uji Health Check
    status, health_data = request_json("GET", "/health")
    assert status == 200
    print("[PASS] GET /health ->", health_data)

    # 2. Uji Daftar Katalog (33 Produk)
    status, catalog_data = request_json("GET", "/catalog")
    assert status == 200
    print(f"[PASS] GET /catalog -> Total {len(catalog_data)} produk termuat")

    # 3. Uji Rekomendasi Produk Mirip (BQ-11)
    status, sim_data = request_json("GET", "/products/similar/ID011")
    assert status == 200
    print(f"[PASS] GET /products/similar/ID011 -> Ditemukan {len(sim_data)} alternatif mirip")

    # 4. Uji Chat Filter Budget (BQ-03)
    status, chat_filter_data = request_json(
        "POST",
        "/chat",
        {
            "message": "Ada atasan di bawah 700 ribu?",
            "history": [],
            "active_product_id": None,
        },
    )
    assert status == 200
    print(
        f"[PASS] POST /chat (BQ-03) -> detected_bq={chat_filter_data['detected_bq']}, "
        f"jumlah_produk={len(chat_filter_data['products'])}"
    )

    # 5. Uji Chat Out-of-Scope Guardrail (BQ-16)
    status, chat_oos_data = request_json(
        "POST",
        "/chat",
        {
            "message": "Apakah bisa kirim pesanan ke luar negeri?",
            "history": [],
            "active_product_id": None,
        },
    )
    assert status == 200
    assert chat_oos_data["is_abstain"] is True
    print(
        f"[PASS] POST /chat (BQ-16) -> detected_bq={chat_oos_data['detected_bq']}, "
        f"is_abstain={chat_oos_data['is_abstain']}"
    )


if __name__ == "__main__":
    main()