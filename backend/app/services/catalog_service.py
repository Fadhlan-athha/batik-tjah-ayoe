import os
import re
from typing import List, Optional
import pandas as pd
from app.core.config import settings
from app.models.schemas import ExtractedQuery, ProductCard


def _to_or_pattern(value: str) -> str:
    tokens = [
        re.escape(t.strip())
        for t in re.split(r"[,/|]|\batau\b", value, flags=re.IGNORECASE)
        if t.strip()
    ]
    return "|".join(tokens) if tokens else re.escape(value.strip())


class CatalogService:
    def __init__(self):
        self.df = pd.read_csv(settings.catalog_csv_path)
        self.sim_matrix: Optional[pd.DataFrame] = None
        if os.path.exists(settings.similarity_matrix_path):
            mat_df = pd.read_csv(settings.similarity_matrix_path)
            if "ID" in mat_df.columns:
                mat_df["ID"] = mat_df["ID"].astype(str).str.strip().str.upper()
                mat_df = mat_df.set_index("ID")
                mat_df.columns = [str(c).strip().upper() for c in mat_df.columns]
                self.sim_matrix = mat_df

    def _to_product_card(self, row: pd.Series, reason: Optional[str] = None) -> ProductCard:
        status_stok = (
            f"Pre-Order ({int(row['estimasi_po_hari'])} hari)"
            if row["is_preorder"]
            else "Ready Stock"
        )
        return ProductCard(
            id=str(row["ID"]),
            nama=str(row["nama_bersih"]),
            kategori=str(row["Kategori"]),
            jenis_produk=str(row["jenis_produk"]),
            harga=int(row["Harga"]),
            warna=str(row["Warna"]),
            bahan=str(row["Bahan"]),
            motif=str(row["Motif"]),
            size=str(row["list_size"]),
            status_stok=status_stok,
            stok=int(row["Stok"]),
            link=str(row["Link"]),
            alasan_rekomendasi=reason,
        )

    def build_rich_product_context(self, cards: List[ProductCard]) -> str:
        if not cards:
            return "Tidak ada produk terfilter spesifik."
        blocks = []
        for card in cards:
            match = self.df[self.df["ID"] == card.id]
            if match.empty:
                continue
            r = match.iloc[0]
            alasan_line = (
                f"\n  Alasan Rekomendasi: {card.alasan_rekomendasi}"
                if card.alasan_rekomendasi
                else ""
            )
            harga_fmt = f"Rp {int(r['Harga']):,}".replace(",", ".")
            blocks.append(
                f"- [{r['ID']}] {r['nama_bersih']} | Kategori: {r['Kategori']} ({r['jenis_produk']}) | "
                f"Harga: {harga_fmt}\n"
                f"  Bahan: {r['Bahan']} | Motif: {r['Motif']} ({r['kategori_motif']}) | Warna: {r['Warna']} ({r['nuansa_warna']})\n"
                f"  Teknik: {r['Teknik Pembuatan']} | Pewarna: {r['Jenis Pewarna']} | Koleksi: {r['koleksi']}\n"
                f"  Ukuran: {r['list_size']} | Status: {card.status_stok} | Cocok untuk: {r['occasion']}\n"
                f"  Deskripsi Resmi: {r['Deskripsi']}{alasan_line}"
            )
        return "\n".join(blocks)

    def resolve_product_id(
        self, query_ref: Optional[str], active_product_id: Optional[str] = None
    ) -> Optional[str]:
        if active_product_id and not query_ref:
            return active_product_id
        if not query_ref:
            return None

        ref = query_ref.strip().lower()
        exact_id = self.df[self.df["ID"].str.lower() == ref]
        if not exact_id.empty:
            return str(exact_id.iloc[0]["ID"])

        matched = self.df[self.df["Nama"].str.lower().str.contains(ref, regex=False)]
        if not matched.empty:
            return str(matched.iloc[0]["ID"])
        return active_product_id

    def filter_products(self, q: ExtractedQuery, limit: int = 5) -> List[ProductCard]:
        filtered = self.df.copy()

        if q.jenis_produk:
            pat = _to_or_pattern(q.jenis_produk)
            filtered = filtered[
                filtered["jenis_produk"].str.contains(pat, case=False, regex=True, na=False)
                | filtered["Kategori"].str.contains(pat, case=False, regex=True, na=False)
            ]
        if q.max_price is not None:
            filtered = filtered[filtered["Harga"] <= q.max_price]
        if q.min_price is not None:
            filtered = filtered[filtered["Harga"] >= q.min_price]
        if q.bahan:
            pat = _to_or_pattern(q.bahan)
            filtered = filtered[
                filtered["list_bahan"].str.contains(pat, case=False, regex=True, na=False)
            ]
        if q.motif:
            pat = _to_or_pattern(q.motif)
            filtered = filtered[
                filtered["Motif"].str.contains(pat, case=False, regex=True, na=False)
                | filtered["kategori_motif"].str.contains(pat, case=False, regex=True, na=False)
            ]
        if q.warna:
            pat = _to_or_pattern(q.warna)
            filtered = filtered[
                filtered["list_warna"].str.contains(pat, case=False, regex=True, na=False)
                | filtered["nuansa_warna"].str.contains(pat, case=False, regex=True, na=False)
            ]
        if q.occasion:
            pat = _to_or_pattern(q.occasion)
            filtered = filtered[
                filtered["occasion"].str.contains(pat, case=False, regex=True, na=False)
            ]
        if q.koleksi:
            pat = _to_or_pattern(q.koleksi)
            filtered = filtered[
                filtered["koleksi"].str.contains(pat, case=False, regex=True, na=False)
            ]
        if q.size:
            sz = q.size.strip().upper()
            if sz == "CUSTOM":
                filtered = filtered[filtered["bisa_custom_size"] == True]
            else:
                filtered = filtered[
                    filtered["list_size"]
                    .str.upper()
                    .str.contains(rf"\b{re.escape(sz)}\b", regex=True, na=False)
                    | filtered["list_size"].str.contains(
                        "Request by PO|Custom", case=False, na=False
                    )
                ]
        if q.only_ready_stock:
            filtered = filtered[filtered["is_preorder"] == False]

        if q.sort_price_asc:
            filtered = filtered.sort_values(by="Harga", ascending=True)
            return [self._to_product_card(row) for _, row in filtered.head(limit).iterrows()]

        if not q.jenis_produk and len(filtered) > limit:
            groups = [g for _, g in filtered.groupby("jenis_produk", sort=False)]
            diverse_rows = []
            idx = 0
            while len(diverse_rows) < limit:
                added = False
                for g in groups:
                    if idx < len(g):
                        diverse_rows.append(g.iloc[idx])
                        added = True
                        if len(diverse_rows) == limit:
                            break
                if not added:
                    break
                idx += 1
            return [self._to_product_card(row) for row in diverse_rows]

        return [self._to_product_card(row) for _, row in filtered.head(limit).iterrows()]

    def find_similar_products(
        self,
        target_id: str,
        max_price_override: Optional[int] = None,
        cheaper_only: bool = False,
        top_k: int = 4,
    ) -> List[ProductCard]:
        clean_target_id = target_id.strip().upper()
        target_rows = self.df[self.df["ID"].str.upper() == clean_target_id]
        if target_rows.empty:
            return []
        target = target_rows.iloc[0]
        target_price = int(target["Harga"])

        target_bahan = {b.strip().lower() for b in str(target["list_bahan"]).split(",")}
        target_motif_cat = {m.strip().lower() for m in str(target["kategori_motif"]).split(",")}
        target_warna = {w.strip().lower() for w in str(target["list_warna"]).split(",")}

        use_matrix = (
            self.sim_matrix is not None
            and clean_target_id in self.sim_matrix.index
        )

        scored = []
        for _, row in self.df.iterrows():
            pid = str(row["ID"]).strip().upper()
            if pid == clean_target_id:
                continue

            price = int(row["Harga"])
            if max_price_override is not None and price > max_price_override:
                continue
            if cheaper_only and price >= target_price:
                continue

            reasons = []

            if use_matrix and pid in self.sim_matrix.columns:
                base_sim = float(self.sim_matrix.loc[clean_target_id, pid])
                type_bonus = 0.50 if row["jenis_produk"] == target["jenis_produk"] else 0.0
                rank_score = base_sim + type_bonus

                sim_pct = min(100, round(base_sim * 100))
                reasons.append(f"kemiripan atribut {sim_pct}%")
                if row["jenis_produk"] == target["jenis_produk"]:
                    reasons.append(f"sama-sama model {row['jenis_produk']}")
            else:
                rank_score = 0.0
                if row["jenis_produk"] == target["jenis_produk"]:
                    rank_score += 0.30
                    reasons.append(f"sama-sama model {row['jenis_produk']}")
                elif row["Kategori"] == target["Kategori"]:
                    rank_score += 0.15
                    reasons.append(f"satu kategori ({row['Kategori']})")

                if target_price * 0.80 <= price <= target_price * 1.20:
                    rank_score += 0.25

            harga_fmt = f"Rp {price:,}".replace(",", ".")
            if price < target_price:
                reasons.append(f"lebih terjangkau ({harga_fmt})")
            elif price == target_price:
                reasons.append(f"harga sama ({harga_fmt})")

            row_bahan = {b.strip().lower() for b in str(row["list_bahan"]).split(",")}
            if target_bahan & row_bahan:
                if not use_matrix:
                    rank_score += 0.20
                reasons.append(f"bahan {row['Bahan']}")

            row_motif_cat = {m.strip().lower() for m in str(row["kategori_motif"]).split(",")}
            if str(row["Motif"]).lower() == str(target["Motif"]).lower():
                if not use_matrix:
                    rank_score += 0.15
                reasons.append(f"motif {row['Motif']}")
            elif target_motif_cat & row_motif_cat:
                if not use_matrix:
                    rank_score += 0.10

            row_warna = {w.strip().lower() for w in str(row["list_warna"]).split(",")}
            if target_warna & row_warna:
                if not use_matrix:
                    rank_score += 0.10

            if rank_score >= 0.40:
                raw_reason = ", ".join(reasons[:3])
                alasan_str = raw_reason[0].upper() + raw_reason[1:] if raw_reason else ""
                scored.append((rank_score, self._to_product_card(row, reason=alasan_str)))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [card for _, card in scored[:top_k]]