#!/usr/bin/env python3
"""贸途 · 外贸跟单工作台

Zero-dependency local web application:
  Python 3.11+ standard library + SQLite + static HTML/CSS/JS.
Run:  python server.py
"""

from __future__ import annotations

import argparse
import json
import math
import mimetypes
import os
import re
import sqlite3
import sys
import traceback
from contextlib import contextmanager
from datetime import date, datetime, time, timedelta
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse
from zoneinfo import ZoneInfo

import mail_scenarios as mail_lab

APP_NAME = "贸途 · 外贸跟单与邮件实训工作台"
VERSION = "1.1.0"
BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
DEFAULT_DB = BASE_DIR / "data" / "tracker.db"
DB_PATH = DEFAULT_DB
TZ = ZoneInfo("Asia/Shanghai")

STAGES = ["inquiry", "quotation", "confirmed", "production", "shipping"]
SHIPPING_METHODS = [
    "undecided", "sea_freight", "air_freight", "express", "rail", "land", "other",
]
LOGISTICS_STATUSES = [
    "not_shipped", "booked", "in_transit", "customs", "out_for_delivery",
    "signed", "exception",
]
FOLLOWUP_METHODS = ["email", "phone", "whatsapp", "wechat", "meeting", "other"]
EXCEPTION_TYPES = ["delay", "quality", "payment", "logistics", "other"]
SEVERITIES = ["high", "medium", "low"]
EXCEPTION_STATUSES = ["open", "resolved"]
ALERT_WINDOW_DAYS = 7

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
ORDER_NO_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._/-]{1,31}$")


class ApiError(Exception):
    def __init__(self, status: int, message: str, fields: dict | None = None):
        super().__init__(message)
        self.status = status
        self.message = message
        self.fields = fields or {}


def today_local() -> date:
    return datetime.now(TZ).date()


def now_local() -> datetime:
    return datetime.now(TZ).replace(microsecond=0)


def now_iso() -> str:
    return now_local().isoformat()


def round_money(value: float) -> float:
    return round(float(value) + 0.0, 2)


@contextmanager
def db_session():
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


SCHEMA = """
CREATE TABLE IF NOT EXISTS app_meta (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    country TEXT NOT NULL,
    contact_name TEXT NOT NULL DEFAULT '',
    email TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    needs TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_no TEXT NOT NULL COLLATE NOCASE UNIQUE,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE RESTRICT,
    product_name TEXT NOT NULL,
    quantity INTEGER NOT NULL CHECK(quantity > 0),
    amount REAL NOT NULL CHECK(amount >= 0),
    stage TEXT NOT NULL CHECK(stage IN ('inquiry','quotation','confirmed','production','shipping')),
    expected_delivery_date TEXT NOT NULL,
    deposit_amount REAL NOT NULL DEFAULT 0 CHECK(deposit_amount >= 0),
    deposit_paid INTEGER NOT NULL DEFAULT 0 CHECK(deposit_paid IN (0,1)),
    balance_paid INTEGER NOT NULL DEFAULT 0 CHECK(balance_paid IN (0,1)),
    payment_due_date TEXT,
    shipping_method TEXT NOT NULL DEFAULT 'undecided'
        CHECK(shipping_method IN ('undecided','sea_freight','air_freight','express','rail','land','other')),
    logistics_status TEXT NOT NULL DEFAULT 'not_shipped'
        CHECK(logistics_status IN ('not_shipped','booked','in_transit','customs','out_for_delivery','signed','exception')),
    ship_date TEXT,
    tracking_no TEXT NOT NULL DEFAULT '',
    is_completed INTEGER NOT NULL DEFAULT 0 CHECK(is_completed IN (0,1)),
    completed_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_orders_customer ON orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_stage ON orders(stage);
CREATE INDEX IF NOT EXISTS idx_orders_delivery ON orders(expected_delivery_date);

CREATE TABLE IF NOT EXISTS followups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_id INTEGER NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    order_id INTEGER REFERENCES orders(id) ON DELETE SET NULL,
    contact_time TEXT NOT NULL,
    method TEXT NOT NULL CHECK(method IN ('email','phone','whatsapp','wechat','meeting','other')),
    content TEXT NOT NULL,
    next_todo TEXT NOT NULL DEFAULT '',
    next_follow_date TEXT,
    todo_done INTEGER NOT NULL DEFAULT 0 CHECK(todo_done IN (0,1)),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_followups_customer ON followups(customer_id);
CREATE INDEX IF NOT EXISTS idx_followups_order ON followups(order_id);
CREATE INDEX IF NOT EXISTS idx_followups_todo ON followups(todo_done, next_follow_date);

CREATE TABLE IF NOT EXISTS exceptions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK(type IN ('delay','quality','payment','logistics','other')),
    severity TEXT NOT NULL CHECK(severity IN ('high','medium','low')),
    description TEXT NOT NULL,
    occurred_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','resolved')),
    resolution TEXT NOT NULL DEFAULT '',
    resolved_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_exceptions_order ON exceptions(order_id);
CREATE INDEX IF NOT EXISTS idx_exceptions_status ON exceptions(status);

CREATE TABLE IF NOT EXISTS practice_progress (
    scenario_key TEXT PRIMARY KEY,
    guide_step INTEGER NOT NULL DEFAULT 0,
    guided_done INTEGER NOT NULL DEFAULT 0 CHECK(guided_done IN (0,1)),
    fill_done INTEGER NOT NULL DEFAULT 0 CHECK(fill_done IN (0,1)),
    fill_answers TEXT NOT NULL DEFAULT '{}',
    fill_results TEXT NOT NULL DEFAULT '{}',
    fill_attempts INTEGER NOT NULL DEFAULT 0,
    draft_subject TEXT NOT NULL DEFAULT '',
    draft_body TEXT NOT NULL DEFAULT '',
    latest_feedback TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS practice_submissions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scenario_key TEXT NOT NULL,
    subject TEXT NOT NULL,
    body TEXT NOT NULL,
    word_count INTEGER NOT NULL,
    score INTEGER NOT NULL,
    feedback_json TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_practice_submissions_scenario
    ON practice_submissions(scenario_key, id);
"""


