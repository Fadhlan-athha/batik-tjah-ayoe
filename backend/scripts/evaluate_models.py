import sys
import os
import json
import time
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from app.models.schemas import ChatRequest
from app.services.chatbot_engine import ChatbotEngine, DEFAULT_FALLBACK_CHAIN


def run_benchmark(name: str, engine: ChatbotEngine, test_cases: list[dict], delay_sec: float = 4.5) -> dict:
    print(f"\nMenjalankan evaluasi: {name}...")
    correct_answers = 0
    correct_bq = 0
    latencies = []

    for idx, tc in enumerate(test_cases, start=1):
        req = ChatRequest(
            message=tc["query"],
            active_product_id=tc.get("active_product_id"),
        )
        t0 = time.perf_counter()
        res = engine.handle_chat(req)
        elapsed = time.perf_counter() - t0
        latencies.append(elapsed)

        reply_lower = res.reply.lower()
        kw_hit = all(kw.lower() in reply_lower for kw in tc["expected_keywords"])
        abstain_ok = (res.is_abstain == tc["expect_abstain"])

        passed = kw_hit and abstain_ok
        if passed:
            correct_answers += 1
        if res.detected_bq == tc["bq"]:
            correct_bq += 1

        status_icon = "PASS" if passed else "FAIL"
        print(f"  [{idx:02d}/{len(test_cases)}] {tc['bq']} | {status_icon} | {elapsed:.2f}s | {tc['query'][:45]}...")
        if idx < len(test_cases):
            time.sleep(delay_sec)

    total = len(test_cases)
    return {
        "Konfigurasi": name,
        "Akurasi Jawaban (%)": round((correct_answers / total) * 100, 2),
        "Akurasi Deteksi BQ (%)": round((correct_bq / total) * 100, 2) if engine.use_hybrid_filter else 0.0,
        "Rata-rata Latensi (detik)": round(sum(latencies) / total, 2),
    }


def main():
    with open("data/eval/golden_test_set.json", "r", encoding="utf-8") as f:
        test_cases = json.load(f)

    # Konfigurasi A: Baseline Pure Semantic RAG (tanpa structured filter)
    baseline_engine = ChatbotEngine(
        chat_model="gemini-3.5-flash-lite",
        fallback_models=DEFAULT_FALLBACK_CHAIN,
        use_hybrid_filter=False,
    )

    # Konfigurasi B: Arsitektur Hybrid RAG + Weighted Similarity (Produksi)
    hybrid_engine = ChatbotEngine(
        extractor_model="gemini-3.5-flash-lite",
        chat_model="gemini-3.5-flash-lite",
        fallback_models=DEFAULT_FALLBACK_CHAIN,
        use_hybrid_filter=True,
    )

    res_a = run_benchmark("Konfigurasi A: Pure Semantic RAG", baseline_engine, test_cases, delay_sec=4.5)
    print("\nMenunggu 20 detik untuk reset kuota RPM sebelum Konfigurasi B...")
    time.sleep(20)
    res_b = run_benchmark("Konfigurasi B: Hybrid RAG + Filter", hybrid_engine, test_cases, delay_sec=6.0)

    print("\n=== HASIL BENCHMARK UNTUK TABEL README.md ===")
    print("| Konfigurasi Model | Akurasi Jawaban (%) | Akurasi Deteksi BQ (%) | Rata-rata Latensi (detik) |")
    print("| :--- | :---: | :---: | :---: |")
    for r in [res_a, res_b]:
        bq_col = f"{r['Akurasi Deteksi BQ (%)']}%" if r["Akurasi Deteksi BQ (%)"] > 0 else "N/A"
        print(f"| {r['Konfigurasi']} | {r['Akurasi Jawaban (%)']}% | {bq_col} | {r['Rata-rata Latensi (detik)']}s |")


if __name__ == "__main__":
    main()