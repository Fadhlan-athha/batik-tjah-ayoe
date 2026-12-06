import json
from datetime import datetime, timedelta, timezone
from pathlib import Path
from threading import Lock
from typing import Any

WIB = timezone(timedelta(hours=7))
DATA_FILE = Path(__file__).resolve().parents[2] / "data" / "orders.json"
_LOCK = Lock()


def _ensure_storage() -> None:
    DATA_FILE.parent.mkdir(parents=True, exist_ok=True)
    if not DATA_FILE.exists():
        DATA_FILE.write_text("[]", encoding="utf-8")


def list_orders() -> list[dict[str, Any]]:
    _ensure_storage()
    with _LOCK:
        try:
            raw = DATA_FILE.read_text(encoding="utf-8")
            orders = json.loads(raw)
            if not isinstance(orders, list):
                return []
        except (json.JSONDecodeError, OSError):
            return []
    return sorted(orders, key=lambda item: item.get("created_at", ""), reverse=True)


def create_order(payload: dict[str, Any]) -> dict[str, Any]:
    _ensure_storage()
    now_wib = datetime.now(WIB)

    with _LOCK:
        try:
            orders = json.loads(DATA_FILE.read_text(encoding="utf-8"))
            if not isinstance(orders, list):
                orders = []
        except (json.JSONDecodeError, OSError):
            orders = []

        # Hindari duplikasi jika order_number sudah tercatat
        existing = next(
            (o for o in orders if o.get("order_number") == payload.get("order_number")),
            None,
        )
        if existing:
            return existing

        items = payload.get("items", [])
        total_qty = sum(int(i.get("quantity", 1)) for i in items)

        record = {
            "order_number": payload.get("order_number"),
            "created_at": now_wib.isoformat(),
            "created_at_label": now_wib.strftime("%d %b %Y, %H:%M WIB"),
            "status": payload.get("status") or "Menunggu Verifikasi",
            "customer": payload.get("customer", {}),
            "items": items,
            "total_qty": total_qty,
            "payment_method": payload.get("payment_method", "-"),
            "shipping_option": payload.get("shipping_option", {}),
            "summary": payload.get("summary", {}),
            "grand_total": int(payload.get("grand_total", 0)),
        }

        orders.insert(0, record)
        DATA_FILE.write_text(
            json.dumps(orders, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        return record


def update_order_status(order_number: str, new_status: str) -> dict[str, Any] | None:
    _ensure_storage()
    with _LOCK:
        try:
            orders = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            return None

        updated = None
        for order in orders:
            if order.get("order_number") == order_number:
                order["status"] = new_status
                order["updated_at"] = datetime.now(WIB).isoformat()
                updated = order
                break

        if updated is not None:
            DATA_FILE.write_text(
                json.dumps(orders, ensure_ascii=False, indent=2),
                encoding="utf-8",
            )
        return updated


def delete_order(order_number: str) -> bool:
    _ensure_storage()
    with _LOCK:
        try:
            orders = json.loads(DATA_FILE.read_text(encoding="utf-8"))
        except (json.JSONDecodeError, OSError):
            return False

        filtered = [o for o in orders if o.get("order_number") != order_number]
        if len(filtered) == len(orders):
            return False

        DATA_FILE.write_text(
            json.dumps(filtered, ensure_ascii=False, indent=2),
            encoding="utf-8",
        )
        return True