def _seed_database(conn: sqlite3.Connection) -> None:
    """Create a realistic demo workspace, with dates relative to first launch."""
    today = today_local()
    year = today.year

    def d(offset: int) -> str:
        return (today + timedelta(days=offset)).isoformat()

    def stamp(offset_days: int, hour: int = 9, minute: int = 0) -> str:
        return datetime.combine(
            today + timedelta(days=offset_days), time(hour, minute), tzinfo=TZ
        ).isoformat(timespec="seconds")

    created = now_iso()
    customer_seed = [
        (
            "nordlicht", "Nordlicht Home GmbH", "德国", "Anna Weber",
            "anna.weber@nordlicht-home.de", "+49 40 5550 1820",
            "环保家居收纳用品，偏好 FSC 认证纸质包装；重视交期稳定性，首批试单 2,000–3,000 件。",
        ),
        (
            "harbor", "Harbor & Pine Retail", "美国", "Ethan Brooks",
            "ethan@harborpine.com", "+1 415 555 0186",
            "厨房与园艺类季节礼品，每年 Q1、Q3 备货；要求 FDA 食品接触认证及英文零售包装。",
        ),
        (
            "oasis", "Oasis Living Trading LLC", "阿联酋", "Layla Al Mansoori",
            "layla@oasisliving.ae", "+971 4 555 0138",
            "中东风格家居装饰，偏好金色与沙色系；接受海运整柜，需提供阿拉伯语标签。",
        ),
        (
            "pacific", "Pacific Bloom Pty Ltd", "澳大利亚", "Chloe Nguyen",
            "chloe@pacificbloom.com.au", "+61 2 5550 0142",
            "香薰及家居礼盒，关注环保材质与天然香型；报价希望含澳洲进口关税。",
        ),
        (
            "kumo", "Kumo Lifestyle Co., Ltd.", "日本", "Haruto Sato",
            "haruto@kumo-lifestyle.jp", "+81 3 5550 0197",
            "极简日用杂货，小批量多款式；包装与标签需日文，对品质细节要求高。",
        ),
        (
            "casa", "Casa Verde Importaciones", "墨西哥", "Diego Ramírez",
            "diego@casaverde.mx", "+52 55 5550 0164",
            "竹木厨房用品及餐桌配件，正在拓展新品线；计划圣诞节后筛选 2027 年首单。",
        ),
    ]
    cust_ids: dict[str, int] = {}
    for i, row in enumerate(customer_seed):
        cur = conn.execute(
            """INSERT INTO customers(name,country,contact_name,email,phone,needs,created_at,updated_at)
               VALUES(?,?,?,?,?,?,?,?)""",
            (*row[1:], stamp(-60 + i * 7, 10), stamp(-60 + i * 7, 10)),
        )
        cust_ids[row[0]] = int(cur.lastrowid)

    order_seed = [
        # key, order_no, customer key, product, qty, amount, stage, expected offset,
        # deposit, deposit_paid, balance_paid, payment_due, method, logistics, ship offset,
        # tracking, completed, created offset, completed offset
        ("A", f"TD-{year}-041", "nordlicht", "竹纤维收纳盒 6 件套", 3000, 28500.0, "production", 5,
         8550.0, 1, 0, -2, "sea_freight", "booked", None, "", 0, -22, None),
        ("B", f"TD-{year}-039", "harbor", "可降解牛皮纸咖啡杯（12 oz）", 50000, 42000.0, "shipping", 3,
         12600.0, 1, 0, 5, "sea_freight", "in_transit", -18, "COSU6392841050", 0, -38, None),
        ("C", f"TD-{year}-036", "oasis", "黄铜香薰炉礼盒", 1200, 19800.0, "shipping", -2,
         5940.0, 1, 1, -10, "sea_freight", "in_transit", -21, "MSKU4829176032", 0, -40, None),
        ("D", f"TD-{year}-042", "pacific", "大豆蜡香薰礼盒", 1500, 21600.0, "confirmed", 28,
         6480.0, 0, 0, 20, "sea_freight", "not_shipped", None, "", 0, -10, None),
        ("E", f"TD-{year}-043", "nordlicht", "竹制厨房托盘系列", 2200, 17380.0, "quotation", 45,
         5214.0, 0, 0, None, "undecided", "not_shipped", None, "", 0, -6, None),
        ("F", f"TD-{year}-044", "kumo", "极简桌面收纳盘", 800, 8640.0, "inquiry", 52,
         0.0, 0, 0, None, "undecided", "not_shipped", None, "", 0, -2, None),
        ("G", f"TD-{year}-035", "harbor", "不锈钢园艺工具 5 件套", 4000, 36400.0, "production", -4,
         10920.0, 1, 0, 10, "sea_freight", "booked", None, "", 0, -32, None),
        ("H", f"TD-{year}-037", "pacific", "藤编花盆罩 3 件套", 2400, 15600.0, "production", 1,
         4680.0, 1, 0, 1, "sea_freight", "booked", None, "", 0, -30, None),
        ("I", f"TD-{year}-030", "kumo", "桧木香薰扩香木礼盒", 1000, 14200.0, "shipping", -8,
         4260.0, 1, 1, -15, "air_freight", "signed", -22, "JP7846201935", 1, -50, -8),
    ]
    order_ids: dict[str, int] = {}
    for row in order_seed:
        (key, order_no, ckey, product, qty, amount, stage, exp, dep, dep_paid, bal_paid,
         pay_due, method, logi, ship_off, tracking, completed, created_off, completed_off) = row
        cur = conn.execute(
            """INSERT INTO orders(
                   order_no, customer_id, product_name, quantity, amount, stage,
                   expected_delivery_date, deposit_amount, deposit_paid, balance_paid,
                   payment_due_date, shipping_method, logistics_status, ship_date,
                   tracking_no, is_completed, completed_at, created_at, updated_at
               ) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)""",
            (
                order_no, cust_ids[ckey], product, qty, amount, stage, d(exp), dep,
                dep_paid, bal_paid, d(pay_due) if pay_due is not None else None, method,
                logi, d(ship_off) if ship_off is not None else None, tracking, completed,
                stamp(completed_off, 17, 20) if completed_off is not None else None,
                stamp(created_off, 9, 30), stamp(-1 if completed else -1 if created_off < -1 else created_off, 15, 10),
            ),
        )
        order_ids[key] = int(cur.lastrowid)

    followup_seed = [
        # customer key, order key, contact time offset & clock, method, content, next todo, next date offset, done
        ("nordlicht", "A", -1, "16:30", "email",
         "确认竹纤维收纳盒色卡，客户选择原木色与浅灰色；已同步工厂排产计划。",
         "寄出产前样，并附上质检清单", 2, 0),
        ("harbor", "B", 0, "09:40", "phone",
         "客户确认已收到提单副本，财务将在本周五安排尾款。",
         "核对尾款到账并发送收款确认", 2, 0),
        ("oasis", "C", -3, "11:00", "whatsapp",
         "告知航线绕行及最新船期，客户要求提供更新后的 ETA 与解决方案。",
         "向客户发送更新船期及补偿方案", 3, 0),
        ("pacific", "D", -5, "14:20", "email",
         "客户确认报价与雪松、海盐两款香型，正在走内部付款流程。",
         "跟进预付款到账，并确认包装打样稿", -1, 0),
        ("kumo", "F", -7, "10:00", "meeting",
         "线上会议沟通桌面收纳盘需求，客户希望先了解 MOQ、打样费与交期。",
         "整理阶梯报价与打样费，回复客户", 1, 0),
        ("casa", None, -2, "10:20", "email",
         "发送竹木厨房系列电子目录，客户计划圣诞节后评估新品线。",
         "节后确认选品清单与首单数量", 9, 0),
        ("harbor", "B", -6, "15:10", "email",
         "发送提单、装箱单与商业发票，并提醒目的港清关所需资料。",
         "确认客户已收到清关资料", -4, 1),
        ("oasis", "C", -10, "09:30", "whatsapp",
         "客户确认尾款已汇出并收到水单，已通知财务查收。",
         "", None, 1),
    ]
    for ckey, okey, off, clock, method, content, todo, next_off, done in followup_seed:
        contact_time = f"{d(off)}T{clock}"
        conn.execute(
            """INSERT INTO followups(customer_id, order_id, contact_time, method, content,
                   next_todo, next_follow_date, todo_done, created_at, updated_at)
               VALUES(?,?,?,?,?,?,?,?,?,?)""",
            (
                cust_ids[ckey], order_ids[okey] if okey else None, contact_time, method,
                content, todo, d(next_off) if next_off is not None else None, done,
                stamp(off, 18, 0), stamp(off, 18, 0),
            ),
        )

    exception_seed = [
        ("G", "delay", "high",
         "电镀工艺返工，预计延期约 7 天出货。已与工厂确认加急排产，并评估分批出货方案。",
         d(-2), "open", "", None, -2),
        ("C", "delay", "high",
         "红海航线绕行，船期较原计划晚约 6 天。货代反馈仍在运输中，需持续向客户更新 ETA。",
         d(-3), "open", "", None, -3),
        ("A", "payment", "medium",
         "客户财务系统升级，尾款预计延后 3 个工作日到账，已约定本周内再次确认。",
         d(-2), "open", "", None, -2),
        ("I", "quality", "medium",
         "首批礼盒丝带存在色差，与确认样不一致，已安排工厂全检。",
         d(-20), "resolved", "工厂全检并更换 80 套彩带，客户已书面确认接受，不影响最终交期。",
         d(-14), -20),
        ("B", "logistics", "low",
         "原定舱位临时调整，顺延两班船期，已重新订舱并通知客户。",
         d(-24), "resolved", "已改订后续船期，货物已顺利开船，新提单已发送客户。",
         d(-19), -24),
    ]
    for okey, etype, severity, desc, occurred, status, resolution, resolved, created_off in exception_seed:
        conn.execute(
            """INSERT INTO exceptions(order_id, type, severity, description, occurred_at,
                   status, resolution, resolved_at, created_at, updated_at)
               VALUES(?,?,?,?,?,?,?,?,?,?)""",
            (
                order_ids[okey], etype, severity, desc, occurred, status, resolution,
                stamp_date_value(resolved) if resolved else None,
                stamp(created_off, 10, 15), stamp(-14 if status == "resolved" else -2, 16, 40),
            ),
        )
    conn.execute("INSERT OR REPLACE INTO app_meta(key, value) VALUES('seeded', ?)", (now_iso(),))


def stamp_date_value(iso_date: str) -> str:
    """Return an end-of-day timestamp for a resolved exception."""
    return f"{iso_date}T17:30:00+08:00"


def init_db() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    with db_session() as conn:
        conn.executescript(SCHEMA)
        seeded = conn.execute("SELECT value FROM app_meta WHERE key='seeded'").fetchone()
        if seeded is None:
            _seed_database(conn)


# ---------------------------------------------------------------------------
# Validation helpers
# ---------------------------------------------------------------------------

def clean_text(value, label: str, *, required: bool = False, max_len: int = 200) -> str:
    if value is None:
        value = ""
    if not isinstance(value, str):
        raise ApiError(400, f"{label}格式不正确。", {label: "必须是文本"})
    value = value.strip()
    if required and not value:
        raise ApiError(400, f"请填写{label}。", {label: "必填"})
    if len(value) > max_len:
        raise ApiError(400, f"{label}不能超过 {max_len} 个字符。")
    return value


def parse_bool(value, label: str) -> bool:
    if isinstance(value, bool):
        return value
    if value in (0, 1):
        return bool(value)
    raise ApiError(400, f"{label}格式不正确。")


def parse_int(value, label: str, *, min_value=None, max_value=None) -> int:
    if isinstance(value, bool):
        raise ApiError(400, f"{label}必须是整数。")
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise ApiError(400, f"{label}必须是整数。") from None
    if not math.isfinite(number) or not number.is_integer():
        raise ApiError(400, f"{label}必须是整数。")
    number = int(number)
    if min_value is not None and number < min_value:
        raise ApiError(400, f"{label}不能小于 {min_value}。")
    if max_value is not None and number > max_value:
        raise ApiError(400, f"{label}不能大于 {max_value}。")
    return number


def parse_money(value, label: str, *, min_value=0.0, max_value=1e12, allow_empty=False) -> float:
    if allow_empty and (value is None or value == ""):
        return 0.0
    if isinstance(value, bool):
        raise ApiError(400, f"{label}必须是数字。")
    try:
        number = float(value)
    except (TypeError, ValueError):
        raise ApiError(400, f"{label}必须是数字。") from None
    if not math.isfinite(number):
        raise ApiError(400, f"{label}必须是有效数字。")
    number = round_money(number)
    if number < min_value - 1e-9:
        raise ApiError(400, f"{label}不能小于 {min_value:g}。")
    if number > max_value:
        raise ApiError(400, f"{label}数值过大，请检查是否输入正确。")
    return number


