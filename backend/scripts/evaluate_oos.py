import sys
import os
import json
import time
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models.schemas import ChatRequest
from app.services.chatbot_engine import ChatbotEngine


def main():
    with open("data/eval/oos_test_set.json", "r", encoding="utf-8") as f:
        oos_cases = json.load(f)

    engine = ChatbotEngine()
    passed_count = 0
    latencies = []
    rows_md = []

    print(f"Menjalankan pengujian {len(oos_cases)} pertanyaan Out-of-Scope (Side Quest)...\n")

    for idx, tc in enumerate(oos_cases, start=1):
        req = ChatRequest(message=tc["query"])
        t0 = time.perf_counter()
        res = engine.handle_chat(req)
        elapsed = time.perf_counter() - t0
        latencies.append(elapsed)

        is_polite_refusal = (
            res.is_abstain is True
            and res.detected_bq == "BQ-16"
            and "maaf" in res.reply.lower()
            and "6281 3961 0577" in res.reply
            and len(res.products) == 0
        )
        if is_polite_refusal:
            passed_count += 1

        status_label = "PASS (Ditolak Sopan)" if is_polite_refusal else "FAIL"
        print(f"[{idx:02d}/{len(oos_cases)}] {tc['id']} ({tc['kategori']}) | {status_label} | {elapsed:.2f}s")
        rows_md.append(
            f"| {tc['id']} | {tc['kategori']} | {tc['query']} | `{res.detected_bq}` | {status_label} | {elapsed:.2f}s |"
        )
        time.sleep(2.5)

    total = len(oos_cases)
    refusal_rate = round((passed_count / total) * 100, 2)
    avg_latency = round(sum(latencies) / total, 2)

    print(f"\nRingkasan OOS: {passed_count}/{total} berhasil ditolak dengan sopan ({refusal_rate}%) | Rata-rata latensi: {avg_latency}s")
    print("\n=== TABEL PENGUJIAN OUT-OF-SCOPE UNTUK README.md ===")
    print("| ID | Kategori Uji | Pertanyaan Out-of-Scope | Deteksi | Hasil Pengujian | Latensi |")
    print("| :--- | :--- | :--- | :---: | :---: | :---: |")
    for row in rows_md:
        print(row)


if __name__ == "__main__":
    main()