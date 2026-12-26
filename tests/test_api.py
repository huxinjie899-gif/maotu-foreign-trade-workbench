"""End-to-end HTTP/API tests for 贸途 · 外贸跟单工作台.

Run with the bundled Python:
    python -m unittest discover -s tests -v

Each test gets an isolated, freshly seeded SQLite database and a real server
process on an ephemeral localhost port.
"""

from __future__ import annotations

import json
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import time
import unittest
from datetime import date, timedelta
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

import mail_scenarios as mail_lab

ROOT = Path(__file__).resolve().parents[1]
SERVER = ROOT / "server.py"


def free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


class ServerProcess:
    def __init__(self, db_path: Path):
        self.db_path = db_path
        self.port = free_port()
        self.proc: subprocess.Popen | None = None

    @property
    def base(self) -> str:
        return f"http://127.0.0.1:{self.port}"

    def start(self) -> None:
        env = os.environ.copy()
        env["TRADE_DB"] = str(self.db_path)
        env["PYTHONUTF8"] = "1"
        creation = 0
        if os.name == "nt":
            creation = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        self.proc = subprocess.Popen(
            [sys.executable, str(SERVER), "--port", str(self.port)],
            cwd=str(ROOT), env=env, stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL, creationflags=creation,
        )
        deadline = time.time() + 12
        while time.time() < deadline:
            if self.proc.poll() is not None:
                raise RuntimeError("Server exited before becoming ready")
            try:
                with urlopen(self.base + "/api/health", timeout=0.5) as resp:
                    if resp.status == 200:
                        return
            except (URLError, HTTPError, OSError):
                time.sleep(0.08)
        raise RuntimeError("Server did not become ready in time")

    def stop(self) -> None:
        if self.proc is None:
            return
        if self.proc.poll() is None:
            self.proc.terminate()
            try:
                self.proc.wait(timeout=5)
            except subprocess.TimeoutExpired:
                self.proc.kill()
                self.proc.wait(timeout=5)
        self.proc = None