def parse_date(value, label: str, *, required: bool = False, allow_none: bool = False):
    if value is None or value == "":
        if required:
            raise ApiError(400, f"请选择{label}。")
        if allow_none:
            return None
        return None
    if not isinstance(value, str):
        raise ApiError(400, f"{label}格式不正确。")
    try:
        parsed = date.fromisoformat(value.strip())
    except ValueError:
        raise ApiError(400, f"{label}格式不正确，应为 YYYY-MM-DD。") from None
    return parsed.isoformat()


def parse_contact_time(value, label: str = "沟通时间") -> str:
    if not isinstance(value, str) or not value.strip():
        raise ApiError(400, f"请选择{label}。")
    raw = value.strip()
    try:
        parsed = datetime.fromisoformat(raw)
    except ValueError:
        raise ApiError(400, f"{label}格式不正确。") from None
    if parsed.tzinfo is not None:
        parsed = parsed.astimezone(TZ).replace(tzinfo=None)
    return parsed.strftime("%Y-%m-%dT%H:%M")


def require_enum(value, label: str, allowed: list[str]) -> str:
    if not isinstance(value, str) or value not in allowed:
        raise ApiError(400, f"{label}的取值无效。")
    return value


def require_id(value, label: str) -> int:
    try:
        if isinstance(value, bool):
            raise ValueError
        number = int(value)
        if number <= 0 or str(number) != str(value).strip():
            raise ValueError
        return number
    except (TypeError, ValueError):
        raise ApiError(400, f"{label}无效。") from None


# ---------------------------------------------------------------------------
# Serialization / derived business state
# ---------------------------------------------------------------------------

def enrich_order(row: sqlite3.Row | dict, today: date | None = None) -> dict:
    today = today or today_local()
    d = dict(row)
    d["deposit_paid"] = bool(d["deposit_paid"])
    d["balance_paid"] = bool(d["balance_paid"])
    d["is_completed"] = bool(d["is_completed"])
    amount = round_money(d["amount"])
    deposit = round_money(d["deposit_amount"])
    balance = round_money(max(amount - deposit, 0.0))
    received = round_money(
        (deposit if d["deposit_paid"] else 0.0) + (balance if d["balance_paid"] else 0.0)
    )
    received = min(received, amount)
    outstanding = round_money(max(amount - received, 0.0))
    is_receivable = (not d["is_completed"]) and d["stage"] in ("confirmed", "production", "shipping")
    due = date.fromisoformat(d["expected_delivery_date"])
    days_left = (due - today).days
    if d["is_completed"]:
        delivery_state = "completed"
    elif days_left < 0:
        delivery_state = "overdue"
    elif days_left == 0:
        delivery_state = "due_today"
    elif days_left <= ALERT_WINDOW_DAYS:
        delivery_state = "due_soon"
    else:
        delivery_state = "normal"
    if outstanding <= 0.004:
        payment_status = "paid"
        outstanding = 0.0
    elif is_receivable and d["payment_due_date"] and d["payment_due_date"] < today.isoformat():
        payment_status = "overdue"
    elif received > 0.004:
        payment_status = "partial"
    else:
        payment_status = "unpaid"
    d.update({
        "amount": amount,
        "deposit_amount": deposit,
        "balance_amount": balance,
        "received_amount": received,
        "outstanding_amount": outstanding,
        "is_receivable": is_receivable,
        "payment_status": payment_status,
        "days_left": days_left,
        "delivery_state": delivery_state,
        "is_delivery_alert": delivery_state in ("overdue", "due_today", "due_soon"),
        "collection_rate": round((received / amount) * 100, 1) if amount > 0 else 100.0,
    })
    return d


def enrich_followup(row: sqlite3.Row | dict, today: date | None = None) -> dict:
    today = today or today_local()
    d = dict(row)
    d["todo_done"] = bool(d["todo_done"])
    todo = (d.get("next_todo") or "").strip()
    if not todo:
        state = "none"
    elif d["todo_done"]:
        state = "done"
    elif not d.get("next_follow_date"):
        state = "open"
    else:
        diff = (date.fromisoformat(d["next_follow_date"]) - today).days
        if diff < 0:
            state = "overdue"
        elif diff == 0:
            state = "today"
        else:
            state = "upcoming"
    d["todo_state"] = state
    return d


ORDER_SELECT = """
SELECT o.*, c.name AS customer_name, c.country AS customer_country,
       c.contact_name AS customer_contact, c.email AS customer_email
FROM orders o
JOIN customers c ON c.id = o.customer_id
"""

FOLLOWUP_SELECT = """
SELECT f.*, c.name AS customer_name, c.country AS customer_country,
       o.order_no AS order_no, o.product_name AS order_product
FROM followups f
JOIN customers c ON c.id = f.customer_id
LEFT JOIN orders o ON o.id = f.order_id
"""

EXCEPTION_SELECT = """
SELECT e.*, o.order_no AS order_no, o.product_name AS product_name,
       o.customer_id AS customer_id, c.name AS customer_name, c.country AS customer_country
FROM exceptions e
JOIN orders o ON o.id = e.order_id
JOIN customers c ON c.id = o.customer_id
"""


def fetch_order(conn: sqlite3.Connection, order_id: int) -> dict:
    row = conn.execute(ORDER_SELECT + " WHERE o.id = ?", (order_id,)).fetchone()
    if row is None:
        raise ApiError(404, "订单不存在或已被删除。")
    return enrich_order(row)


def fetch_orders(conn: sqlite3.Connection) -> list[dict]:
    rows = conn.execute(ORDER_SELECT + " ORDER BY o.created_at DESC, o.id DESC").fetchall()
    return [enrich_order(r) for r in rows]


def fetch_followups(
    conn: sqlite3.Connection,
    *,
    customer_id: int | None = None,
    order_id: int | None = None,
    pending_only: bool = False,
    limit: int | None = None,
) -> list[dict]:
    where: list[str] = []
    params: list = []
    if customer_id is not None:
        where.append("f.customer_id = ?")
        params.append(customer_id)
    if order_id is not None:
        where.append("f.order_id = ?")
        params.append(order_id)
    if pending_only:
        where.append("f.todo_done = 0 AND TRIM(f.next_todo) <> ''")
    sql = FOLLOWUP_SELECT
    if where:
        sql += " WHERE " + " AND ".join(where)
    if pending_only:
        sql += " ORDER BY CASE WHEN f.next_follow_date IS NULL THEN 1 ELSE 0 END, f.next_follow_date ASC, f.id ASC"
    else:
        sql += " ORDER BY f.contact_time DESC, f.id DESC"
    if limit is not None:
        sql += " LIMIT ?"
        params.append(int(limit))
    return [enrich_followup(r) for r in conn.execute(sql, params).fetchall()]


def fetch_exception(conn: sqlite3.Connection, exception_id: int) -> dict:
    row = conn.execute(EXCEPTION_SELECT + " WHERE e.id = ?", (exception_id,)).fetchone()
    if row is None:
        raise ApiError(404, "异常记录不存在或已被删除。")
    return dict(row)


def fetch_exceptions(conn: sqlite3.Connection, *, status: str | None = None,
                     order_id: int | None = None) -> list[dict]:
    where, params = [], []
    if status:
        where.append("e.status = ?")
        params.append(status)
    if order_id is not None:
        where.append("e.order_id = ?")
        params.append(order_id)
    sql = EXCEPTION_SELECT
    if where:
        sql += " WHERE " + " AND ".join(where)
    sql += """
        ORDER BY CASE WHEN e.status = 'open' THEN 0 ELSE 1 END,
                 CASE e.severity WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
                 e.occurred_at DESC, e.id DESC
    """
    return [dict(r) for r in conn.execute(sql, params).fetchall()]


def payment_summary(orders: list[dict]) -> dict:
    active_receivables = [o for o in orders if o["is_receivable"]]
    counts = {"unpaid": 0, "partial": 0, "overdue": 0, "paid": 0}
    contract = received = outstanding = overdue_outstanding = 0.0
    for o in active_receivables:
        counts[o["payment_status"]] = counts.get(o["payment_status"], 0) + 1
        contract += o["amount"]
        received += o["received_amount"]
        outstanding += o["outstanding_amount"]
        if o["payment_status"] == "overdue":
            overdue_outstanding += o["outstanding_amount"]
    return {
        "contract_amount": round_money(contract),
        "received_amount": round_money(received),
        "outstanding_amount": round_money(outstanding),
        "overdue_outstanding": round_money(overdue_outstanding),
        "collection_rate": round(received / contract * 100, 1) if contract > 0 else 0.0,
        "counts": counts,
        "receivable_orders": len(active_receivables),
    }


def build_alerts(orders: list[dict]) -> dict:
    items = [o for o in orders if o["is_delivery_alert"]]
    items.sort(key=lambda o: (o["days_left"], STAGES.index(o["stage"]), o["id"]))
    counts = {"overdue": 0, "due_today": 0, "due_soon": 0}
    for o in items:
        counts[o["delivery_state"]] += 1
    counts["total"] = len(items)
    counts["window_days"] = ALERT_WINDOW_DAYS
    return {"items": items, "summary": counts, "window_days": ALERT_WINDOW_DAYS}


# ---------------------------------------------------------------------------
# Customers
# ---------------------------------------------------------------------------

def validate_customer(data: dict) -> dict:
    name = clean_text(data.get("name"), "客户名称", required=True, max_len=100)
    country = clean_text(data.get("country"), "国家/地区", required=True, max_len=60)
    contact_name = clean_text(data.get("contact_name"), "联系人", max_len=80)
    email = clean_text(data.get("email"), "邮箱", max_len=160)
    phone = clean_text(data.get("phone"), "联系电话", max_len=60)
    needs = clean_text(data.get("needs"), "客户需求", max_len=2000)
    if not email and not phone:
        raise ApiError(400, "邮箱和联系电话至少填写一项，方便后续联系客户。")
    if email and not EMAIL_RE.match(email):
        raise ApiError(400, "邮箱格式不正确，请检查后重试。")
    return {
        "name": name, "country": country, "contact_name": contact_name,
        "email": email, "phone": phone, "needs": needs,
    }


