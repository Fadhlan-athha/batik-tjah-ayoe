from typing import List, Optional
import pandas as pd
from app.core.config import settings
from app.models.schemas import ExtractedQuery, ProductCard


class CatalogService:
    def __init__(self):
        self.df = pd.read_csv(settings.catalog_csv_path)

    def _to_product_card(self, row: pd.Series, reason: Optional[str] = None) -> ProductCard:
        status_stok = f"Pre-Order ({int(row['estimasi_po_hari'])} hari)" if row["is_preorder"] else "Ready Stock"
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

    def resolve_product_id(self, query_ref: Optional[str], active_product_id: Optional[str] = None) -> Optional[str]:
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
            filtered = filtered[
                filtered["jenis_produk"].str.contains(q.jenis_produk, case=False, na=False)
                | filtered["Kategori"].str.contains(q.jenis_produk, case=False, na=False)
            ]
        if q.max_price is not None:
            filtered = filtered[filtered["Harga"] <= q.max_price]
        if q.min_price is not None:
            filtered = filtered[filtered["Harga"] >= q.min_price]
        if q.bahan:
            filtered = filtered[filtered["list_bahan"].str.contains(q.bahan, case=False, na=False)]
        if q.motif:
            filtered = filtered[
                filtered["Motif"].str.contains(q.motif, case=False, na=False)
                | filtered["kategori_motif"].str.contains(q.motif, case=False, na=False)
            ]
        if q.warna:
            filtered = filtered[
                filtered["list_warna"].str.contains(q.warna, case=False, na=False)
                | filtered["nuansa_warna"].str.contains(q.warna, case=False, na=False)
            ]
        if q.occasion:
            filtered = filtered[filtered["occasion"].str.contains(q.occasion, case=False, na=False)]
        if q.koleksi:
            filtered = filtered[filtered["koleksi"].str.contains(q.koleksi, case=False, na=False)]
        if q.size:
            sz = q.size.strip().upper()
            if sz == "CUSTOM":
                filtered = filtered[filtered["bisa_custom_size"] == True]
            else:
                filtered = filtered[
                    filtered["list_size"].str.upper().str.contains(rf"\b{sz}\b", regex=True, na=False)
                    | filtered["list_size"].str.contains("Request by PO|Custom", case=False, na=False)
                ]
        if q.only_ready_stock:
            filtered = filtered[filtered["is_preorder"] == False]

        if q.sort_price_asc:
            filtered = filtered.sort_values(by="Harga", ascending=True)
            return [self._to_product_card(row) for _, row in filtered.head(limit).iterrows()]

        # Round-robin per jenis_produk jika user tidak mengunci jenis tertentu (misal BQ-08 kondangan)
        # agar variasi Kebaya dan Set Kebaya & Rok sama-sama muncul di hasil teratas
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
        top_k: int = 4,
    ) -> List[ProductCard]:
        target_rows = self.df[self.df["ID"].str.upper() == target_id.upper()]
        if target_rows.empty:
            return []
        target = target_rows.iloc[0]

        ref_price = max_price_override if max_price_override else int(target["Harga"])
        min_p, max_p = ref_price * 0.80, ref_price * 1.20

        target_bahan = {b.strip().lower() for b in str(target["list_bahan"]).split(",")}
        target_motif_cat = {m.strip().lower() for m in str(target["kategori_motif"]).split(",")}
        target_warna = {w.strip().lower() for w in str(target["list_warna"]).split(",")}

        scored = []
        for _, row in self.df.iterrows():
            if row["ID"] == target["ID"]:
                continue

            score = 0.0
            reasons = []

            # 1. Kategori & Jenis Produk (30%)
            if row["jenis_produk"] == target["jenis_produk"]:
                score += 0.30
                reasons.append(f"sama-sama model {row['jenis_produk']}")
            elif row["Kategori"] == target["Kategori"]:
                score += 0.15
                reasons.append(f"satu kategori ({row['Kategori']})")

            # 2. Rentang Harga +-20% (25%)
            if min_p <= row["Harga"] <= max_p:
                diff_ratio = abs(row["Harga"] - ref_price) / ref_price
                score += 0.25 * (1 - (diff_ratio / 0.20) * 0.3)
                if row["Harga"] < target["Harga"]:
                    reasons.append(f"harga lebih terjangkau (Rp {int(row['Harga']):,})")
                elif row["Harga"] == target["Harga"]:
                    reasons.append(f"harga sama (Rp {int(row['Harga']):,})")
                else:
                    reasons.append(f"selisih harga masih dalam ±20% (Rp {int(row['Harga']):,})")

            # 3. Bahan (20%)
            row_bahan = {b.strip().lower() for b in str(row["list_bahan"]).split(",")}
            if target_bahan & row_bahan:
                score += 0.20
                reasons.append(f"bahan senada ({row['Bahan']})")

            # 4. Motif (15%)
            row_motif_cat = {m.strip().lower() for m in str(row["kategori_motif"]).split(",")}
            if str(row["Motif"]).lower() == str(target["Motif"]).lower():
                score += 0.15
                reasons.append(f"motif sama persis ({row['Motif']})")
            elif target_motif_cat & row_motif_cat:
                score += 0.10
                reasons.append(f"nuansa motif serupa ({row['Motif']})")

            # 5. Warna (10%)
            row_warna = {w.strip().lower() for w in str(row["list_warna"]).split(",")}
            if target_warna & row_warna:
                score += 0.10
                reasons.append(f"pilihan warna senada ({row['Warna']})")

            if score >= 0.45:
                alasan_str = ", ".join(reasons[:3]).capitalize()
                scored.append((score, self._to_product_card(row, reason=alasan_str)))

        scored.sort(key=lambda x: x[0], reverse=True)
        return [card for _, card in scored[:top_k]]