class ApiTestCase(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = Path(tempfile.mkdtemp(prefix="maotu-test-"))
        self.db_path = self.tmp / "test.db"
        self.server = ServerProcess(self.db_path)
        self.server.start()
        status, meta = self.api("GET", "/api/meta")
        self.assertEqual(status, 200)
        self.meta = meta
        self.today = date.fromisoformat(meta["today"])

    def tearDown(self) -> None:
        self.server.stop()
        shutil.rmtree(self.tmp, ignore_errors=True)

    # ---- helpers ------------------------------------------------------
    def api(self, method: str, path: str, body=None, headers=None):
        data = None
        hdrs = {"Accept": "application/json"}
        if headers:
            hdrs.update(headers)
        if body is not None:
            data = json.dumps(body).encode("utf-8")
            hdrs["Content-Type"] = "application/json"
        req = Request(self.server.base + path, data=data, method=method, headers=hdrs)
        try:
            with urlopen(req, timeout=6) as resp:
                raw = resp.read()
                status = resp.status
                ctype = resp.headers.get("Content-Type", "")
        except HTTPError as exc:
            raw = exc.read()
            status = exc.code
            ctype = exc.headers.get("Content-Type", "")
        if "application/json" in ctype:
            return status, json.loads(raw.decode("utf-8"))
        return status, raw.decode("utf-8", errors="replace")

    def day(self, offset: int) -> str:
        return (self.today + timedelta(days=offset)).isoformat()

    def assertError(self, status, data, expected_status=400, fragment=None):
        self.assertEqual(status, expected_status, data)
        self.assertIn("error", data)
        self.assertTrue(data["error"]["message"])
        if fragment:
            self.assertIn(fragment, data["error"]["message"])

    def make_customer(self, name="Test Imports Pte. Ltd.", country="新加坡", **overrides):
        payload = {
            "name": name, "country": country, "contact_name": "Test Contact",
            "email": "qa@example.com", "phone": "+65 5550 0100",
            "needs": "API 自动化测试客户：需要环保材质与英文包装。",
        }
        payload.update(overrides)
        status, data = self.api("POST", "/api/customers", payload)
        self.assertEqual(status, 201, data)
        return data["customer"]

    def make_order(self, customer_id, order_no="QA-0001", **overrides):
        payload = {
            "order_no": order_no, "customer_id": customer_id,
            "product_name": "测试环保旅行杯", "quantity": 1800,
            "amount": 18000, "stage": "confirmed",
            "expected_delivery_date": self.day(2), "deposit_amount": 5400,
        }
        payload.update(overrides)
        status, data = self.api("POST", "/api/orders", payload)
        self.assertEqual(status, 201, data)
        return data["order"]

    # ---- tests --------------------------------------------------------
    def test_01_seed_data_and_dashboard(self):
        status, html = self.api("GET", "/")
        self.assertEqual(status, 200)
        self.assertIn("贸途", html)
        self.assertIn("app.js", html)
        status, _ = self.api("GET", "/api/health")
        self.assertEqual(status, 200)

        self.assertRegex(self.meta["next_order_no"], r"^TD-\d{4}-045$")
        self.assertEqual(self.meta["today"], self.today.isoformat())

        status, d = self.api("GET", "/api/dashboard")
        self.assertEqual(status, 200)
        self.assertEqual(d["stats"], {
            "active_orders": 8, "completed_orders": 1, "total_orders": 9,
            "active_amount": 189920.0, "total_amount": 204120.0,
            "overdue_orders": 2, "due_today_orders": 0, "due_soon_orders": 3,
            "alert_total": 5,
        })
        self.assertEqual([(p["stage"], p["count"], p["amount"]) for p in d["pipeline"]], [
            ("inquiry", 1, 8640.0), ("quotation", 1, 17380.0),
            ("confirmed", 1, 21600.0), ("production", 3, 80500.0),
            ("shipping", 2, 61800.0),
        ])
        self.assertEqual(d["payment_summary"], {
            "contract_amount": 163900.0, "received_amount": 56550.0,
            "outstanding_amount": 107350.0, "overdue_outstanding": 19950.0,
            "collection_rate": 34.5, "counts": {"unpaid": 1, "partial": 3, "overdue": 1, "paid": 1},
            "receivable_orders": 6,
        })
        self.assertEqual(len(d["alert_preview"]), 4)
        self.assertEqual(len(d["upcoming_todos"]), 6)
        self.assertEqual(d["upcoming_todos"][0]["todo_state"], "overdue")
        self.assertEqual(d["upcoming_todos"][0]["next_todo"], "跟进预付款到账，并确认包装打样稿")
        self.assertEqual(len([t for t in d["upcoming_todos"] if t["todo_state"] == "upcoming"]), 5)

        status, alerts = self.api("GET", "/api/alerts")
        self.assertEqual(status, 200)
        self.assertEqual(alerts["summary"], {"overdue": 2, "due_today": 0, "due_soon": 3, "total": 5, "window_days": 7})
        self.assertEqual([(o["days_left"], o["delivery_state"], o["payment_status"]) for o in alerts["items"]], [
            (-4, "overdue", "partial"), (-2, "overdue", "paid"), (1, "due_soon", "partial"),
            (3, "due_soon", "partial"), (5, "due_soon", "overdue"),
        ])
        self.assertTrue(all(o["is_delivery_alert"] for o in alerts["items"]))

        status, customers = self.api("GET", "/api/customers")
        self.assertEqual(len(customers["items"]), 6)
        nordlicht = next(c for c in customers["items"] if c["name"] == "Nordlicht Home GmbH")
        self.assertEqual(nordlicht["order_count"], 2)
        self.assertEqual(nordlicht["active_order_count"], 2)
        self.assertEqual(nordlicht["total_amount"], 45880.0)
        self.assertEqual(nordlicht["pending_todos"], 1)
        status, detail = self.api("GET", f"/api/customers/{nordlicht['id']}")
        self.assertEqual(status, 200)
        self.assertEqual(detail["stats"], {
            "order_count": 2, "active_order_count": 2, "total_amount": 45880.0,
            "active_amount": 45880.0, "pending_todos": 1,
        })
        self.assertEqual(len(detail["orders"]), 2)
        self.assertEqual(len(detail["followups"]), 1)
        self.assertEqual(detail["followups"][0]["todo_state"], "upcoming")

        status, payments = self.api("GET", "/api/payments")
        self.assertEqual(len(payments["items"]), 7)
        self.assertEqual(payments["summary"]["outstanding_amount"], 107350.0)
        self.assertEqual(
            [o["payment_status"] for o in payments["items"]],
            ["overdue", "unpaid", "partial", "partial", "partial", "paid", "paid"],
        )

        status, logistics = self.api("GET", "/api/logistics")
        self.assertEqual(logistics["summary"], {
            "counts": {"not_shipped": 1, "booked": 3, "in_transit": 2, "customs": 0,
                       "out_for_delivery": 0, "signed": 1, "exception": 0},
            "pending": 1, "booked": 3, "in_transit": 2, "signed": 1, "exception": 0, "total": 7,
        })

        status, exc = self.api("GET", "/api/exceptions")
        self.assertEqual(exc["summary"], {"total": 5, "open": 3, "resolved": 2, "high_open": 2})
        self.assertEqual([e["status"] for e in exc["items"]], ["open", "open", "open", "resolved", "resolved"])

    def test_02_validation_and_guards(self):
        status, data = self.api("POST", "/api/customers", {"name": "No Contact Ltd", "country": "英国"})
        self.assertError(status, data, 400, "至少填写一项")
        status, data = self.api("POST", "/api/customers", {"name": "Bad Email", "country": "英国", "email": "not-an-email", "phone": "123"})
        self.assertError(status, data, 400, "邮箱格式")
        status, data = self.api("POST", "/api/customers", {"name": "", "country": "英国", "phone": "123"})
        self.assertError(status, data, 400, "客户名称")

        _, customers = self.api("GET", "/api/customers")
        cid = customers["items"][0]["id"]
        base = {
            "order_no": "QA-BAD-1", "customer_id": cid, "product_name": "校验测试",
            "quantity": 10, "amount": 100, "stage": "inquiry",
            "expected_delivery_date": self.day(10),
        }
        for field, value, fragment in [
            ("quantity", 0, "数量"), ("quantity", 1.5, "整数"), ("amount", 0, "订单金额"),
            ("expected_delivery_date", "2026-13-40", "预计交货日期"), ("stage", "unknown", "阶段"),
            ("order_no", "x", "订单编号"), ("customer_id", 999999, "客户不存在"),
        ]:
            status, data = self.api("POST", "/api/orders", {**base, field: value})
            self.assertError(status, data, 400, fragment)

        _, orders = self.api("GET", "/api/orders")
        seeded = next(o for o in orders["items"] if o["order_no"].endswith("-041"))
        status, data = self.api("POST", "/api/orders", {**base, "order_no": seeded["order_no"]})
        self.assertError(status, data, 409, "已存在")

        status, data = self.api("PATCH", f"/api/orders/{seeded['id']}/payment", {"deposit_amount": 999999})
        self.assertError(status, data, 400, "预付款金额不能高于")
        status, data = self.api("PATCH", f"/api/orders/{seeded['id']}/stage", {"stage": "lost"})
        self.assertError(status, data, 400, "阶段")
        status, data = self.api("PATCH", f"/api/orders/{seeded['id']}/logistics", {"shipping_method": "teleport"})
        self.assertError(status, data, 400, "运输方式")

        status, data = self.api("DELETE", f"/api/customers/{seeded['customer_id']}")
        self.assertError(status, data, 409, "关联")
        status, data = self.api("GET", "/api/orders/999999")
        self.assertError(status, data, 404)
        status, data = self.api("POST", "/api/followups", {
            "customer_id": customers["items"][0]["id"], "order_id": seeded["id"],
            "contact_time": self.today.isoformat() + "T10:00", "method": "email", "content": "wrong customer",
        })
        self.assertError(status, data, 400, "不属于所选客户")
        status, data = self.api("POST", "/api/exceptions", {
            "order_id": seeded["id"], "type": "delay", "severity": "high",
            "description": "测试无处理结果", "occurred_at": self.today.isoformat(), "status": "resolved",
        })
        self.assertError(status, data, 400, "处理结果")

    def test_03_customer_and_order_crud_with_dashboard_updates(self):
        customer = self.make_customer()
        self.assertEqual(customer["name"], "Test Imports Pte. Ltd.")
        other_id = customer["id"]
        status, data = self.api("PUT", f"/api/customers/{other_id}", {
            "name": "Test Imports Group", "country": "新加坡", "contact_name": "Updated Contact",
            "email": "updated@example.com", "phone": "+65 5550 0199", "needs": "更新后的客户需求。",
        })
        self.assertEqual(status, 200)
        self.assertEqual(data["customer"]["name"], "Test Imports Group")
        self.assertEqual(data["customer"]["contact_name"], "Updated Contact")

        new_no = self.meta["next_order_no"]
        order = self.make_order(other_id, order_no=new_no)
        self.assertEqual(order["order_no"], new_no)
        self.assertEqual(order["stage"], "confirmed")
        self.assertEqual(order["payment_status"], "unpaid")
        self.assertEqual(order["balance_amount"], 12600.0)
        self.assertEqual(order["outstanding_amount"], 18000.0)
        self.assertEqual(order["delivery_state"], "due_soon")
        self.assertEqual(order["days_left"], 2)
        self.assertEqual(order["shipping_method"], "undecided")
        self.assertEqual(order["logistics_status"], "not_shipped")
        self.assertFalse(order["is_completed"])

        status, meta_after = self.api("GET", "/api/meta")
        self.assertEqual(int(meta_after["next_order_no"].rsplit("-", 1)[1]), int(new_no.rsplit("-", 1)[1]) + 1)

        status, d = self.api("GET", "/api/dashboard")
        self.assertEqual(d["stats"]["active_orders"], 9)
        self.assertEqual(d["stats"]["active_amount"], 207920.0)
        self.assertEqual(d["stats"]["alert_total"], 6)
        # The agreed deposit has not been received yet, so the full order amount is outstanding.
        self.assertEqual(d["payment_summary"]["outstanding_amount"], 125350.0)
        self.assertEqual(d["payment_summary"]["counts"]["unpaid"], 2)
        self.assertEqual(d["pipeline"][2]["count"], 2)

        # Editing core fields keeps payment and logistics data intact.
        status, updated = self.api("PUT", f"/api/orders/{order['id']}", {
            "order_no": new_no, "customer_id": other_id, "product_name": "升级版测试环保旅行杯",
            "quantity": 2000, "amount": 19000, "stage": "production",
            "expected_delivery_date": self.day(6),
        })
        self.assertEqual(status, 200, updated)
        self.assertEqual(updated["order"]["amount"], 19000.0)
        self.assertEqual(updated["order"]["deposit_amount"], 5400.0)
        self.assertEqual(updated["order"]["stage"], "production")
        self.assertEqual(updated["order"]["balance_amount"], 13600.0)
        self.assertEqual(updated["order"]["payment_status"], "unpaid")

        status, data = self.api("PUT", f"/api/orders/{order['id']}", {
            "order_no": new_no, "customer_id": other_id, "product_name": "升级版测试环保旅行杯",
            "quantity": 2000, "amount": 1000, "stage": "production",
            "expected_delivery_date": self.day(6),
        })
        self.assertError(status, data, 409, "预付款")

        status, moved = self.api("PATCH", f"/api/orders/{order['id']}/stage", {"stage": "shipping"})
        self.assertEqual(status, 200)
        self.assertEqual(moved["order"]["stage"], "shipping")
        self.assertEqual(moved["order"]["is_completed"], False)

        status, detail = self.api("GET", f"/api/customers/{other_id}")
        self.assertEqual(detail["stats"]["order_count"], 1)
        self.assertEqual(detail["stats"]["active_order_count"], 1)
        self.assertEqual(detail["stats"]["total_amount"], 19000.0)
        self.assertEqual(detail["orders"][0]["product_name"], "升级版测试环保旅行杯")

        status, data = self.api("DELETE", f"/api/orders/{order['id']}")
        self.assertEqual(status, 200)
        self.assertEqual(data["deleted"], True)
        status, data = self.api("DELETE", f"/api/customers/{other_id}")
        self.assertEqual(status, 200)
        status, data = self.api("GET", f"/api/customers/{other_id}")
        self.assertError(status, data, 404)

    def test_04_payment_states_completion_and_reopen(self):
        customer = self.make_customer(name="Payment Flow Co.")
        baseline = self.api("GET", "/api/payments")[1]["summary"]
        order = self.make_order(customer["id"], order_no="PAY-FLOW-01", amount=10000, deposit_amount=3000, stage="shipping")
        oid = order["id"]

        # Overdue: deposit received, due date has passed.
        status, data = self.api("PATCH", f"/api/orders/{oid}/payment", {
            "deposit_amount": 3000, "deposit_paid": True, "balance_paid": False,
            "payment_due_date": self.day(-1),
        })
        self.assertEqual(status, 200, data)
        self.assertEqual(data["order"]["payment_status"], "overdue")
        self.assertEqual(data["order"]["received_amount"], 3000.0)
        self.assertEqual(data["order"]["outstanding_amount"], 7000.0)
        self.assertEqual(data["order"]["collection_rate"], 30.0)
        summary = self.api("GET", "/api/payments")[1]["summary"]
        self.assertEqual(summary["outstanding_amount"], baseline["outstanding_amount"] + 7000.0)
        self.assertEqual(summary["overdue_outstanding"], baseline["overdue_outstanding"] + 7000.0)
        self.assertEqual(summary["received_amount"], baseline["received_amount"] + 3000.0)
        self.assertEqual(summary["contract_amount"], baseline["contract_amount"] + 10000.0)

        # Unpaid: nothing received, due date still in the future.
        status, data = self.api("PATCH", f"/api/orders/{oid}/payment", {
            "deposit_paid": False, "balance_paid": False, "payment_due_date": self.day(5),
        })
        self.assertEqual(status, 200, data)
        self.assertEqual(data["order"]["payment_status"], "unpaid")
        self.assertEqual(data["order"]["received_amount"], 0.0)
        self.assertEqual(data["order"]["outstanding_amount"], 10000.0)

        # Partial: deposit received, balance still outstanding.
        status, data = self.api("PATCH", f"/api/orders/{oid}/payment", {"deposit_paid": True})
        self.assertEqual(status, 200, data)
        self.assertEqual(data["order"]["payment_status"], "partial")
        self.assertEqual(data["order"]["outstanding_amount"], 7000.0)

        # Completed orders cannot be closed before logistics is signed.
        status, data = self.api("PATCH", f"/api/orders/{oid}/completion", {"is_completed": True})
        self.assertError(status, data, 409, "全额")

        # Paid in full.
        status, data = self.api("PATCH", f"/api/orders/{oid}/payment", {"balance_paid": True})
        self.assertEqual(status, 200, data)
        self.assertEqual(data["order"]["payment_status"], "paid")
        self.assertEqual(data["order"]["outstanding_amount"], 0.0)
        status, data = self.api("PATCH", f"/api/orders/{oid}/completion", {"is_completed": True})
        self.assertError(status, data, 409, "签收")

        # Logistics signed -> completion allowed.
        status, data = self.api("PATCH", f"/api/orders/{oid}/logistics", {
            "shipping_method": "air_freight", "logistics_status": "signed",
            "ship_date": self.day(-3), "tracking_no": "QA-TRACK-0001",
        })
        self.assertEqual(status, 200, data)
        self.assertEqual(data["order"]["logistics_status"], "signed")
        status, data = self.api("PATCH", f"/api/orders/{oid}/completion", {"is_completed": True})
        self.assertEqual(status, 200, data)
        self.assertTrue(data["order"]["is_completed"])
        self.assertTrue(data["order"]["completed_at"])

        after = self.api("GET", "/api/dashboard")[1]
        self.assertEqual(after["stats"]["active_orders"], 8)
        self.assertEqual(after["stats"]["completed_orders"], 2)
        self.assertEqual(after["stats"]["alert_total"], 5)  # completed order leaves the alert list
        pay_after = self.api("GET", "/api/payments")[1]
        self.assertEqual(pay_after["summary"], baseline)
        self.assertEqual(next(o for o in pay_after["items"] if o["id"] == oid)["payment_status"], "paid")

        # Integrity guards on an archived order.
        status, data = self.api("PATCH", f"/api/orders/{oid}/payment", {"deposit_paid": False})
        self.assertError(status, data, 409, "已完成订单")
        status, data = self.api("PATCH", f"/api/orders/{oid}/logistics", {"logistics_status": "in_transit"})
        self.assertError(status, data, 409, "已完成订单")
        status, data = self.api("PUT", f"/api/orders/{oid}", {
            "order_no": "PAY-FLOW-01", "customer_id": customer["id"], "product_name": order["product_name"],
            "quantity": order["quantity"], "amount": 10000, "stage": "production",
            "expected_delivery_date": order["expected_delivery_date"],
        })
        self.assertError(status, data, 409, "已完成订单")

        # Reopen: returns to active views with paid status intact.
        status, data = self.api("PATCH", f"/api/orders/{oid}/completion", {"is_completed": False})
        self.assertEqual(status, 200, data)
        self.assertFalse(data["order"]["is_completed"])
        self.assertIsNone(data["order"]["completed_at"])
        self.assertEqual(data["order"]["payment_status"], "paid")
        reopened = self.api("GET", "/api/dashboard")[1]
        self.assertEqual(reopened["stats"]["active_orders"], 9)
        self.assertEqual(reopened["stats"]["completed_orders"], 1)
        self.assertEqual(reopened["stats"]["alert_total"], 6)
        alert_nos = [o["order_no"] for o in self.api("GET", "/api/alerts")[1]["items"]]
        self.assertIn("PAY-FLOW-01", alert_nos)

    def test_05_delivery_alert_boundaries(self):
        _, customers = self.api("GET", "/api/customers")
        cid = customers["items"][0]["id"]
        created = {}
        for i, offset in enumerate([-1, 0, 7, 8], start=1):
            no = f"ALERT-BND-{i:02d}"
            o = self.make_order(cid, order_no=no, stage="inquiry", expected_delivery_date=self.day(offset), deposit_amount=0)
            created[no] = o
            self.assertEqual(o["days_left"], offset)
        self.assertEqual(created["ALERT-BND-01"]["delivery_state"], "overdue")
        self.assertEqual(created["ALERT-BND-02"]["delivery_state"], "due_today")
        self.assertEqual(created["ALERT-BND-03"]["delivery_state"], "due_soon")
        self.assertEqual(created["ALERT-BND-04"]["delivery_state"], "normal")
        self.assertEqual([created[f"ALERT-BND-{i:02d}"]["is_delivery_alert"] for i in range(1, 5)], [True, True, True, False])

        alerts = self.api("GET", "/api/alerts")[1]
        self.assertEqual(alerts["summary"], {"overdue": 3, "due_today": 1, "due_soon": 4, "total": 8, "window_days": 7})
        alert_nos = [o["order_no"] for o in alerts["items"]]
        self.assertIn("ALERT-BND-01", alert_nos)
        self.assertIn("ALERT-BND-02", alert_nos)
        self.assertIn("ALERT-BND-03", alert_nos)
        self.assertNotIn("ALERT-BND-04", alert_nos)
        self.assertIn("due_today", [o["delivery_state"] for o in alerts["items"]])
        # The already delivered & completed seeded order never appears in alerts.
        self.assertFalse(any(o["is_completed"] for o in alerts["items"]))
        # Alerts are sorted ascending by days_left.
        days = [o["days_left"] for o in alerts["items"]]
        self.assertEqual(days, sorted(days))

    def test_06_followups_todos_and_delete(self):
        customer = self.make_customer(name="Followup Flow Ltd")
        cid = customer["id"]
        order = self.make_order(cid, order_no="FOLLOW-001")
        status, f1 = self.api("POST", "/api/followups", {
            "customer_id": cid, "order_id": order["id"],
            "contact_time": self.today.isoformat() + "T10:15", "method": "whatsapp",
            "content": "确认样品颜色，客户要求周五前寄出产前样。",
            "next_todo": "寄出产前样并附质检清单", "next_follow_date": self.day(-2),
        })
        self.assertEqual(status, 201, f1)
        self.assertFalse(f1["todo_done"])
        self.assertEqual(f1["todo_state"], "overdue")
        self.assertEqual(f1["order_no"], "FOLLOW-001")
        self.assertEqual(f1["customer_name"], "Followup Flow Ltd")
        fid = f1["id"]

        status, f2 = self.api("POST", "/api/followups", {
            "customer_id": cid, "contact_time": self.today.isoformat() + "T11:00",
            "method": "email", "content": "仅记录沟通，暂无待办。", "next_todo": "", "next_follow_date": self.day(2),
        })
        self.assertEqual(status, 201, f2)
        self.assertTrue(f2["todo_done"])
        self.assertEqual(f2["todo_state"], "none")
        self.assertIsNone(f2["next_follow_date"])

        d = self.api("GET", "/api/dashboard")[1]
        self.assertIn(fid, [t["id"] for t in d["upcoming_todos"]])
        self.assertEqual(d["upcoming_todos"][0]["id"], fid)  # overdue comes first
        detail = self.api("GET", f"/api/customers/{cid}")[1]
        self.assertEqual(detail["stats"]["pending_todos"], 1)
        self.assertEqual(len(detail["followups"]), 2)
        self.assertEqual(detail["followups"][0]["id"], f2["id"])  # newest contact first
        listed = next(c for c in self.api("GET", "/api/customers")[1]["items"] if c["id"] == cid)
        self.assertEqual(listed["pending_todos"], 1)
        self.assertEqual(listed["last_contact_time"], self.today.isoformat() + "T11:00")

        # Mark the overdue todo complete -> disappears from pending views.
        status, done = self.api("PATCH", f"/api/followups/{fid}/todo", {"todo_done": True})
        self.assertEqual(status, 200, done)
        self.assertTrue(done["todo_done"])
        self.assertEqual(done["todo_state"], "done")
        d = self.api("GET", "/api/dashboard")[1]
        self.assertNotIn(fid, [t["id"] for t in d["upcoming_todos"]])
        detail = self.api("GET", f"/api/customers/{cid}")[1]
        self.assertEqual(detail["stats"]["pending_todos"], 0)

        # Reopen todo by editing the follow-up and scheduling it for today.
        status, updated = self.api("PUT", f"/api/followups/{fid}", {
            "customer_id": cid, "order_id": order["id"],
            "contact_time": self.today.isoformat() + "T10:15", "method": "phone",
            "content": "电话确认：样品已备好，明天寄出。", "next_todo": "寄出产前样并附质检清单",
            "next_follow_date": self.day(0), "todo_done": False,
        })
        self.assertEqual(status, 200, updated)
        self.assertEqual(updated["todo_state"], "today")
        self.assertEqual(updated["method"], "phone")
        self.assertEqual(updated["content"], "电话确认：样品已备好，明天寄出。")

        status, data = self.api("PATCH", f"/api/followups/{fid}/todo", {"todo_done": True})
        self.assertEqual(status, 200)
        self.assertEqual(data["todo_state"], "done")

        status, data = self.api("DELETE", f"/api/followups/{fid}")
        self.assertEqual(status, 200)
        status, data = self.api("GET", f"/api/followups/{fid}")
        self.assertError(status, data, 404)
        status, data = self.api("POST", "/api/followups", {
            "customer_id": cid, "contact_time": "invalid", "method": "email", "content": "x",
        })
        self.assertError(status, data, 400, "沟通时间")
        status, data = self.api("PATCH", f"/api/followups/{f2['id']}/todo", {"todo_done": False})
        self.assertError(status, data, 400, "没有待办")

        # A lead with follow-ups but no orders can be deleted; follow-ups cascade.
        lead = self.make_customer(name="Lead Without Orders")
        _, lf = self.api("POST", "/api/followups", {
            "customer_id": lead["id"], "contact_time": self.today.isoformat() + "T09:00",
            "method": "email", "content": "首次开发信沟通。",
        })
        status, _ = self.api("DELETE", f"/api/customers/{lead['id']}")
        self.assertEqual(status, 200)
        status, data = self.api("GET", f"/api/followups/{lf['id']}")
        self.assertError(status, data, 404)

    def test_07_exception_lifecycle_and_cascade(self):
        customer = self.make_customer(name="Exception Flow Ltd")
        order = self.make_order(customer["id"], order_no="EXC-FLOW-01", stage="production")
        oid = order["id"]
        status, exc = self.api("POST", "/api/exceptions", {
            "order_id": oid, "type": "quality", "severity": "high",
            "description": "首批杯盖螺纹不匹配，需要全检返工。", "occurred_at": self.day(-1),
        })
        self.assertEqual(status, 201, exc)
        eid = exc["id"]
        self.assertEqual(exc["status"], "open")
        self.assertIsNone(exc["resolved_at"])
        self.assertEqual(exc["order_no"], "EXC-FLOW-01")
        self.assertEqual(exc["customer_name"], "Exception Flow Ltd")

        summary = self.api("GET", "/api/exceptions")[1]["summary"]
        self.assertEqual(summary, {"total": 6, "open": 4, "resolved": 2, "high_open": 3})
        detail = self.api("GET", f"/api/orders/{oid}")[1]
        self.assertEqual(len(detail["exceptions"]), 1)
        self.assertEqual(detail["exceptions"][0]["id"], eid)

        base_payload = {
            "order_id": oid, "type": "quality", "severity": "high",
            "description": "首批杯盖螺纹不匹配，需要全检返工。", "occurred_at": self.day(-1),
        }
        status, data = self.api("PUT", f"/api/exceptions/{eid}", {**base_payload, "status": "resolved", "resolution": "   "})
        self.assertError(status, data, 400, "处理结果")
        status, resolved = self.api("PUT", f"/api/exceptions/{eid}", {
            **base_payload, "status": "resolved", "resolution": "全检返工并更换 120 只杯盖，客户确认接受。",
        })
        self.assertEqual(status, 200, resolved)
        self.assertEqual(resolved["status"], "resolved")
        self.assertEqual(resolved["resolution"], "全检返工并更换 120 只杯盖，客户确认接受。")
        self.assertTrue(resolved["resolved_at"])
        summary = self.api("GET", "/api/exceptions")[1]["summary"]
        self.assertEqual(summary, {"total": 6, "open": 3, "resolved": 3, "high_open": 2})

        # Reopening clears the resolution timestamp.
        status, reopened = self.api("PUT", f"/api/exceptions/{eid}", {**base_payload, "status": "open", "resolution": ""})
        self.assertEqual(status, 200, reopened)
        self.assertEqual(reopened["status"], "open")
        self.assertIsNone(reopened["resolved_at"])
        self.assertEqual(reopened["resolution"], "")
        status, resolved = self.api("PUT", f"/api/exceptions/{eid}", {
            **base_payload, "status": "resolved", "resolution": "已更换问题杯盖并通过复检。",
        })
        self.assertEqual(status, 200)

        # Deleting an order removes its exceptions while keeping follow-ups unlinked.
        _, followup = self.api("POST", "/api/followups", {
            "customer_id": customer["id"], "order_id": oid,
            "contact_time": self.today.isoformat() + "T12:00", "method": "email",
            "content": "同步质量异常处理结果。",
        })
        status, _ = self.api("DELETE", f"/api/orders/{oid}")
        self.assertEqual(status, 200)
        status, data = self.api("GET", f"/api/exceptions/{eid}")
        self.assertError(status, data, 404)
        status, kept = self.api("GET", f"/api/followups/{followup['id']}")
        self.assertEqual(status, 200)
        self.assertIsNone(kept["order_id"])
        self.assertEqual(kept["content"], "同步质量异常处理结果。")
        summary = self.api("GET", "/api/exceptions")[1]["summary"]
        self.assertEqual(summary, {"total": 5, "open": 3, "resolved": 2, "high_open": 2})

    def test_08_persistence_across_restart(self):
        customer = self.make_customer(name="Persistent Buyer GmbH", country="德国")
        order = self.make_order(customer["id"], order_no="PERSIST-001", stage="production")
        status, followup = self.api("POST", "/api/followups", {
            "customer_id": customer["id"], "order_id": order["id"],
            "contact_time": self.today.isoformat() + "T15:30", "method": "meeting",
            "content": "确认大货生产排期。", "next_todo": "下周二确认验货时间", "next_follow_date": self.day(4),
        })
        self.assertEqual(status, 201)
        status, exception = self.api("POST", "/api/exceptions", {
            "order_id": order["id"], "type": "delay", "severity": "medium",
            "description": "包材到货延迟一天。", "occurred_at": self.day(0),
        })
        self.assertEqual(status, 201)

        self.server.stop()
        self.assertTrue(self.db_path.exists())
        self.server = ServerProcess(self.db_path)
        self.server.start()

        status, detail = self.api("GET", f"/api/customers/{customer['id']}")
        self.assertEqual(status, 200)
        self.assertEqual(detail["customer"]["name"], "Persistent Buyer GmbH")
        self.assertEqual(len(detail["orders"]), 1)
        self.assertEqual(detail["orders"][0]["order_no"], "PERSIST-001")
        status, kept = self.api("GET", f"/api/followups/{followup['id']}")
        self.assertEqual(status, 200)
        self.assertEqual(kept["next_todo"], "下周二确认验货时间")
        status, kept_exc = self.api("GET", f"/api/exceptions/{exception['id']}")
        self.assertEqual(status, 200)
        self.assertEqual(kept_exc["description"], "包材到货延迟一天。")

        # Restart must not reseed or overwrite user edits.
        _, d = self.api("GET", "/api/dashboard")
        self.assertEqual(d["stats"]["active_orders"], 9)
        self.assertEqual(len(self.api("GET", "/api/customers")[1]["items"]), 7)

    # ---- Mail Lab: zero-basis email practice --------------------------
    def _complete_guide(self, key: str) -> None:
        detail = self.api("GET", f"/api/practice/{key}")[1]
        last = len(detail["steps"]) - 1
        status, data = self.api("PUT", f"/api/practice/{key}/guide", {"step": last, "completed": True})
        self.assertEqual(status, 200, data)
        self.assertTrue(data["progress"]["guided_done"])

    def _complete_fill(self, key: str) -> None:
        scenario = mail_lab.SCENARIO_MAP[key]
        answers = {blank["id"]: blank["answer"] for blank in scenario["_fill_specs"]}
        status, data = self.api("POST", f"/api/practice/{key}/fill/check", {"answers": answers})
        self.assertEqual(status, 200, data)
        self.assertTrue(data["all_correct"])

    def test_09_mail_lab_catalog_and_stage_gating(self):
        status, overview = self.api("GET", "/api/practice")
        self.assertEqual(status, 200)
        self.assertEqual(len(overview["items"]), 8)
        self.assertEqual(overview["next_recommended"], "inquiry_quote")
        self.assertEqual(overview["stats"], {
            "total_scenarios": 8, "started_scenarios": 0, "guided_done_scenarios": 0,
            "fill_done_scenarios": 0, "submitted_scenarios": 0, "completed_scenarios": 0,
            "total_submissions": 0, "average_best_score": None,
        })
        self.assertEqual([i["progress"]["action_label"] for i in overview["items"]], ["开始带写"] * 8)
        self.assertEqual([i["level"] for i in overview["items"]].count("入门"), 5)
        self.assertEqual([i["level"] for i in overview["items"]].count("进阶"), 3)

        status, detail = self.api("GET", "/api/practice/inquiry_quote")
        self.assertEqual(status, 200)
        self.assertEqual(detail["title"], "回复德国客户询盘并报价")
        self.assertEqual(len(detail["steps"]), 7)
        self.assertEqual(len(detail["fill"]["blanks"]), 7)
        self.assertEqual(len(detail["writing"]["checklist"]), 10)
        self.assertEqual(len(detail["brief"]), 10)
        self.assertIn("Dear Ms. Weber", detail["model_email"])
        self.assertFalse(detail["progress"]["guided_done"])
        serialized_fill = json.dumps(detail["fill"], ensure_ascii=False)
        self.assertNotIn("accepts", serialized_fill)
        self.assertNotIn('"answer"', serialized_fill)
        self.assertNotIn("Thank you for your inquiry", [b.get("first_word") for b in detail["fill"]["blanks"]])

        status, data = self.api("GET", "/api/practice/no_such_scenario")
        self.assertError(status, data, 404)
        status, data = self.api("POST", "/api/practice/inquiry_quote/submit", {"subject": "Test", "body": "x" * 40})
        self.assertError(status, data, 409, "带写讲解")
        status, data = self.api("POST", "/api/practice/inquiry_quote/fill/check", {"answers": {"b1": "x"}})
        self.assertError(status, data, 409, "带写讲解")
        status, data = self.api("PUT", "/api/practice/inquiry_quote/guide", {"step": 0, "completed": True})
        self.assertError(status, data, 400, "最后一步")
        status, data = self.api("PUT", "/api/practice/inquiry_quote/guide", {"step": 99})
        self.assertError(status, data, 400)
        status, data = self.api("POST", "/api/practice/inquiry_quote/fill/check", {"answers": {}})
        self.assertError(status, data, 409)
        # Draft autosave works before unlocking later stages, and is reflected in progress.
        status, draft = self.api("PUT", "/api/practice/inquiry_quote/draft", {"subject": "My draft subject", "body": "Dear Ms. Weber,"})
        self.assertEqual(status, 200, draft)
        self.assertEqual(draft["progress"]["draft_subject"], "My draft subject")
        self.assertEqual(draft["progress"]["draft_body"], "Dear Ms. Weber,")
        after_draft = self.api("GET", "/api/practice")[1]
        self.assertEqual(after_draft["stats"]["started_scenarios"], 1)
        # Business data is untouched by practice activity.
        self.assertEqual(self.api("GET", "/api/dashboard")[1]["stats"]["active_orders"], 8)
        self.assertEqual(len(self.api("GET", "/api/customers")[1]["items"]), 6)

    def test_10_mail_lab_guided_walkthrough_and_fill_check(self):
        key = "inquiry_quote"
        status, first = self.api("PUT", f"/api/practice/{key}/guide", {"step": 1, "completed": False})
        self.assertEqual(status, 200)
        self.assertFalse(first["progress"]["guided_done"])
        self.assertFalse(first["progress"]["fill_done"])
        self.assertEqual(first["progress"]["guide_step"], 1)
        overview = self.api("GET", "/api/practice")[1]
        item = next(i for i in overview["items"] if i["key"] == key)
        self.assertEqual(item["progress"]["action_label"], "继续带写")
        self.assertTrue(item["progress"]["started"])

        status, outlined = self.api("PUT", f"/api/practice/{key}/guide", {"step": 4, "completed": False})
        self.assertEqual(status, 200)
        self.assertEqual(outlined["progress"]["guide_step"], 4)
        self.assertFalse(outlined["progress"]["guided_done"])
        status, finished = self.api("PUT", f"/api/practice/{key}/guide", {"step": 6, "completed": True})
        self.assertEqual(status, 200)
        self.assertTrue(finished["progress"]["guided_done"])
        self.assertEqual(finished["progress"]["next_stage"], "fill")
        # Going back for review keeps the completed flag.
        status, back = self.api("PUT", f"/api/practice/{key}/guide", {"step": 2, "completed": False})
        self.assertEqual(status, 200)
        self.assertTrue(back["progress"]["guided_done"])

        scenario = mail_lab.SCENARIO_MAP[key]
        answers = {blank["id"]: blank["answer"] for blank in scenario["_fill_specs"]}
        # Completing guide is not enough to submit writing.
        status, data = self.api("POST", f"/api/practice/{key}/submit", {
            "subject": scenario["_model_subject"], "body": scenario["_model_body"],
        })
        self.assertError(status, data, 409, "填词练习")

        wrong = dict(answers)
        wrong["b4"] = "30 days"
        wrong["b1"] = "Thank you for your inquiry!"
        status, partial = self.api("POST", f"/api/practice/{key}/fill/check", {"answers": wrong})
        self.assertEqual(status, 200, partial)
        self.assertFalse(partial["all_correct"])
        self.assertEqual(partial["correct_count"], 6)
        self.assertEqual(partial["total"], 7)
        self.assertTrue(partial["results"]["b1"])
        self.assertFalse(partial["results"]["b4"])
        self.assertFalse(partial["progress"]["fill_done"])
        self.assertEqual(partial["progress"]["fill_attempts"], 1)
        self.assertEqual(partial["progress"]["fill_answers"]["b4"], "30 days")
        self.assertEqual(partial["progress"]["fill_results"]["b4"], False)
        self.assertEqual(self.api("GET", f"/api/practice/{key}")[1]["progress"]["fill_answers"]["b4"], "30 days")

        # Accepted alternative phrasing (case/punctuation/dash tolerant).
        retry = {
            "b1": "thank you for your enquiry", "b2": "$9.50 per set", "b3": "FOB, Ningbo",
            "b4": "25 to 30 days", "b5": "30% tt deposit", "b6": "valid through",
            "b7": "port of destination",
        }
        status, complete = self.api("POST", f"/api/practice/{key}/fill/check", {"answers": retry})
        self.assertEqual(status, 200, complete)
        self.assertTrue(complete["all_correct"])
        self.assertEqual(complete["correct_count"], 7)
        self.assertTrue(complete["progress"]["fill_done"])
        self.assertEqual(complete["progress"]["fill_attempts"], 2)
        self.assertEqual(complete["progress"]["next_stage"], "write")
        self.assertTrue(all(complete["results"].values()))
        overview = self.api("GET", "/api/practice")[1]
        item = next(i for i in overview["items"] if i["key"] == key)
        self.assertEqual(item["progress"]["action_label"], "独立写作")
        self.assertTrue(item["progress"]["guided_done"] and item["progress"]["fill_done"])
        self.assertFalse(item["progress"]["completed"])
        self.assertEqual(item["progress"]["completion_percent"], 67)
        self.assertEqual(overview["stats"]["fill_done_scenarios"], 1)
        self.assertEqual(overview["stats"]["submitted_scenarios"], 0)

    def test_11_mail_lab_writing_diagnosis_revision_and_persistence(self):
        key = "inquiry_quote"
        self._complete_guide(key)
        self._complete_fill(key)
        scenario = mail_lab.SCENARIO_MAP[key]

        # Invalid submissions are friendly and do not create history rows.
        status, data = self.api("POST", f"/api/practice/{key}/submit", {"subject": "", "body": "Dear Ms. Weber,"})
        self.assertError(status, data, 400, "邮件主题")
        status, data = self.api("POST", f"/api/practice/{key}/submit", {"subject": "Quotation", "body": "short"})
        self.assertError(status, data, 400, "太短")

        weak_subject = "Question"
        weak_body = "Dear Ms. Weber,\n\nPlease kindly send me your best price asap. We are interested in the boxes.\n\nThanks"
        status, weak = self.api("POST", f"/api/practice/{key}/submit", {"subject": weak_subject, "body": weak_body})
        self.assertEqual(status, 201, weak)
        fb = weak["feedback"]
        self.assertLess(fb["score"], 60)
        self.assertEqual([d["key"] for d in fb["dimensions"]], ["task", "structure", "tone", "language"])
        self.assertEqual(sum(d["max_score"] for d in fb["dimensions"]), 100)
        self.assertEqual(fb["dimensions"][0]["score"], 0)
        self.assertTrue(any("quotation" in s["tip"].lower() or "主题" in s["tip"] for s in fb["suggestions"]))
        self.assertTrue(any("asap" in s["tip"].lower() for s in fb["suggestions"]))
        self.assertGreater(len(fb["suggestions"]), 5)
        self.assertIn("离线规则诊断", fb["disclaimer"])
        self.assertEqual(weak["progress"]["submission_count"], 1)
        self.assertEqual(weak["progress"]["best_score"], fb["score"])
        self.assertEqual(weak["progress"]["latest_score"], fb["score"])
        self.assertEqual(weak["progress"]["draft_subject"], weak_subject)
        self.assertEqual(weak["progress"]["latest_feedback"]["score"], fb["score"])

        status, draft = self.api("PUT", f"/api/practice/{key}/draft", {
            "subject": scenario["_model_subject"], "body": scenario["_model_body"] + "\n",
        })
        self.assertEqual(status, 200)
        self.assertIn("saved_at", draft)
        status, strong = self.api("POST", f"/api/practice/{key}/submit", {
            "subject": scenario["_model_subject"], "body": scenario["_model_body"],
        })
        self.assertEqual(status, 201, strong)
        good = strong["feedback"]
        self.assertEqual(good["score"], 100, good["suggestions"])
        self.assertEqual(good["level_key"], "excellent")
        self.assertEqual(good["suggestions"], [])
        self.assertTrue(all(item["passed"] for d in good["dimensions"] for item in d["items"]))
        self.assertEqual(good["word_count"], 135)
        progress = strong["progress"]
        self.assertEqual(progress["submission_count"], 2)
        self.assertEqual(progress["best_score"], 100)
        self.assertEqual(progress["latest_score"], 100)
        self.assertTrue(progress["completed"])
        self.assertEqual([s["score"] for s in progress["submissions"]], [100, fb["score"]])
        self.assertEqual(progress["latest_feedback"]["score"], 100)
        overview = self.api("GET", "/api/practice")[1]
        self.assertEqual(overview["stats"]["completed_scenarios"], 1)
        self.assertEqual(overview["stats"]["submitted_scenarios"], 1)
        self.assertEqual(overview["stats"]["total_submissions"], 2)
        self.assertEqual(overview["stats"]["average_best_score"], 100.0)
        item = next(i for i in overview["items"] if i["key"] == key)
        self.assertEqual(item["progress"]["best_score"], 100)
        self.assertEqual(item["progress"]["action_label"], "再写一稿")
        self.assertEqual(item["progress"]["completion_percent"], 100)

        # Restart: both submissions, draft, feedback and stage completion persist.
        self.server.stop()
        self.server = ServerProcess(self.db_path)
        self.server.start()
        detail = self.api("GET", f"/api/practice/{key}")[1]
        self.assertTrue(detail["progress"]["guided_done"])
        self.assertTrue(detail["progress"]["fill_done"])
        self.assertEqual(detail["progress"]["submission_count"], 2)
        self.assertEqual([s["score"] for s in detail["progress"]["submissions"]], [100, fb["score"]])
        self.assertEqual(detail["progress"]["draft_subject"], scenario["_model_subject"])
        self.assertEqual(detail["progress"]["latest_feedback"]["score"], 100)
        # Other scenarios stay untouched; business records remain unchanged.
        overview = self.api("GET", "/api/practice")[1]
        self.assertEqual(overview["stats"]["started_scenarios"], 1)
        self.assertEqual(self.api("GET", "/api/dashboard")[1]["stats"]["active_orders"], 8)
        self.assertEqual(len(self.api("GET", "/api/orders")[1]["items"]), 9)

    def test_12_mail_lab_content_quality_and_variants(self):
        mail_lab.validate_content()
        self.assertEqual(len(mail_lab.SCENARIOS), 8)
        for scenario in mail_lab.SCENARIOS:
            self.assertGreaterEqual(len(scenario["steps"]), 7)
            self.assertGreaterEqual(len(scenario["fill_blanks"]), 7)
            self.assertGreaterEqual(len(scenario["_checks"]), 8)
            feedback = mail_lab.analyze_writing(scenario, scenario["_model_subject"], scenario["_model_body"])
            self.assertEqual(feedback["score"], 100, f"{scenario['key']}: {feedback['suggestions']}")
            self.assertTrue(all(d["passed"] for d in feedback["dimensions"]))
            # Every authored answer and listed alternative must pass its blank.
            self.assertEqual(len({b["hint"] for b in scenario["fill_blanks"]}), len(scenario["fill_blanks"]))
            for spec, raw in zip(scenario["_fill_specs"], scenario["fill_blanks"]):
                self.assertTrue(mail_lab.check_fill_answers(scenario, {spec["id"]: raw["answer"]})["results"][spec["id"]])
                for variant in raw.get("accepts", []):
                    self.assertTrue(mail_lab.check_fill_answers(scenario, {spec["id"]: variant})["results"][spec["id"]], f"{scenario['key']} {spec['id']} rejects {variant}")
            # Empty or off-topic writing must not pass.
            blank_feedback = mail_lab.analyze_writing(scenario, "Hello", "Hi team, please send me the price and catalog soon.")
            self.assertLess(blank_feedback["score"], 60, scenario["key"])
        # Sanity checks for the language layer.
        sc = mail_lab.SCENARIO_MAP["exhibition_followup"]
        bad = mail_lab.analyze_writing(sc, "Follow-up", "Dear Mr. Ramírez,\n\nWe are agree. Looking forward to hear from you soon. PLEASE contact with us asap.\n\nThanks,\n[Name]")
        tips = " ".join(s["tip"] for s in bad["suggestions"])
        self.assertIn("We agree", tips)
        self.assertIn("look forward to hearing", tips)
        self.assertIn("contact us", tips)
        self.assertIn("asap", tips.lower())


if __name__ == "__main__":
    unittest.main(verbosity=2)