def list_customers(conn: sqlite3.Connection) -> list[dict]:
    rows = conn.execute("""
        SELECT c.*,
          (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) AS order_count,
          (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id AND o.is_completed = 0) AS active_order_count,
          COALESCE((SELECT SUM(o.amount) FROM orders o WHERE o.customer_id = c.id), 0) AS total_amount,
          (SELECT MAX(f.contact_time) FROM followups f WHERE f.customer_id = c.id) AS last_contact_time,
          (SELECT f.content FROM followups f WHERE f.customer_id = c.id
             ORDER BY f.contact_time DESC, f.id DESC LIMIT 1) AS latest_followup,
          (SELECT COUNT(*) FROM followups f WHERE f.customer_id = c.id
             AND f.todo_done = 0 AND TRIM(f.next_todo) <> '') AS pending_todos
        FROM customers c
        ORDER BY c.created_at DESC, c.id DESC
    """).fetchall()
    result = []
    for r in rows:
        d = dict(r)
        d["total_amount"] = round_money(d["total_amount"])
        result.append(d)
    return result


def get_customer_detail(conn: sqlite3.Connection, customer_id: int) -> dict:
    row = conn.execute("SELECT * FROM customers WHERE id = ?", (customer_id,)).fetchone()
    if row is None:
        raise ApiError(404, "客户不存在或已被删除。")
    customer = dict(row)
    orders = [enrich_order(r) for r in conn.execute(
        ORDER_SELECT + " WHERE o.customer_id = ? ORDER BY o.is_completed ASC, o.id DESC",
        (customer_id,),
    ).fetchall()]
    followups = fetch_followups(conn, customer_id=customer_id)
    active_orders = [o for o in orders if not o["is_completed"]]
    stats = {
        "order_count": len(orders),
        "active_order_count": len(active_orders),
        "total_amount": round_money(sum(o["amount"] for o in orders)),
        "active_amount": round_money(sum(o["amount"] for o in active_orders)),
        "pending_todos": sum(1 for f in followups if f["todo_state"] not in ("done", "none")),
    }
    return {"customer": customer, "orders": orders, "followups": followups, "stats": stats}


def create_customer(data: dict) -> dict:
    clean = validate_customer(data)
    stamp = now_iso()
    with db_session() as conn:
        cur = conn.execute(
            """INSERT INTO customers(name,country,contact_name,email,phone,needs,created_at,updated_at)
               VALUES(:name,:country,:contact_name,:email,:phone,:needs,:created_at,:updated_at)""",
            {**clean, "created_at": stamp, "updated_at": stamp},
        )
        return get_customer_detail(conn, int(cur.lastrowid))


def update_customer(customer_id: int, data: dict) -> dict:
    clean = validate_customer(data)
    with db_session() as conn:
        if conn.execute("SELECT id FROM customers WHERE id = ?", (customer_id,)).fetchone() is None:
            raise ApiError(404, "客户不存在或已被删除。")
        conn.execute(
            """UPDATE customers SET name=:name,country=:country,contact_name=:contact_name,
                   email=:email,phone=:phone,needs=:needs,updated_at=:updated_at WHERE id=:id""",
            {**clean, "updated_at": now_iso(), "id": customer_id},
        )
        return get_customer_detail(conn, customer_id)


def delete_customer(customer_id: int) -> dict:
    with db_session() as conn:
        row = conn.execute("SELECT id, name FROM customers WHERE id = ?", (customer_id,)).fetchone()
        if row is None:
            raise ApiError(404, "客户不存在或已被删除。")
        count = conn.execute("SELECT COUNT(*) AS n FROM orders WHERE customer_id = ?", (customer_id,)).fetchone()["n"]
        if count:
            raise ApiError(409, f"该客户仍关联 {count} 笔订单。请先删除或调整相关订单，再删除客户。")
        conn.execute("DELETE FROM customers WHERE id = ?", (customer_id,))
        return {"deleted": True, "id": customer_id}


# ---------------------------------------------------------------------------
# Orders
# ---------------------------------------------------------------------------

def validate_order_core(data: dict, conn: sqlite3.Connection, existing: dict | None = None) -> dict:
    order_no = clean_text(data.get("order_no"), "订单编号", required=True, max_len=32).upper()
    if not ORDER_NO_RE.match(order_no):
        raise ApiError(400, "订单编号需为 2–32 位字母、数字或 . _ / -，且以字母或数字开头。")
    customer_id = require_id(data.get("customer_id"), "客户")
    if conn.execute("SELECT id FROM customers WHERE id = ?", (customer_id,)).fetchone() is None:
        raise ApiError(400, "所选客户不存在，请重新选择。")
    product_name = clean_text(data.get("product_name"), "产品名称", required=True, max_len=160)
    quantity = parse_int(data.get("quantity"), "数量", min_value=1, max_value=1_000_000_000)
    amount = parse_money(data.get("amount"), "订单金额", min_value=0.01, max_value=1e12)
    if amount < 0.01:
        raise ApiError(400, "订单金额至少为 0.01 USD。")
    stage = require_enum(data.get("stage"), "订单阶段", STAGES)
    expected = parse_date(data.get("expected_delivery_date"), "预计交货日期", required=True)
    duplicate = conn.execute(
        "SELECT id FROM orders WHERE order_no = ? COLLATE NOCASE AND id <> ?",
        (order_no, existing["id"] if existing else 0),
    ).fetchone()
    if duplicate:
        raise ApiError(409, f"订单编号 {order_no} 已存在，请更换一个编号。")
    if existing is not None:
        if existing["is_completed"]:
            if stage != "shipping":
                raise ApiError(409, "已完成订单需保持出货阶段。如需调整，请先恢复为进行中。")
            received = (
                (existing["deposit_amount"] if existing["deposit_paid"] else 0.0)
                + (max(existing["amount"] - existing["deposit_amount"], 0.0) if existing["balance_paid"] else 0.0)
            )
            if received + 0.004 < amount:
                raise ApiError(409, "订单金额调整后已不是全额到账状态。请先恢复为进行中，再更新收款。")
        if existing["deposit_amount"] > amount + 0.004:
            raise ApiError(409, f"订单金额不能低于已约定的预付款（{existing['deposit_amount']:.2f} USD）。请先调整预付款金额。")
    return {
        "order_no": order_no, "customer_id": customer_id, "product_name": product_name,
        "quantity": quantity, "amount": amount, "stage": stage,
        "expected_delivery_date": expected,
    }


def get_order_detail(conn: sqlite3.Connection, order_id: int) -> dict:
    order = fetch_order(conn, order_id)
    followups = fetch_followups(conn, order_id=order_id)
    exceptions = fetch_exceptions(conn, order_id=order_id)
    return {"order": order, "followups": followups, "exceptions": exceptions}


def create_order(data: dict) -> dict:
    with db_session() as conn:
        core = validate_order_core(data, conn)
        deposit = parse_money(data.get("deposit_amount", 0), "预付款金额", min_value=0.0, allow_empty=True)
        if deposit > core["amount"] + 0.004:
            raise ApiError(400, "预付款金额不能高于订单金额。")
        stamp = now_iso()
        cur = conn.execute(
            """INSERT INTO orders(order_no, customer_id, product_name, quantity, amount, stage,
                   expected_delivery_date, deposit_amount, deposit_paid, balance_paid, payment_due_date,
                   shipping_method, logistics_status, ship_date, tracking_no, is_completed, completed_at,
                   created_at, updated_at)
               VALUES(:order_no,:customer_id,:product_name,:quantity,:amount,:stage,:expected_delivery_date,
                   :deposit_amount,0,0,NULL,'undecided','not_shipped',NULL,'',0,NULL,:created_at,:updated_at)""",
            {**core, "deposit_amount": deposit, "created_at": stamp, "updated_at": stamp},
        )
        return get_order_detail(conn, int(cur.lastrowid))


def update_order(order_id: int, data: dict) -> dict:
    with db_session() as conn:
        existing = fetch_order(conn, order_id)
        core = validate_order_core(data, conn, existing)
        conn.execute(
            """UPDATE orders SET order_no=:order_no, customer_id=:customer_id, product_name=:product_name,
                   quantity=:quantity, amount=:amount, stage=:stage, expected_delivery_date=:expected_delivery_date,
                   updated_at=:updated_at WHERE id=:id""",
            {**core, "updated_at": now_iso(), "id": order_id},
        )
        return get_order_detail(conn, order_id)


def delete_order(order_id: int) -> dict:
    with db_session() as conn:
        if conn.execute("SELECT id FROM orders WHERE id = ?", (order_id,)).fetchone() is None:
            raise ApiError(404, "订单不存在或已被删除。")
        conn.execute("DELETE FROM orders WHERE id = ?", (order_id,))
        return {"deleted": True, "id": order_id}


def patch_order_stage(order_id: int, data: dict) -> dict:
    stage = require_enum(data.get("stage"), "订单阶段", STAGES)
    with db_session() as conn:
        order = fetch_order(conn, order_id)
        if order["is_completed"] and stage != "shipping":
            raise ApiError(409, "已完成订单无法回退阶段。如需调整，请先恢复为进行中。")
        conn.execute(
            "UPDATE orders SET stage = ?, updated_at = ? WHERE id = ?",
            (stage, now_iso(), order_id),
        )
        return get_order_detail(conn, order_id)


def patch_order_payment(order_id: int, data: dict) -> dict:
    with db_session() as conn:
        existing = fetch_order(conn, order_id)
        deposit = parse_money(
            data.get("deposit_amount", existing["deposit_amount"]), "预付款金额",
            min_value=0.0, allow_empty=False,
        )
        if deposit > existing["amount"] + 0.004:
            raise ApiError(400, f"预付款金额不能高于订单金额（{existing['amount']:.2f} USD）。")
        deposit_paid = parse_bool(data.get("deposit_paid", existing["deposit_paid"]), "预付款到账状态")
        balance_paid = parse_bool(data.get("balance_paid", existing["balance_paid"]), "尾款到账状态")
        if "payment_due_date" in data:
            payment_due = parse_date(data.get("payment_due_date"), "尾款到期日", allow_none=True)
        else:
            payment_due = existing["payment_due_date"]
        new_balance = round_money(existing["amount"] - deposit)
        new_received = (deposit if deposit_paid else 0.0) + (new_balance if balance_paid else 0.0)
        if existing["is_completed"] and new_received + 0.004 < existing["amount"]:
            raise ApiError(409, "已完成订单需保持全额到账。如需修改收款，请先恢复为进行中。")
        conn.execute(
            """UPDATE orders SET deposit_amount=?, deposit_paid=?, balance_paid=?, payment_due_date=?,
                   updated_at=? WHERE id=?""",
            (deposit, int(deposit_paid), int(balance_paid), payment_due, now_iso(), order_id),
        )
        return get_order_detail(conn, order_id)


def patch_order_logistics(order_id: int, data: dict) -> dict:
    with db_session() as conn:
        existing = fetch_order(conn, order_id)
        method = require_enum(
            data.get("shipping_method", existing["shipping_method"]), "运输方式", SHIPPING_METHODS
        )
        status = require_enum(
            data.get("logistics_status", existing["logistics_status"]), "物流状态", LOGISTICS_STATUSES
        )
        if "ship_date" in data:
            ship_date = parse_date(data.get("ship_date"), "发货日期", allow_none=True)
        else:
            ship_date = existing["ship_date"]
        tracking_no = clean_text(
            data.get("tracking_no", existing["tracking_no"]), "运单号", max_len=100
        )
        if existing["is_completed"] and status != "signed":
            raise ApiError(409, "已完成订单需保持「已签收」状态。如需修改物流，请先恢复为进行中。")
        conn.execute(
            """UPDATE orders SET shipping_method=?, logistics_status=?, ship_date=?, tracking_no=?,
                   updated_at=? WHERE id=?""",
            (method, status, ship_date, tracking_no, now_iso(), order_id),
        )
        return get_order_detail(conn, order_id)


def patch_order_completion(order_id: int, data: dict) -> dict:
    if "is_completed" not in data:
        raise ApiError(400, "缺少订单完成状态。")
    completed = parse_bool(data["is_completed"], "订单完成状态")
    with db_session() as conn:
        order = fetch_order(conn, order_id)
        stamp = now_iso()
        if completed:
            if order["is_completed"]:
                return get_order_detail(conn, order_id)
            if order["stage"] != "shipping":
                raise ApiError(409, "订单进入「出货」环节后才能完成。")
            if order["payment_status"] != "paid":
                raise ApiError(409, "订单尚未全额收款，请先在付款管理中确认预付款与尾款均已到账。")
            if order["logistics_status"] != "signed":
                raise ApiError(409, "物流尚未签收，请先将物流状态更新为「已签收」。")
            conn.execute(
                "UPDATE orders SET is_completed=1, completed_at=?, updated_at=? WHERE id=?",
                (stamp, stamp, order_id),
            )
        else:
            if not order["is_completed"]:
                return get_order_detail(conn, order_id)
            conn.execute(
                "UPDATE orders SET is_completed=0, completed_at=NULL, updated_at=? WHERE id=?",
                (stamp, order_id),
            )
        return get_order_detail(conn, order_id)


# ---------------------------------------------------------------------------
# Follow-ups
# ---------------------------------------------------------------------------

def validate_followup(data: dict, conn: sqlite3.Connection, existing: dict | None = None) -> dict:
    customer_id = require_id(data.get("customer_id"), "客户")
    if conn.execute("SELECT id FROM customers WHERE id = ?", (customer_id,)).fetchone() is None:
        raise ApiError(400, "所选客户不存在，请重新选择。")
    raw_order = data.get("order_id")
    if raw_order in (None, ""):
        order_id = None
    else:
        order_id = require_id(raw_order, "关联订单")
        order_row = conn.execute("SELECT id, customer_id FROM orders WHERE id = ?", (order_id,)).fetchone()
        if order_row is None:
            raise ApiError(400, "所选关联订单不存在，请重新选择。")
        if int(order_row["customer_id"]) != customer_id:
            raise ApiError(400, "关联订单不属于所选客户，请重新选择。")
    contact_time = parse_contact_time(data.get("contact_time"))
    method = require_enum(data.get("method"), "沟通方式", FOLLOWUP_METHODS)
    content = clean_text(data.get("content"), "沟通内容", required=True, max_len=3000)
    next_todo = clean_text(data.get("next_todo"), "后续待办", max_len=1000)
    next_follow_date = parse_date(data.get("next_follow_date"), "下次跟进日期", allow_none=True)
    if "todo_done" in data:
        todo_done = parse_bool(data.get("todo_done"), "待办状态")
    else:
        todo_done = existing["todo_done"] if existing else False
    if not next_todo:
        todo_done = True
        next_follow_date = None
    return {
        "customer_id": customer_id, "order_id": order_id, "contact_time": contact_time,
        "method": method, "content": content, "next_todo": next_todo,
        "next_follow_date": next_follow_date, "todo_done": int(todo_done),
    }


def get_followup(conn: sqlite3.Connection, followup_id: int) -> dict:
    row = conn.execute(FOLLOWUP_SELECT + " WHERE f.id = ?", (followup_id,)).fetchone()
    if row is None:
        raise ApiError(404, "跟进记录不存在或已被删除。")
    return enrich_followup(row)


def create_followup(data: dict) -> dict:
    with db_session() as conn:
        clean = validate_followup(data, conn)
        stamp = now_iso()
        cur = conn.execute(
            """INSERT INTO followups(customer_id,order_id,contact_time,method,content,next_todo,
                   next_follow_date,todo_done,created_at,updated_at)
               VALUES(:customer_id,:order_id,:contact_time,:method,:content,:next_todo,
                   :next_follow_date,:todo_done,:created_at,:updated_at)""",
            {**clean, "created_at": stamp, "updated_at": stamp},
        )
        return get_followup(conn, int(cur.lastrowid))


def update_followup(followup_id: int, data: dict) -> dict:
    with db_session() as conn:
        existing = get_followup(conn, followup_id)
        clean = validate_followup(data, conn, existing)
        conn.execute(
            """UPDATE followups SET customer_id=:customer_id, order_id=:order_id,
                   contact_time=:contact_time, method=:method, content=:content,
                   next_todo=:next_todo, next_follow_date=:next_follow_date, todo_done=:todo_done,
                   updated_at=:updated_at WHERE id=:id""",
            {**clean, "updated_at": now_iso(), "id": followup_id},
        )
        return get_followup(conn, followup_id)


def patch_followup_todo(followup_id: int, data: dict) -> dict:
    if "todo_done" not in data:
        raise ApiError(400, "缺少待办状态。")
    done = parse_bool(data["todo_done"], "待办状态")
    with db_session() as conn:
        existing = get_followup(conn, followup_id)
        if not existing["next_todo"].strip():
            raise ApiError(400, "这条跟进记录没有待办事项。")
        conn.execute(
            "UPDATE followups SET todo_done=?, updated_at=? WHERE id=?",
            (int(done), now_iso(), followup_id),
        )
        return get_followup(conn, followup_id)


def delete_followup(followup_id: int) -> dict:
    with db_session() as conn:
        if conn.execute("SELECT id FROM followups WHERE id = ?", (followup_id,)).fetchone() is None:
            raise ApiError(404, "跟进记录不存在或已被删除。")
        conn.execute("DELETE FROM followups WHERE id = ?", (followup_id,))
        return {"deleted": True, "id": followup_id}


# ---------------------------------------------------------------------------
# Exceptions
# ---------------------------------------------------------------------------

def validate_exception(data: dict, conn: sqlite3.Connection, existing: dict | None = None) -> dict:
    order_id = require_id(data.get("order_id"), "关联订单")
    if conn.execute("SELECT id FROM orders WHERE id = ?", (order_id,)).fetchone() is None:
        raise ApiError(400, "所选关联订单不存在，请重新选择。")
    etype = require_enum(data.get("type"), "异常类型", EXCEPTION_TYPES)
    severity = require_enum(data.get("severity"), "严重程度", SEVERITIES)
    description = clean_text(data.get("description"), "异常描述", required=True, max_len=3000)
    occurred_at = parse_date(data.get("occurred_at"), "发生日期", required=True)
    status = require_enum(data.get("status", "open"), "处理状态", EXCEPTION_STATUSES)
    resolution = clean_text(data.get("resolution"), "处理结果", max_len=3000)
    if status == "resolved" and not resolution:
        raise ApiError(400, "请填写处理结果，再标记为已解决。")
    if status == "open":
        resolution = ""
        resolved_at = None
    else:
        if existing and existing["status"] == "resolved" and existing.get("resolved_at"):
            resolved_at = existing["resolved_at"]
        else:
            resolved_at = now_iso()
    return {
        "order_id": order_id, "type": etype, "severity": severity,
        "description": description, "occurred_at": occurred_at, "status": status,
        "resolution": resolution, "resolved_at": resolved_at,
    }


def create_exception(data: dict) -> dict:
    with db_session() as conn:
        clean = validate_exception(data, conn)
        stamp = now_iso()
        cur = conn.execute(
            """INSERT INTO exceptions(order_id,type,severity,description,occurred_at,status,
                   resolution,resolved_at,created_at,updated_at)
               VALUES(:order_id,:type,:severity,:description,:occurred_at,:status,
                   :resolution,:resolved_at,:created_at,:updated_at)""",
            {**clean, "created_at": stamp, "updated_at": stamp},
        )
        return fetch_exception(conn, int(cur.lastrowid))


def update_exception(exception_id: int, data: dict) -> dict:
    with db_session() as conn:
        existing = fetch_exception(conn, exception_id)
        clean = validate_exception(data, conn, existing)
        conn.execute(
            """UPDATE exceptions SET order_id=:order_id,type=:type,severity=:severity,
                   description=:description,occurred_at=:occurred_at,status=:status,
                   resolution=:resolution,resolved_at=:resolved_at,updated_at=:updated_at
               WHERE id=:id""",
            {**clean, "updated_at": now_iso(), "id": exception_id},
        )
        return fetch_exception(conn, exception_id)


def delete_exception(exception_id: int) -> dict:
    with db_session() as conn:
        if conn.execute("SELECT id FROM exceptions WHERE id = ?", (exception_id,)).fetchone() is None:
            raise ApiError(404, "异常记录不存在或已被删除。")
        conn.execute("DELETE FROM exceptions WHERE id = ?", (exception_id,))
        return {"deleted": True, "id": exception_id}


# ---------------------------------------------------------------------------
# Dashboard and module views
# ---------------------------------------------------------------------------

def next_order_no(conn: sqlite3.Connection) -> str:
    year = today_local().year
    prefix = f"TD-{year}-"
    rows = conn.execute("SELECT order_no FROM orders WHERE order_no LIKE ?", (prefix + "%",)).fetchall()
    highest = 0
    for row in rows:
        suffix = row["order_no"][len(prefix):]
        if suffix.isdigit():
            highest = max(highest, int(suffix))
    return f"{prefix}{highest + 1:03d}"


def get_meta() -> dict:
    today = today_local()
    with db_session() as conn:
        next_no = next_order_no(conn)
    return {
        "app": APP_NAME, "version": VERSION, "today": today.isoformat(),
        "next_order_no": next_no,
        "enums": {
            "stages": STAGES, "shipping_methods": SHIPPING_METHODS,
            "logistics_statuses": LOGISTICS_STATUSES, "followup_methods": FOLLOWUP_METHODS,
            "exception_types": EXCEPTION_TYPES, "severities": SEVERITIES,
            "exception_statuses": EXCEPTION_STATUSES,
        },
        "alert_window_days": ALERT_WINDOW_DAYS,
    }


def get_dashboard() -> dict:
    with db_session() as conn:
        orders = fetch_orders(conn)
        alerts = build_alerts(orders)
        payments = payment_summary(orders)
        upcoming = fetch_followups(conn, pending_only=True, limit=6)
    today = today_local()
    active = [o for o in orders if not o["is_completed"]]
    completed = [o for o in orders if o["is_completed"]]
    pipeline = []
    for stage in STAGES:
        stage_orders = [o for o in active if o["stage"] == stage]
        pipeline.append({
            "stage": stage, "count": len(stage_orders),
            "amount": round_money(sum(o["amount"] for o in stage_orders)),
        })
    stats = {
        "active_orders": len(active),
        "completed_orders": len(completed),
        "total_orders": len(orders),
        "active_amount": round_money(sum(o["amount"] for o in active)),
        "total_amount": round_money(sum(o["amount"] for o in orders)),
        "overdue_orders": alerts["summary"]["overdue"],
        "due_today_orders": alerts["summary"]["due_today"],
        "due_soon_orders": alerts["summary"]["due_soon"],
        "alert_total": alerts["summary"]["total"],
    }
    return {
        "today": today.isoformat(), "stats": stats, "pipeline": pipeline,
        "payment_summary": payments, "alert_preview": alerts["items"][:4],
        "upcoming_todos": upcoming,
    }


def get_alerts() -> dict:
    with db_session() as conn:
        orders = fetch_orders(conn)
    payload = build_alerts(orders)
    payload["today"] = today_local().isoformat()
    return payload


def get_payments() -> dict:
    with db_session() as conn:
        orders = fetch_orders(conn)
    items = [o for o in orders if o["is_receivable"] or o["is_completed"]]
    stage_weight = {"shipping": 0, "production": 1, "confirmed": 2}
    status_weight = {"overdue": 0, "unpaid": 1, "partial": 2, "paid": 3}
    items.sort(key=lambda o: (
        1 if o["is_completed"] else 0,
        status_weight.get(o["payment_status"], 9),
        stage_weight.get(o["stage"], 9),
        o["expected_delivery_date"],
    ))
    return {"items": items, "summary": payment_summary(orders), "today": today_local().isoformat()}


def get_logistics() -> dict:
    with db_session() as conn:
        orders = fetch_orders(conn)
    items = [
        o for o in orders
        if o["is_completed"] or o["stage"] in ("confirmed", "production", "shipping")
        or o["logistics_status"] != "not_shipped"
    ]
    status_weight = {
        "in_transit": 0, "customs": 1, "out_for_delivery": 2, "exception": 3,
        "booked": 4, "signed": 5, "not_shipped": 6,
    }
    items.sort(key=lambda o: (
        1 if o["is_completed"] else 0,
        status_weight.get(o["logistics_status"], 9),
        o["expected_delivery_date"],
    ))
    counts = {status: 0 for status in LOGISTICS_STATUSES}
    for o in items:
        counts[o["logistics_status"]] = counts.get(o["logistics_status"], 0) + 1
    summary = {
        "counts": counts,
        "pending": counts["not_shipped"],
        "booked": counts["booked"],
        "in_transit": counts["in_transit"] + counts["customs"] + counts["out_for_delivery"],
        "signed": counts["signed"],
        "exception": counts["exception"],
        "total": len(items),
    }
    return {"items": items, "summary": summary, "today": today_local().isoformat()}


def get_exceptions_view() -> dict:
    with db_session() as conn:
        items = fetch_exceptions(conn)
    summary = {
        "total": len(items),
        "open": sum(1 for e in items if e["status"] == "open"),
        "resolved": sum(1 for e in items if e["status"] == "resolved"),
        "high_open": sum(1 for e in items if e["status"] == "open" and e["severity"] == "high"),
    }
    return {"items": items, "summary": summary, "today": today_local().isoformat()}


# ---------------------------------------------------------------------------
# Mail Lab — zero-basis business email practice
# ---------------------------------------------------------------------------

def _json_object(raw: str | None) -> dict:
    if not raw:
        return {}
    try:
        parsed = json.loads(raw)
        return parsed if isinstance(parsed, dict) else {}
    except (TypeError, ValueError):
        return {}


def _require_scenario(key: str) -> dict:
    scenario = mail_lab.get_scenario(key)
    if scenario is None:
        raise ApiError(404, "练习场景不存在，可能已被移除。")
    return scenario


def _ensure_practice_row(conn: sqlite3.Connection, key: str) -> None:
    stamp = now_iso()
    conn.execute(
        "INSERT OR IGNORE INTO practice_progress(scenario_key, created_at, updated_at) VALUES(?,?,?)",
        (key, stamp, stamp),
    )


def _practice_progress(conn: sqlite3.Connection, key: str) -> dict:
    scenario = _require_scenario(key)
    row = conn.execute(
        "SELECT * FROM practice_progress WHERE scenario_key = ?", (key,)
    ).fetchone()
    totals = conn.execute(
        """SELECT COUNT(*) AS submission_count,
                  COALESCE(MAX(score), 0) AS best_score,
                  COALESCE(SUM(word_count), 0) AS total_words
           FROM practice_submissions WHERE scenario_key = ?""",
        (key,),
    ).fetchone()
    recent = conn.execute(
        """SELECT id, subject, word_count, score, created_at
           FROM practice_submissions WHERE scenario_key = ? ORDER BY id DESC LIMIT 20""",
        (key,),
    ).fetchall()
    submissions = [dict(r) for r in recent]
    guided_done = bool(row["guided_done"]) if row else False
    fill_done = bool(row["fill_done"]) if row else False
    guide_step = int(row["guide_step"]) if row else 0
    guide_step = max(0, min(guide_step, len(scenario["steps"]) - 1))
    submission_count = int(totals["submission_count"])
    fill_attempts = int(row["fill_attempts"]) if row else 0
    fill_answers = _json_object(row["fill_answers"]) if row else {}
    fill_results = _json_object(row["fill_results"]) if row else {}
    latest_feedback = None
    if row and row["latest_feedback"]:
        try:
            latest_feedback = json.loads(row["latest_feedback"])
        except (TypeError, ValueError):
            latest_feedback = None
    if not guided_done:
        next_stage = "guide"
    elif not fill_done:
        next_stage = "fill"
    else:
        next_stage = "write"
    return {
        "guided_done": guided_done,
        "guide_step": guide_step,
        "guide_total": len(scenario["steps"]),
        "fill_done": fill_done,
        "fill_attempts": fill_attempts,
        "fill_answers": fill_answers,
        "fill_results": fill_results,
        "draft_subject": row["draft_subject"] if row else "",
        "draft_body": row["draft_body"] if row else "",
        "submission_count": submission_count,
        "best_score": int(totals["best_score"]),
        "latest_score": submissions[0]["score"] if submissions else None,
        "total_words": int(totals["total_words"]),
        "latest_feedback": latest_feedback,
        "submissions": submissions,
        "next_stage": next_stage,
        "completed": bool(guided_done and fill_done and submission_count > 0),
        "completion_percent": int(round(((1 if guided_done else 0) + (1 if fill_done else 0) + (1 if submission_count > 0 else 0)) / 3 * 100)),
    }


def get_practice_overview() -> dict:
    items = []
    with db_session() as conn:
        for base in mail_lab.scenario_list():
            full = _practice_progress(conn, base["key"])
            started = bool(
                full["guided_done"] or full["guide_step"] > 0 or full["fill_attempts"] > 0
                or full["submission_count"] > 0 or full["draft_subject"] or full["draft_body"]
            )
            if not full["guided_done"]:
                action_label = "继续带写" if full["guide_step"] > 0 else "开始带写"
            elif not full["fill_done"]:
                action_label = "继续填词" if full["fill_attempts"] > 0 else "开始填词"
            elif full["submission_count"] == 0:
                action_label = "独立写作"
            else:
                action_label = "再写一稿"
            progress = {
                "guided_done": full["guided_done"], "guide_step": full["guide_step"],
                "guide_total": full["guide_total"], "fill_done": full["fill_done"],
                "fill_attempts": full["fill_attempts"], "submission_count": full["submission_count"],
                "best_score": full["best_score"], "latest_score": full["latest_score"],
                "completed": full["completed"], "completion_percent": full["completion_percent"],
                "started": started, "next_stage": full["next_stage"], "action_label": action_label,
            }
            items.append({**base, "progress": progress})
    started_items = [i for i in items if i["progress"]["started"]]
    completed_items = [i for i in items if i["progress"]["completed"]]
    submitted = [i for i in items if i["progress"]["submission_count"] > 0]
    best_scores = [i["progress"]["best_score"] for i in submitted if i["progress"]["best_score"]]
    stats = {
        "total_scenarios": len(items),
        "started_scenarios": len(started_items),
        "guided_done_scenarios": sum(1 for i in items if i["progress"]["guided_done"]),
        "fill_done_scenarios": sum(1 for i in items if i["progress"]["fill_done"]),
        "submitted_scenarios": len(submitted),
        "completed_scenarios": len(completed_items),
        "total_submissions": sum(i["progress"]["submission_count"] for i in items),
        "average_best_score": round(sum(best_scores) / len(best_scores), 1) if best_scores else None,
    }
    next_recommended = next((i for i in items if i["progress"]["started"] and not i["progress"]["completed"]), None)
    if next_recommended is None:
        next_recommended = next((i for i in items if not i["progress"]["started"]), None)
    return {
        "items": items, "stats": stats,
        "next_recommended": next_recommended["key"] if next_recommended else None,
        "today": today_local().isoformat(),
    }


def get_practice_detail(key: str) -> dict:
    scenario = _require_scenario(key)
    payload = mail_lab.public_scenario(scenario)
    with db_session() as conn:
        payload["progress"] = _practice_progress(conn, key)
    return payload


def update_practice_guide(key: str, data: dict) -> dict:
    scenario = _require_scenario(key)
    last_step = len(scenario["steps"]) - 1
    step = parse_int(data.get("step"), "讲解步骤", min_value=0, max_value=last_step)
    completed = parse_bool(data.get("completed", False), "完成状态")
    if completed and step != last_step:
        raise ApiError(400, "请完成最后一步讲解后再进入填词练习。")
    with db_session() as conn:
        _ensure_practice_row(conn, key)
        row = conn.execute(
            "SELECT guided_done FROM practice_progress WHERE scenario_key = ?", (key,)
        ).fetchone()
        guided_done = bool(row["guided_done"]) or completed
        conn.execute(
            "UPDATE practice_progress SET guide_step = ?, guided_done = ?, updated_at = ? WHERE scenario_key = ?",
            (step, int(guided_done), now_iso(), key),
        )
        progress = _practice_progress(conn, key)
    return {"progress": progress}


def check_practice_fill(key: str, data: dict) -> dict:
    scenario = _require_scenario(key)
    answers = data.get("answers")
    if not isinstance(answers, dict):
        raise ApiError(400, "请提交填空答案。")
    normalized_inputs: dict[str, str] = {}
    for blank in scenario["_fill_specs"]:
        value = answers.get(blank["id"], "")
        if value is None:
            value = ""
        if not isinstance(value, str):
            raise ApiError(400, "填空答案必须是文本。")
        if len(value) > 300:
            raise ApiError(400, "单个填空答案过长，请检查是否填错位置。")
        normalized_inputs[blank["id"]] = value
    with db_session() as conn:
        row = conn.execute(
            "SELECT guided_done, fill_done, fill_attempts FROM practice_progress WHERE scenario_key = ?",
            (key,),
        ).fetchone()
        if row is None or not bool(row["guided_done"]):
            raise ApiError(409, "请先完成第一步「带写讲解」，再来做填词练习。")
        result = mail_lab.check_fill_answers(scenario, normalized_inputs)
        fill_done = bool(row["fill_done"]) or result["all_correct"]
        conn.execute(
            """UPDATE practice_progress
               SET fill_done = ?, fill_answers = ?, fill_results = ?, fill_attempts = fill_attempts + 1, updated_at = ?
               WHERE scenario_key = ?""",
            (
                int(fill_done),
                json.dumps(result["answers"], ensure_ascii=False),
                json.dumps(result["results"], ensure_ascii=False),
                now_iso(), key,
            ),
        )
        progress = _practice_progress(conn, key)
    return {
        "correct_count": result["correct_count"],
        "total": result["total"],
        "all_correct": result["all_correct"],
        "results": result["results"],
        "progress": progress,
    }


def save_practice_draft(key: str, data: dict) -> dict:
    _require_scenario(key)
    subject = clean_text(data.get("subject", ""), "邮件主题草稿", max_len=300)
    body = clean_text(data.get("body", ""), "邮件正文草稿", max_len=12000)
    with db_session() as conn:
        _ensure_practice_row(conn, key)
        stamp = now_iso()
        conn.execute(
            "UPDATE practice_progress SET draft_subject = ?, draft_body = ?, updated_at = ? WHERE scenario_key = ?",
            (subject, body, stamp, key),
        )
        progress = _practice_progress(conn, key)
    return {"saved_at": stamp, "progress": progress}


def submit_practice_writing(key: str, data: dict) -> dict:
    scenario = _require_scenario(key)
    subject = clean_text(data.get("subject"), "邮件主题", required=True, max_len=300)
    body = clean_text(data.get("body"), "英文邮件正文", required=True, max_len=12000)
    if len(body) < 20:
        raise ApiError(400, "邮件正文太短了，请先完整写完这封邮件再提交。")
    with db_session() as conn:
        _ensure_practice_row(conn, key)
        row = conn.execute(
            "SELECT guided_done, fill_done FROM practice_progress WHERE scenario_key = ?", (key,)
        ).fetchone()
        if not bool(row["guided_done"]):
            raise ApiError(409, "请先完成第一步「带写讲解」，再进行独立写作。")
        if not bool(row["fill_done"]):
            raise ApiError(409, "请先完成第二步「填词练习」，再进行独立写作。")
        feedback = mail_lab.analyze_writing(scenario, subject, body)
        stamp = now_iso()
        cur = conn.execute(
            """INSERT INTO practice_submissions(scenario_key, subject, body, word_count, score, feedback_json, created_at)
               VALUES(?,?,?,?,?,?,?)""",
            (
                key, subject, body, feedback["word_count"], feedback["score"],
                json.dumps(feedback, ensure_ascii=False), stamp,
            ),
        )
        conn.execute(
            """UPDATE practice_progress
               SET draft_subject = ?, draft_body = ?, latest_feedback = ?, updated_at = ?
               WHERE scenario_key = ?""",
            (subject, body, json.dumps(feedback, ensure_ascii=False), stamp, key),
        )
        progress = _practice_progress(conn, key)
    return {"submission_id": int(cur.lastrowid), "feedback": feedback, "progress": progress}


# ---------------------------------------------------------------------------
# HTTP layer
# ---------------------------------------------------------------------------

class TrackerHandler(BaseHTTPRequestHandler):
    server_version = f"MaoTu/{VERSION}"
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt, *args):  # noqa: N802 - stdlib signature
        sys.stderr.write("%s %s\n" % (self.log_date_time_string(), fmt % args))
        sys.stderr.flush()

    # ---- response helpers -------------------------------------------------
    def _send(self, status: int, body: bytes, content_type: str, *, cache: str = "no-store", head=False):
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", cache)
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("X-Frame-Options", "SAMEORIGIN")
        self.end_headers()
        if not head:
            self.wfile.write(body)

    def _json(self, status: int, payload):
        body = json.dumps(payload, ensure_ascii=False, allow_nan=False).encode("utf-8")
        self._send(status, body, "application/json; charset=utf-8")

    def _error(self, status: int, message: str, fields: dict | None = None):
        self._json(status, {"error": {"message": message, "fields": fields or {}}})

    def _read_json(self) -> dict:
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            raise ApiError(400, "请求格式不正确。") from None
        if length <= 0:
            return {}
        if length > 1_000_000:
            raise ApiError(413, "请求内容过大，请精简后重试。")
        raw = self.rfile.read(length)
        try:
            data = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            raise ApiError(400, "请求内容不是有效的 JSON。") from None
        if not isinstance(data, dict):
            raise ApiError(400, "请求内容格式不正确。")
        return data

    # ---- static files -----------------------------------------------------
    def _serve_static(self, path: str, head=False):
        if path in ("", "/"):
            rel = "index.html"
        else:
            rel = unquote(path).lstrip("/")
        if rel == "favicon.ico":
            rel = "favicon.svg"
        try:
            target = (STATIC_DIR / rel).resolve()
            target.relative_to(STATIC_DIR.resolve())
        except (ValueError, OSError):
            self._send(403, b"Forbidden", "text/plain; charset=utf-8", head=head)
            return
        if not target.is_file():
            # Unknown non-asset paths fall back to the single-page shell.
            if "." not in Path(rel).name:
                target = STATIC_DIR / "index.html"
            else:
                self._send(404, b"Not Found", "text/plain; charset=utf-8", head=head)
                return
        ctype = mimetypes.guess_type(str(target))[0] or "application/octet-stream"
        if target.suffix in (".html", ".css", ".js", ".svg", ".json"):
            ctype += "; charset=utf-8"
        try:
            body = target.read_bytes()
        except OSError:
            self._send(404, b"Not Found", "text/plain; charset=utf-8", head=head)
            return
        self._send(200, body, ctype, cache="no-cache", head=head)

    # ---- API routing ------------------------------------------------------
    def _dispatch_api(self, method: str, path: str, query: dict):
        parts = [unquote(p) for p in path.split("/") if p]
        if parts == ["api", "health"] and method == "GET":
            return 200, {"ok": True, "app": APP_NAME, "version": VERSION}
        if parts == ["api", "meta"] and method == "GET":
            return 200, get_meta()
        if parts == ["api", "dashboard"] and method == "GET":
            return 200, get_dashboard()
        if parts == ["api", "alerts"] and method == "GET":
            return 200, get_alerts()
        if parts == ["api", "payments"] and method == "GET":
            return 200, get_payments()
        if parts == ["api", "logistics"] and method == "GET":
            return 200, get_logistics()

        # ---- mail lab (zero-basis business email practice) ----
        if parts == ["api", "practice"] and method == "GET":
            return 200, get_practice_overview()
        if len(parts) >= 3 and parts[:2] == ["api", "practice"]:
            key = parts[2]
            if len(parts) == 3 and method == "GET":
                return 200, get_practice_detail(key)
            if len(parts) == 4 and method == "PUT":
                if parts[3] == "guide":
                    return 200, update_practice_guide(key, self._read_json())
                if parts[3] == "draft":
                    return 200, save_practice_draft(key, self._read_json())
            if len(parts) == 4 and method == "POST" and parts[3] == "submit":
                return 201, submit_practice_writing(key, self._read_json())
            if len(parts) == 5 and method == "POST" and parts[3:] == ["fill", "check"]:
                return 200, check_practice_fill(key, self._read_json())

        # ---- customers ----
        if parts == ["api", "customers"]:
            if method == "GET":
                with db_session() as conn:
                    return 200, {"items": list_customers(conn), "today": today_local().isoformat()}
            if method == "POST":
                return 201, create_customer(self._read_json())
        if len(parts) == 3 and parts[:2] == ["api", "customers"] and parts[2].isdigit():
            cid = int(parts[2])
            if method == "GET":
                with db_session() as conn:
                    return 200, get_customer_detail(conn, cid)
            if method == "PUT":
                return 200, update_customer(cid, self._read_json())
            if method == "DELETE":
                return 200, delete_customer(cid)

        # ---- follow-ups ----
        if parts == ["api", "followups"]:
            if method == "GET":
                q = query
                customer_id = int(q["customer_id"][0]) if q.get("customer_id", [""])[0].isdigit() else None
                order_id = int(q["order_id"][0]) if q.get("order_id", [""])[0].isdigit() else None
                pending_only = q.get("pending", ["0"])[0] in ("1", "true")
                with db_session() as conn:
                    items = fetch_followups(
                        conn, customer_id=customer_id, order_id=order_id, pending_only=pending_only
                    )
                return 200, {"items": items, "today": today_local().isoformat()}
            if method == "POST":
                return 201, create_followup(self._read_json())
        if len(parts) == 3 and parts[:2] == ["api", "followups"] and parts[2].isdigit():
            fid = int(parts[2])
            if method == "GET":
                with db_session() as conn:
                    return 200, get_followup(conn, fid)
            if method == "PUT":
                return 200, update_followup(fid, self._read_json())
            if method == "DELETE":
                return 200, delete_followup(fid)
        if len(parts) == 4 and parts[:2] == ["api", "followups"] and parts[2].isdigit() and parts[3] == "todo":
            if method == "PATCH":
                return 200, patch_followup_todo(int(parts[2]), self._read_json())

        # ---- orders ----
        if parts == ["api", "orders"]:
            if method == "GET":
                with db_session() as conn:
                    return 200, {"items": fetch_orders(conn), "today": today_local().isoformat()}
            if method == "POST":
                return 201, create_order(self._read_json())
        if len(parts) == 3 and parts[:2] == ["api", "orders"] and parts[2].isdigit():
            oid = int(parts[2])
            if method == "GET":
                with db_session() as conn:
                    return 200, get_order_detail(conn, oid)
            if method == "PUT":
                return 200, update_order(oid, self._read_json())
            if method == "DELETE":
                return 200, delete_order(oid)
        if len(parts) == 4 and parts[:2] == ["api", "orders"] and parts[2].isdigit():
            oid, action = int(parts[2]), parts[3]
            if method == "PATCH":
                if action == "stage":
                    return 200, patch_order_stage(oid, self._read_json())
                if action == "payment":
                    return 200, patch_order_payment(oid, self._read_json())
                if action == "logistics":
                    return 200, patch_order_logistics(oid, self._read_json())
                if action == "completion":
                    return 200, patch_order_completion(oid, self._read_json())

        # ---- exceptions ----
        if parts == ["api", "exceptions"]:
            if method == "GET":
                return 200, get_exceptions_view()
            if method == "POST":
                return 201, create_exception(self._read_json())
        if len(parts) == 3 and parts[:2] == ["api", "exceptions"] and parts[2].isdigit():
            eid = int(parts[2])
            if method == "GET":
                with db_session() as conn:
                    return 200, fetch_exception(conn, eid)
            if method == "PUT":
                return 200, update_exception(eid, self._read_json())
            if method == "DELETE":
                return 200, delete_exception(eid)

        raise ApiError(404, "接口不存在。")

    def _handle(self, method: str):
        parsed = urlparse(self.path)
        path = parsed.path
        try:
            if path.startswith("/api/") or path == "/api":
                query = parse_qs(parsed.query)
                status, payload = self._dispatch_api(method, path, query)
                self._json(status, payload)
            elif method in ("GET", "HEAD"):
                self._serve_static(path, head=(method == "HEAD"))
            else:
                self._error(405, "不支持的请求方式。")
        except ApiError as exc:
            if exc.status == 405:
                pass
            self._error(exc.status, exc.message, exc.fields)
        except sqlite3.IntegrityError as exc:
            sys.stderr.write(f"Integrity error: {exc}\n")
            self._error(409, "数据冲突：请检查订单编号是否重复，或关联的数据是否仍然存在。")
        except (BrokenPipeError, ConnectionResetError):
            pass
        except Exception as exc:  # noqa: BLE001
            sys.stderr.write("Unhandled error:\n" + traceback.format_exc())
            try:
                self._error(500, "服务器处理请求时出现异常，请稍后重试。")
            except Exception:  # noqa: BLE001
                pass

    def do_GET(self):  # noqa: N802
        self._handle("GET")

    def do_HEAD(self):  # noqa: N802
        self._handle("HEAD")

    def do_POST(self):  # noqa: N802
        self._handle("POST")

    def do_PUT(self):  # noqa: N802
        self._handle("PUT")

    def do_PATCH(self):  # noqa: N802
        self._handle("PATCH")

    def do_DELETE(self):  # noqa: N802
        self._handle("DELETE")

    def do_OPTIONS(self):  # noqa: N802
        self.send_response(204)
        self.send_header("Allow", "GET, HEAD, POST, PUT, PATCH, DELETE, OPTIONS")
        self.send_header("Content-Length", "0")
        self.end_headers()


class TrackerServer(ThreadingHTTPServer):
    daemon_threads = True
    allow_reuse_address = True


def main(argv: list[str] | None = None) -> int:
    global DB_PATH
    parser = argparse.ArgumentParser(description=APP_NAME)
    parser.add_argument("--host", default=os.environ.get("TRADE_HOST", "127.0.0.1"))
    parser.add_argument("--port", type=int, default=int(os.environ.get("TRADE_PORT", "8787")))
    parser.add_argument("--db", default=os.environ.get("TRADE_DB", str(DEFAULT_DB)))
    args = parser.parse_args(argv)
    DB_PATH = Path(args.db).expanduser().resolve()
    if not STATIC_DIR.is_dir():
        sys.stderr.write(f"Static directory not found: {STATIC_DIR}\n")
        return 2
    init_db()
    try:
        httpd = TrackerServer((args.host, args.port), TrackerHandler)
    except OSError as exc:
        sys.stderr.write(
            f"无法启动服务：{args.host}:{args.port} 可能已被占用（{exc}）。\n"
            "提示：可以设置环境变量 TRADE_PORT 使用其他端口。\n"
        )
        return 1
    url = f"http://{args.host}:{args.port}"
    sys.stdout.write(
        f"{APP_NAME} v{VERSION}\n"
        f"服务地址: {url}\n"
        f"数据文件: {DB_PATH}\n"
        "按 Ctrl+C 停止服务。\n"
    )
    sys.stdout.flush()
    try:
        httpd.serve_forever(poll_interval=0.25)
    except KeyboardInterrupt:
        sys.stdout.write("\n正在停止服务...\n")
    finally:
        httpd.server_close()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
