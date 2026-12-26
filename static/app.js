/* 贸途 · 外贸跟单工作台 — frontend application (vanilla JS, no build step). */
(() => {
  "use strict";

  // ---------------------------------------------------------------------
  // Icons — lightweight inline lucide-style outlines
  // ---------------------------------------------------------------------
  const ICON_PATHS = {
    dashboard:
      '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    users:
      '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    orders:
      '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
    bell:
      '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    wallet:
      '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>',
    truck:
      '<path d="M14 18V6a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h1"/><path d="M14 9h4l4 4v4a1 1 0 0 1-1 1h-1"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/><path d="M9 18h6"/>',
    alertTriangle:
      '<path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4M12 17h.01"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.2-3.2"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowRight: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    calendar:
      '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    phone:
      '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92Z"/>',
    messageCircle: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
    messageSquare:
      '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2Z"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    trash:
      '<path d="M3 6h18M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    alertCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16h.01"/>',
    package:
      '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5M12 22V12"/>',
    send: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
    ship: '<path d="M3 15h18l-2 5H5l-2-5Z"/><path d="M5 15V9h14v6"/><path d="M12 9V4M8 12h8"/>',
    globe:
      '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    banknote:
      '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    receipt:
      '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z"/><path d="M8 7h8M8 11h8M8 15h5"/>',
    list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    columns:
      '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>',
    clipboardCheck:
      '<rect x="8" y="2" width="8" height="4" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="m9 14 2 2 4-4"/>',
    sparkles:
      '<path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3ZM19 16l.7 2.3L22 19l-2.3.7L19 22l-.7-2.3L16 19l2.3-.7L19 16Z"/>',
    creditCard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>',
    moreHorizontal:
      '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    refresh:
      '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
    lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    arrowLeft: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    bookOpen:
      '<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2Z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7Z"/>',
    target:
      '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    lightbulb:
      '<path d="M9 18h6M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2Z"/>',
    play: '<path d="m6 3 14 9-14 9V3Z"/>',
    fileText:
      '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"/><path d="M14 2v6h6M8 13h8M8 17h8"/>',
    circle: '<circle cx="12" cy="12" r="9"/>',
  };

  function icon(name, size = 18, cls = "") {
    const paths = ICON_PATHS[name] || ICON_PATHS.circle;
    return `<svg class="icon ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
  }

  // ---------------------------------------------------------------------
  // Enums & labels
  // ---------------------------------------------------------------------
  const STAGES = ["inquiry", "quotation", "confirmed", "production", "shipping"];
  const STAGE_META = {
    inquiry: { label: "询盘", next: "quotation" },
    quotation: { label: "报价", next: "confirmed" },
    confirmed: { label: "确认订单", next: "production" },
    production: { label: "生产", next: "shipping" },
    shipping: { label: "出货", next: null },
  };
  const PAYMENT_META = {
    unpaid: { label: "未付款", cls: "pill-coral" },
    partial: { label: "部分到账", cls: "pill-amber" },
    overdue: { label: "尾款逾期", cls: "pill-red" },
    paid: { label: "已付清", cls: "pill-green" },
  };
  const SHIPPING_METHODS = {
    undecided: { label: "待定", icon: "moreHorizontal" },
    sea_freight: { label: "海运", icon: "ship" },
    air_freight: { label: "空运", icon: "send" },
    express: { label: "国际快递", icon: "truck" },
    rail: { label: "中欧班列", icon: "package" },
    land: { label: "陆运", icon: "truck" },
    other: { label: "其他", icon: "package" },
  };
  const LOGISTICS_META = {
    not_shipped: { label: "待发货", cls: "pill-neutral" },
    booked: { label: "已订舱", cls: "pill-violet" },
    in_transit: { label: "运输中", cls: "pill-blue" },
    customs: { label: "清关中", cls: "pill-amber" },
    out_for_delivery: { label: "派送中", cls: "pill-amber" },
    signed: { label: "已签收", cls: "pill-green" },
    exception: { label: "物流异常", cls: "pill-red" },
  };
  const FOLLOWUP_METHOD_META = {
    email: { label: "邮件", icon: "mail" },
    phone: { label: "电话", icon: "phone" },
    whatsapp: { label: "WhatsApp", icon: "messageCircle" },
    wechat: { label: "微信", icon: "messageSquare" },
    meeting: { label: "会议 / 拜访", icon: "users" },
    other: { label: "其他", icon: "moreHorizontal" },
  };
  const EXCEPTION_TYPE_META = {
    delay: { label: "交期延误", icon: "clock" },
    quality: { label: "质量问题", icon: "alertCircle" },
    payment: { label: "付款异常", icon: "creditCard" },
    logistics: { label: "物流异常", icon: "truck" },
    other: { label: "其他", icon: "moreHorizontal" },
  };
  const SEVERITY_META = {
    high: { label: "高" },
    medium: { label: "中" },
    low: { label: "低" },
  };
  const PAGE_META = {
    dashboard: { title: "工作台", eyebrow: "OVERVIEW · 今日经营概览" },
    customers: { title: "客户管理", eyebrow: "CRM · 客户关系" },
    orders: { title: "订单管理", eyebrow: "ORDERS · 订单全流程" },
    alerts: { title: "交期预警", eyebrow: "DELIVERY · 交期雷达" },
    payments: { title: "付款管理", eyebrow: "FINANCE · 回款跟进" },
    logistics: { title: "物流管理", eyebrow: "LOGISTICS · 出货跟踪" },
    exceptions: { title: "异常记录", eyebrow: "EXCEPTIONS · 风险闭环" },
    practice: { title: "邮件实训", eyebrow: "MAIL LAB · 零基础商务邮件带练" },
  };
  const NAV_ITEMS = [
    { route: "dashboard", label: "工作台", icon: "dashboard" },
    { route: "customers", label: "客户管理", icon: "users" },
    { route: "orders", label: "订单管理", icon: "orders" },
    { route: "alerts", label: "交期预警", icon: "bell" },
    { route: "payments", label: "付款管理", icon: "wallet" },
    { route: "logistics", label: "物流管理", icon: "truck" },
    { route: "exceptions", label: "异常记录", icon: "alertTriangle" },
    { route: "practice", label: "邮件实训", icon: "mail" },
  ];
  const COMMON_COUNTRIES = [
    "中国", "美国", "德国", "英国", "法国", "意大利", "西班牙", "荷兰", "波兰",
    "阿联酋", "沙特阿拉伯", "澳大利亚", "新西兰", "日本", "韩国", "新加坡", "马来西亚",
    "泰国", "越南", "印度", "印度尼西亚", "墨西哥", "巴西", "加拿大", "南非", "埃及",
  ];
  const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
  const MONEY_WHOLE = new Intl.NumberFormat("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  const MONEY_CENTS = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const NUMBER_FMT = new Intl.NumberFormat("zh-CN");

  // ---------------------------------------------------------------------
  // App state
  // ---------------------------------------------------------------------
  const state = {
    meta: null,
    today: "",
    route: "dashboard",
    dashboard: null,
    customers: [],
    orders: [],
    alerts: null,
    payments: null,
    logistics: null,
    exceptions: { items: [], summary: {} },
    practiceOverview: null,
    practice: {
      activeKey: null,
      detail: null,
      stage: null,
      guideIndex: 0,
      fillValues: {},
      fillResults: {},
      fillChecked: false,
      draftSubject: "",
      draftBody: "",
      savedSubject: "",
      savedBody: "",
      saveState: "idle",
      saveTimer: null,
      editVersion: 0,
      savingPromise: null,
      submitting: false,
      showReference: false,
    },
    modalStack: [],
    filters: {
      customersSearch: "",
      customersCountry: "all",
      ordersSearch: "",
      ordersStage: "all",
      ordersStatus: "active",
      ordersView: "list",
      paymentsSearch: "",
      paymentsStatus: "all",
      logisticsSearch: "",
      logisticsStatus: "all",
      exceptionsSearch: "",
      exceptionsStatus: "all",
      exceptionsType: "all",
      alertsFilter: "all",
    },
  };

  // ---------------------------------------------------------------------
  // DOM & formatting helpers
  // ---------------------------------------------------------------------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const pageEl = () => document.getElementById("page");

  function esc(value) {
    if (value === null || value === undefined) return "";
    return String(value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[ch]));
  }

  function multiline(value) {
    return esc(value).replace(/\r?\n/g, "<br>");
  }

  function fmtMoney(value, cents) {
    const n = Number(value || 0);
    const needsCents = cents === true || Math.abs(n - Math.round(n)) > 0.004;
    return "$" + (needsCents ? MONEY_CENTS : MONEY_WHOLE).format(n);
  }

  function fmtNumber(value) {
    return NUMBER_FMT.format(Number(value || 0));
  }

  function parseIsoDate(iso) {
    const [y, m, d] = String(iso || "").slice(0, 10).split("-").map(Number);
    if (!y || !m || !d) return null;
    return new Date(y, m - 1, d);
  }

  function weekdayOf(iso) {
    const dt = parseIsoDate(iso);
    return dt ? WEEKDAYS[dt.getDay()] : "";
  }

  function fmtDateCN(iso) {
    const dt = parseIsoDate(iso);
    if (!dt) return "";
    const sameYear = String(iso).slice(0, 4) === String(state.today).slice(0, 4);
    return (sameYear ? "" : `${dt.getFullYear()}年`) + `${dt.getMonth() + 1}月${dt.getDate()}日`;
  }

  function fmtDate(iso) {
    return iso ? String(iso).slice(0, 10) : "";
  }

  function fmtDateTime(value) {
    const raw = String(value || "");
    const datePart = raw.slice(0, 10);
    const timePart = raw.slice(11, 16);
    const isToday = datePart === state.today;
    const base = isToday ? `今天 ${timePart}` : `${fmtDateCN(datePart)} ${timePart}`;
    return base;
  }

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function nowLocalInput() {
    const d = new Date();
    return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
  }

  function initialsOf(name) {
    const clean = String(name || "").trim();
    const words = clean.split(/\s+/).filter((w) => /^[A-Za-z0-9\u4e00-\u9fff]/.test(w));
    if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
    return Array.from(clean).slice(0, 2).join("").toUpperCase();
  }

  function daysDiff(fromIso, toIso) {
    const a = parseIsoDate(fromIso);
    const b = parseIsoDate(toIso);
    if (!a || !b) return 0;
    return Math.round((b - a) / 86400000);
  }

  function stagePill(stage, extra = "") {
    return `<span class="pill pill-stage stage-${stage} ${extra}">${STAGE_META[stage].label}</span>`;
  }

  function paymentDisplay(order) {
    if (!order.is_completed && ["inquiry", "quotation"].includes(order.stage) && order.payment_status === "unpaid") {
      return { label: "尚未进入付款", cls: "pill-neutral" };
    }
    return PAYMENT_META[order.payment_status] || PAYMENT_META.unpaid;
  }

  function paymentPill(order) {
    const meta = paymentDisplay(order);
    return `<span class="pill ${meta.cls}">${meta.label}</span>`;
  }

  function deliveryChip(order) {
    const n = order.days_left;
    let cls = "";
    let label = "";
    switch (order.delivery_state) {
      case "overdue":
        cls = "is-overdue";
        label = `逾期 ${-n} 天`;
        break;
      case "due_today":
        cls = "is-today";
        label = "今天到期";
        break;
      case "due_soon":
        label = n === 1 ? "明天到期" : `${n} 天后到期`;
        break;
      case "completed":
        cls = "is-completed";
        label = "已完成";
        break;
      default:
        cls = "is-normal";
        label = `余 ${n} 天`;
    }
    return `<span class="due-chip ${cls}">${label}</span>`;
  }

  function alertBadge(order) {
    switch (order.delivery_state) {
      case "overdue":
        return `<span class="alert-state-badge overdue">${icon("alertCircle", 13)}已逾期 ${-order.days_left} 天</span>`;
      case "due_today":
        return `<span class="alert-state-badge due_today">${icon("bell", 13)}今天到期</span>`;
      case "due_soon":
        return `<span class="alert-state-badge due_soon">${icon("clock", 13)}${order.days_left === 1 ? "明天到期" : `还剩 ${order.days_left} 天`}</span>`;
      default:
        return "";
    }
  }

  function todoDueBadge(item) {
    const st = item.todo_state;
    if (st === "overdue") {
      const n = daysDiff(item.next_follow_date, state.today);
      return `<span class="todo-due is-overdue">已超期 ${Math.max(1, n)} 天</span>`;
    }
    if (st === "today") return '<span class="todo-due is-today">今天跟进</span>';
    if (st === "upcoming") return `<span class="todo-due">${fmtDateCN(item.next_follow_date)}</span>`;
    if (st === "done") return '<span class="todo-due">已完成</span>';
    if (st === "open") return '<span class="todo-due is-open">待安排日期</span>';
    return "";
  }

  function progressClass(order) {
    if (order.payment_status === "paid") return "full";
    if (order.payment_status === "overdue") return "danger";
    if (order.payment_status === "unpaid") return "warm";
    return "";
  }

  function canComplete(order) {
    return (
      !order.is_completed &&
      order.stage === "shipping" &&
      order.payment_status === "paid" &&
      order.logistics_status === "signed"
    );
  }

  function pageHeading(eyebrow, title, subtitle, actions = "") {
    return `
      <section class="page-heading">
        <div class="page-heading-copy">
          <p class="eyebrow">${esc(eyebrow)}</p>
          <h1>${esc(title)}</h1>
          <p class="page-subtitle">${subtitle}</p>
        </div>
        ${actions ? `<div class="page-actions">${actions}</div>` : ""}
      </section>`;
  }

  function searchClearButton(inputId, filterKey) {
    const has = Boolean(state.filters[filterKey]);
    return `<button type="button" class="search-clear" data-action="clear-search" data-input="${inputId}" data-key="${filterKey}" aria-label="清空搜索" ${has ? "" : "hidden"}>${icon("x", 14)}</button>`;
  }

  function emptyState(iconName, title, text, actionHtml = "", compact = false, warm = false) {
    return `
      <div class="empty-state ${compact ? "compact" : ""}">
        <div class="empty-state-icon ${warm ? "warm" : ""}">${icon(iconName, compact ? 19 : 23)}</div>
        <strong>${esc(title)}</strong>
        ${text ? `<p>${esc(text)}</p>` : ""}
        ${actionHtml}
      </div>`;
  }

  // ---------------------------------------------------------------------
  // API + data refresh
  // ---------------------------------------------------------------------
  class ApiError extends Error {
    constructor(message, status = 0, fields = {}) {
      super(message);
      this.name = "ApiError";
      this.status = status;
      this.fields = fields;
    }
  }

  async function api(path, options = {}) {
    const opts = { ...options, headers: { Accept: "application/json", ...(options.headers || {}) } };
    if (opts.body !== undefined && typeof opts.body !== "string") {
      opts.headers["Content-Type"] = "application/json";
      opts.body = JSON.stringify(opts.body);
    }
    let response;
    try {
      response = await fetch(path, opts);
    } catch (_err) {
      throw new ApiError("无法连接本地服务，请确认贸途仍在运行后重试。", 0);
    }
    let data = null;
    try {
      data = await response.json();
    } catch (_err) {
      data = null;
    }
    if (!response.ok) {
      const info = data && data.error ? data.error : {};
      throw new ApiError(info.message || `请求未能完成（${response.status}）`, response.status, info.fields || {});
    }
    return data;
  }

  async function refreshData() {
    const [meta, dashboard, customers, orders, alerts, payments, logistics, exceptions, practice] = await Promise.all([
      api("/api/meta"),
      api("/api/dashboard"),
      api("/api/customers"),
      api("/api/orders"),
      api("/api/alerts"),
      api("/api/payments"),
      api("/api/logistics"),
      api("/api/exceptions"),
      api("/api/practice"),
    ]);
    state.meta = meta;
    state.today = meta.today;
    state.dashboard = dashboard;
    state.customers = customers.items || [];
    state.orders = orders.items || [];
    state.alerts = alerts;
    state.payments = payments;
    state.logistics = logistics;
    state.exceptions = exceptions;
    state.practiceOverview = practice;
  }

  // ---------------------------------------------------------------------
  // Toasts
  // ---------------------------------------------------------------------
  function toast(message, type = "success") {
    const root = document.getElementById("toastRoot");
    if (!root) return;
    const el = document.createElement("div");
    el.className = `toast ${type === "error" ? "error" : ""}`;
    el.setAttribute("role", type === "error" ? "alert" : "status");
    el.innerHTML = `<span class="toast-icon">${icon(type === "error" ? "alertCircle" : "check", 13)}</span><span>${esc(message)}</span>`;
    root.appendChild(el);
    while (root.children.length > 4) root.firstElementChild.remove();
    setTimeout(() => {
      el.classList.add("is-leaving");
      setTimeout(() => el.remove(), 280);
    }, 3300);
  }

  function notifyError(err) {
    if (err instanceof ApiError) {
      toast(err.message, "error");
    } else {
      console.error(err);
      toast("操作未能完成，请稍后重试。", "error");
    }
  }

  // ---------------------------------------------------------------------
  // Routing / shell
  // ---------------------------------------------------------------------
  function parseRoute() {
    const raw = (window.location.hash || "").replace(/^#\/?/, "").split("?")[0];
    return PAGE_META[raw] ? raw : "dashboard";
  }

  function loadPrefs() {
    try {
      const view = window.localStorage.getItem("maotu.ordersView");
      if (view === "list" || view === "board") state.filters.ordersView = view;
    } catch (_err) { /* storage may be disabled */ }
  }

  function savePrefs() {
    try {
      window.localStorage.setItem("maotu.ordersView", state.filters.ordersView);
    } catch (_err) { /* ignore */ }
  }

  function renderSidebar() {
    const nav = document.getElementById("sidebarNav");
    nav.innerHTML = NAV_ITEMS.map((item) => {
      let badge = "";
      if (item.route === "alerts") badge = '<span class="nav-badge nav-badge--alert" id="navAlertBadge" hidden></span>';
      if (item.route === "exceptions") badge = '<span class="nav-badge nav-badge--danger" id="navExceptionBadge" hidden></span>';
      return `<a class="nav-item" href="#/${item.route}" data-route="${item.route}">
        <span class="nav-icon">${icon(item.icon, 19)}</span>
        <span class="nav-label">${item.label}</span>${badge}
      </a>`;
    }).join("");
  }

  function updateShell() {
    const route = state.route;
    const meta = PAGE_META[route];
    document.title = `${meta.title} · 贸途`;
    const crumb = document.getElementById("crumbCurrent");
    if (crumb) crumb.textContent = meta.title;
    $$(".nav-item").forEach((a) => {
      const active = a.dataset.route === route;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    const alertCount = state.alerts?.summary?.total || 0;
    const alertBadge = document.getElementById("navAlertBadge");
    if (alertBadge) {
      alertBadge.hidden = alertCount === 0;
      alertBadge.textContent = String(alertCount);
    }
    const openCount = state.exceptions?.summary?.open || 0;
    const excBadge = document.getElementById("navExceptionBadge");
    if (excBadge) {
      excBadge.hidden = openCount === 0;
      excBadge.textContent = String(openCount);
    }
    const bellBadge = document.getElementById("bellBadge");
    if (bellBadge) {
      bellBadge.hidden = alertCount === 0;
      bellBadge.textContent = String(alertCount);
    }
    const bell = document.getElementById("bellBtn");
    if (bell) bell.setAttribute("aria-label", `查看交期预警，共 ${alertCount} 项`);
    const chip = document.getElementById("todayChip");
    if (chip && state.today) {
      chip.innerHTML = `${icon("calendar", 15)}<span>${fmtDateCN(state.today)}</span><span class="dot-sep"></span><span class="weekday-part">${weekdayOf(state.today)}</span>`;
    }
  }

  function renderApp() {
    if (!state.meta) return;
    state.route = parseRoute();
    updateShell();
    const pages = {
      dashboard: dashboardPageHtml,
      customers: customersPageHtml,
      orders: ordersPageHtml,
      alerts: alertsPageHtml,
      payments: paymentsPageHtml,
      logistics: logisticsPageHtml,
      exceptions: exceptionsPageHtml,
      practice: practicePageHtml,
    };
    const renderer = pages[state.route] || dashboardPageHtml;
    pageEl().innerHTML = `<div class="page-enter">${renderer()}</div>`;
  }

  function closeSidebar() {
    document.body.classList.remove("sidebar-open");
  }

  function handleRouteChange() {
    const next = parseRoute();
    closeSidebar();
    if (state.modalStack.length) {
      state.modalStack = [];
      paintModal();
    }
    if (next !== state.route) {
      state.route = next;
      renderApp();
      window.scrollTo(0, 0);
      const page = pageEl();
      if (page) {
        page.focus({ preventScroll: true });
      }
    }
  }

  // ---------------------------------------------------------------------
  // Dashboard
  // ---------------------------------------------------------------------
  function dashboardPageHtml() {
    const d = state.dashboard;
    const s = d.stats;
    const p = d.payment_summary;
    const hour = new Date().getHours();
    const greet = hour < 5 ? "夜深了" : hour < 9 ? "早上好" : hour < 12 ? "上午好" : hour < 18 ? "下午好" : "晚上好";
    const title = s.alert_total > 0
      ? `${greet}，今日有 ${s.alert_total} 项交期需关注`
      : `${greet}，今天的订单进展顺利`;
    const actions = `
      <button type="button" class="btn btn-secondary" data-action="new-followup">${icon("messageCircle", 16)}记录跟进</button>
      <button type="button" class="btn btn-primary" data-action="new-order">${icon("plus", 16)}新建订单</button>`;
    const subtitle = `${fmtDateCN(state.today)} ${weekdayOf(state.today)} · 这里是你的个人外贸跟单工作台，重要事项一眼掌握。`;

    let alertBits = [];
    if (s.overdue_orders > 0) alertBits.push(`<span class="danger-text">${s.overdue_orders} 笔已逾期</span>`);
    if (s.due_today_orders > 0) alertBits.push(`<span>${s.due_today_orders} 笔今天到期</span>`);
    if (s.due_soon_orders > 0) alertBits.push(`<span>${s.due_soon_orders} 笔 7 天内到期</span>`);
    if (!alertBits.length) alertBits.push("<span>未来 7 天暂无到期订单</span>");
    const alertFoot = alertBits.join('<span class="sep"></span>');

    const kpiHtml = `
      <section class="kpi-grid" aria-label="核心经营指标">
        <article class="kpi-card kpi-card--feature">
          <div class="kpi-top"><span class="kpi-label">在手订单金额</span><span class="kpi-icon">${icon("wallet", 18)}</span></div>
          <div class="kpi-value">${fmtMoney(s.active_amount)}<small>USD</small></div>
          <div class="kpi-foot"><strong>${s.active_orders} 笔</strong><span>进行中</span><span class="sep"></span><span>共 ${s.total_orders} 笔订单</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">进行中订单</span><span class="kpi-icon">${icon("orders", 18)}</span></div>
          <div class="kpi-value">${s.active_orders}<small>笔</small></div>
          <div class="kpi-foot"><span>已完成 <strong>${s.completed_orders}</strong> 笔</span><span class="sep"></span><span>全流程跟进中</span></div>
        </article>
        <article class="kpi-card">
          <div class="kpi-top"><span class="kpi-label">待收货款</span><span class="kpi-icon">${icon("banknote", 18)}</span></div>
          <div class="kpi-value">${fmtMoney(p.outstanding_amount)}<small>USD</small></div>
          <div class="kpi-foot">
            ${p.overdue_outstanding > 0 ? `<span class="danger-text">其中逾期 ${fmtMoney(p.overdue_outstanding)}</span><span class="sep"></span>` : ""}
            <span>回款率 <strong>${p.collection_rate}%</strong></span>
          </div>
          <div class="kpi-progress" aria-hidden="true"><span style="width:${Math.max(0, Math.min(100, p.collection_rate))}%"></span></div>
        </article>
        <article class="kpi-card ${s.alert_total > 0 ? "kpi-card--warm" : "kpi-card--calm"}">
          <div class="kpi-top"><span class="kpi-label">交期提醒</span><span class="kpi-icon">${icon(s.alert_total > 0 ? "bell" : "checkCircle", 18)}</span></div>
          <div class="kpi-value">${s.alert_total}<small>项</small></div>
          <div class="kpi-foot">${alertFoot}</div>
        </article>
      </section>`;

    const activeOrders = state.orders.filter((o) => !o.is_completed);
    const pipelineHtml = d.pipeline.map((item, idx) => {
      const names = activeOrders.filter((o) => o.stage === item.stage).slice(0, 2)
        .map((o) => `<span class="pipeline-order-name">${esc(o.customer_name)}</span>`).join("");
      return `
        <div class="pipeline-stage stage-${item.stage}">
          <div class="pipeline-stage-top">
            <span class="pipeline-stage-name">${STAGE_META[item.stage].label}</span>
            <span class="pipeline-step">0${idx + 1}</span>
          </div>
          <div class="pipeline-count">${item.count}<small>笔</small></div>
          <span class="pipeline-amount">${fmtMoney(item.amount)}</span>
          <div class="pipeline-orders">${names || '<em class="no-orders">暂无进行中订单</em>'}</div>
        </div>`;
    }).join("");

    const previewAlerts = d.alert_preview || [];
    const alertPreviewHtml = previewAlerts.length
      ? `<div class="dash-alert-list">${previewAlerts.map((o) => {
          const dt = parseIsoDate(o.expected_delivery_date);
          const tileCls = o.delivery_state === "overdue" ? "is-overdue" : o.delivery_state === "due_today" ? "is-today" : "";
          return `<button type="button" class="dash-alert-item" data-action="open-order-detail" data-id="${o.id}">
            <span class="alert-date-tile ${tileCls}"><strong>${dt.getDate()}</strong><span>${dt.getMonth() + 1}月</span></span>
            <span class="dash-alert-main"><strong>${esc(o.customer_name)}</strong><span>${esc(o.product_name)}</span></span>
            ${deliveryChip(o)}
          </button>`;
        }).join("")}</div>`
      : emptyState("checkCircle", "交期一切正常", "未来 7 天没有临期或逾期订单。", "", true);
    const alertSummary = state.alerts?.summary || { total: 0 };
    const extraAlerts = Math.max(0, alertSummary.total - previewAlerts.length);
    const alertsFoot = alertPreviewHtml.includes("empty-state")
      ? "<span>暂无需要处理的交期提醒</span>"
      : `<span>${extraAlerts > 0 ? `另有 ${extraAlerts} 项需关注` : "建议优先处理逾期订单"}</span>`;

    const todos = d.upcoming_todos || [];
    const todosHtml = todos.length
      ? `<div class="todo-list">${todos.map((t) => `
          <div class="todo-row">
            <button type="button" class="todo-check" data-action="toggle-todo" data-id="${t.id}" data-done="true" aria-label="完成待办：${esc(t.next_todo)}">${icon("check", 13)}</button>
            <div class="todo-main">
              <p class="todo-title">${esc(t.next_todo)}</p>
              <div class="todo-meta">
                <button type="button" class="todo-customer-link" data-action="open-customer-detail" data-id="${t.customer_id}" data-tab="followups">${esc(t.customer_name)}</button>
                ${t.order_no ? `<span class="meta-dot"></span><span>${esc(t.order_no)}</span>` : ""}
              </div>
            </div>
            ${todoDueBadge(t)}
          </div>`).join("")}</div>`
      : emptyState("checkCircle", "所有跟进待办都已完成", "记录一次新的沟通，让下一步更清晰。", "", true);

    const openExceptions = state.exceptions.items.filter((e) => e.status === "open");
    const exceptionPreview = openExceptions.slice(0, 3);
    const exceptionHtml = exceptionPreview.length
      ? `<div class="exception-mini-list">${exceptionPreview.map((e) => `
          <button type="button" class="exception-mini sev-${e.severity}" data-action="edit-exception" data-id="${e.id}">
            <div class="exception-mini-top">
              <span class="severity-pill sev-${e.severity}">${SEVERITY_META[e.severity].label}优先级</span>
              <span class="exception-type">${EXCEPTION_TYPE_META[e.type].label}</span>
            </div>
            <p>${esc(e.description)}</p>
            <div class="exception-mini-meta">
              <span>${esc(e.customer_name)} · ${esc(e.order_no)}</span>
              <span>${fmtDateCN(e.occurred_at)}</span>
            </div>
          </button>`).join("")}</div>`
      : emptyState("checkCircle", "暂无待处理异常", "订单交付、质量与回款都在正轨上。", "", true);

    return `
      ${pageHeading("OVERVIEW · 今日经营概览", title, subtitle, actions)}
      ${kpiHtml}
      <section class="dash-grid">
        <article class="card pipeline-card">
          <div class="card-head">
            <div class="card-title-wrap">
              <span class="card-title-icon">${icon("columns", 18)}</span>
              <div><h2 class="card-title">订单进度总览</h2><p class="card-subtitle">一眼看清每笔进行中订单所处的环节与金额分布。</p></div>
            </div>
            <span class="count-chip green">进行中 ${s.active_orders} 笔</span>
          </div>
          <div class="pipeline-stages">${pipelineHtml}</div>
          <div class="pipeline-footer">
            <span class="legend-dot"></span><span>按进行中订单统计，金额单位为 USD</span>
            <button type="button" class="text-link" data-action="go-board">查看看板 ${icon("arrowRight", 14)}</button>
          </div>
        </article>
        <article class="card alerts-card">
          <div class="card-head">
            <div class="card-title-wrap">
              <span class="card-title-icon">${icon("bell", 18)}</span>
              <div><h2 class="card-title">交期预警</h2><p class="card-subtitle">已逾期及未来 7 天内到期的订单。</p></div>
            </div>
            <span class="count-chip ${alertSummary.total > 0 ? "warm" : "green"}">${alertSummary.total} 项</span>
          </div>
          ${alertPreviewHtml}
          <div class="alerts-card-foot">
            ${alertsFoot}
            <button type="button" class="text-link" data-action="go-alerts">查看全部 ${icon("arrowRight", 14)}</button>
          </div>
        </article>
      </section>
      <section class="dash-grid dash-bottom">
        <article class="card todos-card">
          <div class="card-head">
            <div class="card-title-wrap">
              <span class="card-title-icon lime">${icon("clipboardCheck", 18)}</span>
              <div><h2 class="card-title">跟进待办</h2><p class="card-subtitle">来自每一次客户沟通的下一步行动。</p></div>
            </div>
            <button type="button" class="text-link" data-action="new-followup">${icon("plus", 14)}记录跟进</button>
          </div>
          ${todosHtml}
        </article>
        <article class="card exceptions-mini-card">
          <div class="card-head">
            <div class="card-title-wrap">
              <span class="card-title-icon warm">${icon("alertTriangle", 18)}</span>
              <div><h2 class="card-title">待处理异常</h2><p class="card-subtitle">延期、质量、付款与物流问题，持续跟进到关闭。</p></div>
            </div>
            <span class="count-chip ${openExceptions.length > 0 ? "warm" : "green"}">${openExceptions.length} 项</span>
          </div>
          ${exceptionHtml}
          <div class="alerts-card-foot">
            <span>${openExceptions.length > 0 ? `其中 ${state.exceptions.summary.high_open || 0} 项为高优先级` : "风险事项均已闭环"}</span>
            <button type="button" class="text-link" data-action="go-exceptions">查看全部 ${icon("arrowRight", 14)}</button>
          </div>
        </article>
      </section>`;
  }

  // ---------------------------------------------------------------------
  // Customers page
  // ---------------------------------------------------------------------
  function filteredCustomers() {
    const f = state.filters;
    const q = f.customersSearch.trim().toLowerCase();
    return state.customers.filter((c) => {
      if (f.customersCountry !== "all" && c.country !== f.customersCountry) return false;
      if (!q) return true;
      return [c.name, c.country, c.contact_name, c.email, c.phone, c.needs]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }

  function customerCardHtml(c) {
    const contacts = [];
    if (c.contact_name) contacts.push(`<span class="contact-item">${icon("users", 13)}<span>${esc(c.contact_name)}</span></span>`);
    if (c.email) contacts.push(`<span class="contact-item">${icon("mail", 13)}<span title="${esc(c.email)}">${esc(c.email)}</span></span>`);
    if (c.phone) contacts.push(`<span class="contact-item">${icon("phone", 13)}<span>${esc(c.phone)}</span></span>`);
    const lastContact = c.last_contact_time
      ? `最近沟通 · ${fmtDateCN(c.last_contact_time.slice(0, 10))}`
      : "尚未开始跟进";
    return `
      <article class="card customer-card">
        <div class="customer-head">
          <span class="avatar av-${c.id % 6}">${esc(initialsOf(c.name))}</span>
          <div class="customer-title">
            <h3 class="customer-name">${esc(c.name)}</h3>
            <span class="customer-country">${icon("globe", 13)}${esc(c.country)}</span>
          </div>
          <div class="customer-head-actions">
            <button type="button" class="icon-action" data-action="edit-customer" data-id="${c.id}" title="编辑客户" aria-label="编辑客户 ${esc(c.name)}">${icon("edit", 16)}</button>
            <button type="button" class="icon-action danger" data-action="delete-customer" data-id="${c.id}" title="删除客户" aria-label="删除客户 ${esc(c.name)}">${icon("trash", 16)}</button>
          </div>
        </div>
        <div class="contact-row">${contacts.join("") || '<span class="contact-item"><span>暂未填写联系方式</span></span>'}</div>
        <div class="needs-box"><p>${c.needs ? esc(c.needs) : '<i class="no-needs">暂未记录客户需求，点击编辑补充。</i>'}</p></div>
        <div class="customer-metrics">
          <div class="customer-metric"><span>订单总数</span><strong>${c.order_count} 笔</strong></div>
          <div class="customer-metric"><span>进行中</span><strong>${c.active_order_count} 笔</strong></div>
          <div class="customer-metric"><span>累计金额</span><strong title="${fmtMoney(c.total_amount, true)} USD">${fmtMoney(c.total_amount)}</strong></div>
          <div class="customer-metric"><span>跟进待办</span><strong class="${c.pending_todos > 0 ? "has-pending" : ""}">${c.pending_todos} 项</strong></div>
        </div>
        <div class="customer-footer">
          <span class="customer-last">${icon("clock", 13)}<span>${lastContact}</span></span>
          <button type="button" class="text-link" data-action="open-customer-detail" data-id="${c.id}" data-tab="orders">查看档案 ${icon("arrowUpRight", 14)}</button>
        </div>
      </article>`;
  }

  function customerListHtml() {
    const items = filteredCustomers();
    if (!items.length) {
      const hasAny = state.customers.length > 0;
      return `<div class="card">${hasAny
        ? emptyState("search", "没有找到匹配的客户", "试试更换关键词，或清空国家与搜索条件。", `<button type="button" class="btn btn-secondary btn-sm" data-action="reset-customer-filters">清空筛选</button>`)
        : emptyState("users", "还没有客户档案", "添加第一位客户，开始记录需求与每一次沟通。", `<button type="button" class="btn btn-primary btn-sm" data-action="new-customer">${icon("plus", 15)}新增客户</button>`)}</div>`;
    }
    return `<div class="customer-grid">${items.map(customerCardHtml).join("")}</div>`;
  }

  function customersPageHtml() {
    const countries = Array.from(new Set(state.customers.map((c) => c.country))).sort((a, b) => a.localeCompare(b, "zh-Hans-CN"));
    const pending = state.customers.reduce((sum, c) => sum + Number(c.pending_todos || 0), 0);
    const shown = filteredCustomers().length;
    const actions = `
      <button type="button" class="btn btn-secondary" data-action="new-followup">${icon("messageCircle", 16)}记录跟进</button>
      <button type="button" class="btn btn-primary" data-action="new-customer">${icon("plus", 16)}新增客户</button>`;
    return `
      ${pageHeading("CRM · 客户关系", "客户管理", "把客户需求、沟通记录与待办放在同一处，让每一次跟进都有迹可循。", actions)}
      <section class="stat-strip">
        <div class="mini-stat"><span class="mini-stat-icon">${icon("users", 19)}</span><div class="mini-stat-copy"><span class="mini-stat-label">合作客户</span><div class="mini-stat-value">${state.customers.length}<small>位</small></div></div></div>
        <div class="mini-stat"><span class="mini-stat-icon blue">${icon("globe", 19)}</span><div class="mini-stat-copy"><span class="mini-stat-label">覆盖国家和地区</span><div class="mini-stat-value">${countries.length}<small>个</small></div></div></div>
        <div class="mini-stat"><span class="mini-stat-icon amber">${icon("clipboardCheck", 19)}</span><div class="mini-stat-copy"><span class="mini-stat-label">待跟进事项</span><div class="mini-stat-value">${pending}<small>项</small></div></div></div>
      </section>
      <div class="filters-card">
        <div class="toolbar-left">
          <div class="search-box">${icon("search", 16)}<input id="customerSearch" type="search" autocomplete="off" placeholder="搜索客户、联系人、国家或需求" value="${esc(state.filters.customersSearch)}" aria-label="搜索客户">${searchClearButton("customerSearch", "customersSearch")}</div>
          <div class="select-wrap"><select id="customerCountry" aria-label="按国家筛选">
            <option value="all">全部国家和地区</option>
            ${countries.map((c) => `<option value="${esc(c)}" ${state.filters.customersCountry === c ? "selected" : ""}>${esc(c)}</option>`).join("")}
          </select></div>
        </div>
        <div class="toolbar-right"><span class="count-chip" id="customerResultCount">显示 ${shown} / ${state.customers.length} 位</span></div>
      </div>
      <div id="customerList">${customerListHtml()}</div>`;
  }

  function refreshCustomerList() {
    const list = document.getElementById("customerList");
    if (!list) return;
    list.innerHTML = customerListHtml();
    const count = document.getElementById("customerResultCount");
    if (count) count.textContent = `显示 ${filteredCustomers().length} / ${state.customers.length} 位`;
    toggleClearButton("customerSearch", "customersSearch");
  }

  function toggleClearButton(inputId, filterKey) {
    const input = document.getElementById(inputId);
    if (!input) return;
    const btn = input.parentElement?.querySelector(".search-clear");
    if (btn) btn.hidden = !state.filters[filterKey];
  }

  // ---------------------------------------------------------------------
  // Orders page — table & kanban
  // ---------------------------------------------------------------------
  function sortOrders(items) {
    return [...items].sort((a, b) => {
      if (a.is_completed !== b.is_completed) return a.is_completed ? 1 : -1;
      if (a.is_completed) return b.id - a.id;
      if (a.days_left !== b.days_left) return a.days_left - b.days_left;
      return b.id - a.id;
    });
  }

  function filterOrders({ ignoreStage = false } = {}) {
    const f = state.filters;
    const q = f.ordersSearch.trim().toLowerCase();
    const items = state.orders.filter((o) => {
      if (f.ordersStatus === "active" && o.is_completed) return false;
      if (f.ordersStatus === "completed" && !o.is_completed) return false;
      if (!ignoreStage && f.ordersStage !== "all" && o.stage !== f.ordersStage) return false;
      if (!q) return true;
      return [o.order_no, o.product_name, o.customer_name, o.customer_country, o.tracking_no]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
    return sortOrders(items);
  }

  function orderStageFiltersHtml() {
    const base = filterOrders({ ignoreStage: true });
    const counts = { all: base.length };
    STAGES.forEach((s) => { counts[s] = base.filter((o) => o.stage === s).length; });
    return [
      `<button type="button" class="stage-filter-btn ${state.filters.ordersStage === "all" ? "active" : ""}" data-action="set-filter" data-key="ordersStage" data-value="all">全部阶段 <span class="chip-count">${counts.all}</span></button>`,
      ...STAGES.map((s) => `<button type="button" class="stage-filter-btn stage-${s} ${state.filters.ordersStage === s ? "active" : ""}" data-action="set-filter" data-key="ordersStage" data-value="${s}">${STAGE_META[s].label} <span class="chip-count">${counts[s]}</span></button>`),
    ].join("");
  }

  function ordersTableHtml() {
    const items = filterOrders();
    if (!items.length) {
      return `<div class="card table-card">${emptyState("search", "没有符合条件的订单", "调整状态、阶段或搜索关键词，或者新建一笔订单。", `<button type="button" class="btn btn-secondary btn-sm" data-action="reset-order-filters">清空筛选</button>`)}</div>`;
    }
    const rows = items.map((o) => {
      const pay = paymentDisplay(o);
      return `
        <tr class="clickable" data-action="open-order-detail" data-id="${o.id}">
          <td>
            <div class="cell-primary">
              <span class="order-mark stage-${o.stage}">${icon("package", 18)}</span>
              <div>
                <button type="button" class="cell-title button-like" data-action="open-order-detail" data-id="${o.id}">${esc(o.order_no)}</button>
                <span class="cell-sub" title="${esc(o.product_name)}">${esc(o.product_name)} · ${fmtNumber(o.quantity)} 件</span>
              </div>
            </div>
          </td>
          <td><span class="cell-title">${esc(o.customer_name)}</span><span class="cell-sub">${esc(o.customer_country)}</span></td>
          <td><span class="money">${fmtMoney(o.amount)}<small>USD</small></span></td>
          <td>
            <div class="pill-row">${stagePill(o.stage)}${o.is_completed ? '<span class="pill pill-green">已完成</span>' : ""}</div>
            <div class="order-progress-hint">${o.is_completed ? "全流程已完成" : STAGE_META[o.stage].next ? `下一环节：${STAGE_META[STAGE_META[o.stage].next].label}` : "跟踪发货与签收"}</div>
          </td>
          <td><div class="due-cell"><span class="due-date">${fmtDate(o.expected_delivery_date)}</span>${deliveryChip(o)}</div></td>
          <td><span class="pill ${pay.cls}">${pay.label}</span></td>
          <td><div class="row-actions"><button type="button" class="icon-action" data-action="open-order-detail" data-id="${o.id}" aria-label="查看订单 ${esc(o.order_no)}">${icon("chevronRight", 17)}</button></div></td>
        </tr>`;
    }).join("");
    return `
      <div class="card order-table-card">
        <div class="table-wrap">
          <table class="data-table order-table">
            <thead><tr><th>订单 / 产品</th><th>客户</th><th>订单金额</th><th>当前进度</th><th>预计交货</th><th>回款状态</th><th><span class="sr-only">查看</span></th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>`;
  }

  function kanbanActionHtml(o) {
    if (o.is_completed) return "";
    if (o.stage === "shipping") {
      if (canComplete(o)) {
        return `<button type="button" class="kanban-next-btn" data-action="complete-order" data-id="${o.id}">完成订单 ${icon("check", 12)}</button>`;
      }
      const paid = o.payment_status === "paid";
      return `<span class="kanban-foot-note">${icon("clock", 11)}${paid ? "待物流签收" : "待签收 · 待回款"}</span>`;
    }
    const next = STAGE_META[o.stage].next;
    return `<button type="button" class="kanban-next-btn" data-action="advance-stage" data-id="${o.id}" data-next="${next}">推进至${STAGE_META[next].label} ${icon("arrowRight", 12)}</button>`;
  }

  function ordersBoardHtml() {
    const items = filterOrders();
    const columns = STAGES.map((stage) => {
      const stageItems = items.filter((o) => o.stage === stage);
      const sum = stageItems.reduce((acc, o) => acc + Number(o.amount), 0);
      const cards = stageItems.length
        ? stageItems.map((o) => `
            <article class="kanban-card ${o.is_completed ? "is-completed" : ""}" data-action="open-order-detail" data-id="${o.id}" tabindex="0" role="button" aria-label="查看订单 ${esc(o.order_no)}">
              <div class="kanban-card-top"><span class="kanban-order-no">${esc(o.order_no)}</span>${o.is_completed ? '<span class="kanban-done-tag">已完成</span>' : ""}</div>
              <p class="kanban-product">${esc(o.product_name)}</p>
              <div class="kanban-customer">${icon("users", 12)}<span>${esc(o.customer_name)} · ${esc(o.customer_country)}</span></div>
              <div class="kanban-amount">${fmtMoney(o.amount)}<small>USD</small></div>
              <div class="kanban-tags">${deliveryChip(o)}${paymentPill(o)}</div>
              <div class="kanban-foot"><span class="kanban-foot-note">${icon("package", 12)}${fmtNumber(o.quantity)} 件</span>${kanbanActionHtml(o)}</div>
            </article>`).join("")
        : `<div class="kanban-empty">${icon("package", 20)}<span>${state.filters.ordersStatus === "completed" ? "该阶段暂无已完成订单" : "暂无订单<br>等待新的机会进入"}</span></div>`;
      return `
        <section class="kanban-column stage-${stage}">
          <div class="kanban-col-head"><span class="kanban-col-title">${STAGE_META[stage].label}</span><span class="kanban-col-count">${stageItems.length}</span></div>
          <span class="kanban-col-amount">${fmtMoney(sum)} USD</span>
          <div class="kanban-cards">${cards}</div>
        </section>`;
    }).join("");
    return `
      <div class="kanban-wrap"><div class="kanban-board">${columns}</div></div>
      <div class="board-note">${icon("info", 14)}<span>点击卡片查看订单详情；使用「推进至…」可快速进入下一环节。已完成订单仍会保留在对应阶段。</span></div>`;
  }

  function ordersListHtml() {
    return state.filters.ordersView === "board" ? ordersBoardHtml() : ordersTableHtml();
  }

  function ordersPageHtml() {
    const active = state.orders.filter((o) => !o.is_completed).length;
    const completed = state.orders.length - active;
    const view = state.filters.ordersView;
    const status = state.filters.ordersStatus;
    const actions = `
      <button type="button" class="btn btn-secondary" data-action="new-followup">${icon("messageCircle", 16)}记录跟进</button>
      <button type="button" class="btn btn-primary" data-action="new-order">${icon("plus", 16)}新建订单</button>`;
    return `
      ${pageHeading("ORDERS · 订单全流程", "订单管理", "从询盘到出货，每一笔订单的进度、交期与回款都在这里。", actions)}
      <div class="filters-card">
        <div class="toolbar-left">
          <div class="search-box">${icon("search", 16)}<input id="ordersSearch" type="search" autocomplete="off" placeholder="搜索订单号、客户、产品或运单号" value="${esc(state.filters.ordersSearch)}" aria-label="搜索订单">${searchClearButton("ordersSearch", "ordersSearch")}</div>
          <div class="stage-filter-row" id="orderStageFilters">${orderStageFiltersHtml()}</div>
        </div>
        <div class="toolbar-right">
          <div class="segmented" role="group" aria-label="订单状态">
            <button type="button" class="segmented-btn ${status === "active" ? "active" : ""}" data-action="set-filter" data-key="ordersStatus" data-value="active">进行中 ${active}</button>
            <button type="button" class="segmented-btn ${status === "completed" ? "active" : ""}" data-action="set-filter" data-key="ordersStatus" data-value="completed">已完成 ${completed}</button>
            <button type="button" class="segmented-btn ${status === "all" ? "active" : ""}" data-action="set-filter" data-key="ordersStatus" data-value="all">全部 ${state.orders.length}</button>
          </div>
          <div class="segmented" role="group" aria-label="展示方式">
            <button type="button" class="segmented-btn ${view === "list" ? "active" : ""}" data-action="set-view" data-value="list">${icon("list", 15)}列表</button>
            <button type="button" class="segmented-btn ${view === "board" ? "active" : ""}" data-action="set-view" data-value="board">${icon("columns", 15)}进度看板</button>
          </div>
        </div>
      </div>
      <div id="ordersList">${ordersListHtml()}</div>`;
  }

  function refreshOrdersList() {
    const list = document.getElementById("ordersList");
    if (!list) return;
    list.innerHTML = ordersListHtml();
    const stageFilters = document.getElementById("orderStageFilters");
    if (stageFilters) stageFilters.innerHTML = orderStageFiltersHtml();
    toggleClearButton("ordersSearch", "ordersSearch");
  }

  // ---------------------------------------------------------------------
  // Delivery alerts page
  // ---------------------------------------------------------------------
  function alertsPageHtml() {
    const a = state.alerts;
    const s = a.summary;
    const filter = state.filters.alertsFilter;
    const counts = {
      all: s.total,
      overdue: s.overdue,
      due_today: s.due_today,
      due_soon: s.due_soon,
    };
    const items = a.items.filter((o) => filter === "all" || o.delivery_state === filter);
    const chips = [
      { key: "all", label: "全部提醒", cls: "" },
      { key: "overdue", label: "已逾期", cls: "chip-danger" },
      { key: "due_today", label: "今天到期", cls: "" },
      { key: "due_soon", label: "7 天内到期", cls: "" },
    ];
    const chipsHtml = chips.map((c) => `<button type="button" class="filter-chip ${c.cls} ${filter === c.key ? "active" : ""}" data-action="set-filter" data-key="alertsFilter" data-value="${c.key}">${c.label}<span class="chip-count">${counts[c.key]}</span></button>`).join("");
    const listHtml = items.length
      ? items.map((o) => {
          const dt = parseIsoDate(o.expected_delivery_date);
          return `
            <article class="alert-item-full state-${o.delivery_state}">
              <div class="alert-item-date"><strong>${dt.getDate()}</strong><span>${dt.getMonth() + 1}月 · ${weekdayOf(o.expected_delivery_date)}</span></div>
              <div class="alert-item-main">
                <div class="alert-item-title-row"><strong>${esc(o.customer_name)}</strong><span class="order-ref">${esc(o.order_no)}</span></div>
                <p class="alert-item-product">${esc(o.product_name)} · ${fmtNumber(o.quantity)} 件</p>
                <div class="alert-item-meta">
                  ${stagePill(o.stage)}
                  <span>${icon("wallet", 12)}订单金额 ${fmtMoney(o.amount)}</span>
                  <span>${icon("creditCard", 12)}${paymentDisplay(o).label}</span>
                  ${o.ship_date ? `<span>${icon("truck", 12)}发货 ${fmtDate(o.ship_date)}</span>` : ""}
                </div>
              </div>
              <div class="alert-item-side">
                ${alertBadge(o)}
                <button type="button" class="btn btn-secondary btn-sm" data-action="open-order-detail" data-id="${o.id}">查看订单 ${icon("arrowRight", 13)}</button>
              </div>
            </article>`;
        }).join("")
      : emptyState("checkCircle", "这个分组下暂时没有预警", "其他分组可能仍有需要关注的订单。", "", false);
    return `
      ${pageHeading("DELIVERY · 交期雷达", "交期预警", "自动对照预计交货日期，优先处理已逾期和 7 天内到期的进行中订单。", `<button type="button" class="btn btn-secondary" data-action="go-orders">${icon("orders", 16)}查看全部订单</button>`)}
      <section class="alert-summary-grid">
        <div class="alert-summary"><span class="alert-summary-icon coral">${icon("bell", 19)}</span><div><span>需关注提醒</span><strong>${s.total}<small>项</small></strong></div></div>
        <div class="alert-summary"><span class="alert-summary-icon red">${icon("alertCircle", 19)}</span><div><span>已逾期</span><strong>${s.overdue}<small>笔</small></strong></div></div>
        <div class="alert-summary"><span class="alert-summary-icon amber">${icon("clock", 19)}</span><div><span>今天到期</span><strong>${s.due_today}<small>笔</small></strong></div></div>
        <div class="alert-summary"><span class="alert-summary-icon">${icon("calendar", 19)}</span><div><span>7 天内到期</span><strong>${s.due_soon}<small>笔</small></strong></div></div>
      </section>
      <div class="rule-banner">${icon("info", 15)}<span><strong>自动预警规则：</strong>系统每天按当前日期检查所有「进行中」订单的预计交货日期。已超过日期为逾期；今天到期或未来 7 天内到期为临期提醒；订单完成后会自动移出预警。</span></div>
      <section class="card alert-list-card">
        <div class="card-head">
          <div class="card-title-wrap"><span class="card-title-icon warm">${icon("bell", 18)}</span><div><h2 class="card-title">交期提醒清单</h2><p class="card-subtitle">当前显示 ${items.length} 项，按紧急程度排序（最紧急在前）。</p></div></div>
          <div class="filter-chips">${chipsHtml}</div>
        </div>
        <div class="alert-list">${listHtml}</div>
      </section>`;
  }

  // ---------------------------------------------------------------------
  // Payments page
  // ---------------------------------------------------------------------
  function filteredPayments() {
    const f = state.filters;
    const q = f.paymentsSearch.trim().toLowerCase();
    return state.payments.items.filter((o) => {
      if (f.paymentsStatus !== "all" && o.payment_status !== f.paymentsStatus) return false;
      if (!q) return true;
      return [o.order_no, o.customer_name, o.product_name, o.tracking_no].some((v) => String(v || "").toLowerCase().includes(q));
    });
  }

  function depositCellHtml(o) {
    if (o.deposit_amount <= 0) {
      return `<div class="payment-money-line">${fmtMoney(0)}<small class="unpaid">未约定预付款</small></div>`;
    }
    const paid = o.deposit_paid;
    return `<div class="payment-money-line">${fmtMoney(o.deposit_amount)}${paid ? `<small>${icon("check", 11)}已到账</small>` : '<small class="unpaid">未到账</small>'}</div>`;
  }

  function balanceCellHtml(o) {
    if (o.balance_amount <= 0) {
      return `<div class="payment-money-line">${fmtMoney(0)}<small class="unpaid">无尾款</small></div>`;
    }
    const paid = o.balance_paid;
    let hint = "";
    if (o.payment_due_date) {
      const overdue = !paid && o.is_receivable && o.payment_due_date < state.today;
      hint = `<span class="payment-due-hint ${overdue ? "overdue" : ""}">${overdue ? "已逾期 · " : "约定到期 "}${fmtDate(o.payment_due_date)}</span>`;
    } else if (!paid) {
      hint = '<span class="payment-due-hint">尚未约定到期日</span>';
    }
    return `<div class="payment-money-line">${fmtMoney(o.balance_amount)}${paid ? `<small>${icon("check", 11)}已到账</small>` : '<small class="unpaid">未到账</small>'}</div>${hint}`;
  }

  function paymentRowHtml(o) {
    const meta = PAYMENT_META[o.payment_status];
    const rate = Math.max(0, Math.min(100, Number(o.collection_rate || 0)));
    return `
      <tr>
        <td>
          <div class="cell-primary">
            <span class="avatar av-${o.customer_id % 6}" style="width:35px;height:35px;border-radius:10px;font-size:11px">${esc(initialsOf(o.customer_name))}</span>
            <div>
              <button type="button" class="cell-title button-like" data-action="open-order-detail" data-id="${o.id}">${esc(o.order_no)}</button>
              <span class="cell-sub">${esc(o.customer_name)}</span>
            </div>
          </div>
        </td>
        <td><span class="money money-lg">${fmtMoney(o.amount)}</span><span class="cell-sub">USD</span></td>
        <td>${depositCellHtml(o)}</td>
        <td>${balanceCellHtml(o)}</td>
        <td>
          <div class="payment-progress-cell">
            <div class="payment-progress-label"><span>${fmtMoney(o.received_amount)} <small style="display:inline;color:var(--muted);font-weight:500">已收</small></span><small>待收 ${fmtMoney(o.outstanding_amount)}</small></div>
            <div class="progress-track ${progressClass(o)}" title="回款进度 ${rate}%"><span style="width:${rate}%"></span></div>
          </div>
        </td>
        <td><span class="pill ${meta.cls}">${meta.label}</span></td>
        <td><button type="button" class="btn btn-secondary btn-sm" data-action="edit-payment" data-order-id="${o.id}">${icon("edit", 14)}更新</button></td>
      </tr>`;
  }

  function paymentsListHtml() {
    const items = filteredPayments();
    if (!items.length) {
      return `<div class="card table-card">${emptyState("search", "没有符合条件的回款记录", "调整筛选条件，或查看全部回款订单。", `<button type="button" class="btn btn-secondary btn-sm" data-action="reset-payment-filters">查看全部</button>`)}</div>`;
    }
    return `
      <div class="card table-card">
        <div class="table-wrap">
          <table class="data-table payment-table">
            <thead><tr><th>订单 / 客户</th><th>合同金额</th><th>预付款</th><th>尾款</th><th>回款进度</th><th>回款状态</th><th><span class="sr-only">操作</span></th></tr></thead>
            <tbody>${items.map(paymentRowHtml).join("")}</tbody>
          </table>
        </div>
      </div>`;
  }

  function paymentsPageHtml() {
    const p = state.payments;
    const s = p.summary;
    const items = p.items;
    const counts = { all: items.length, unpaid: 0, partial: 0, overdue: 0, paid: 0 };
    items.forEach((o) => { counts[o.payment_status] = (counts[o.payment_status] || 0) + 1; });
    const chips = [
      { key: "all", label: "全部", count: counts.all, cls: "" },
      { key: "unpaid", label: "未付款", count: counts.unpaid, cls: "" },
      { key: "partial", label: "部分到账", count: counts.partial, cls: "" },
      { key: "overdue", label: "尾款逾期", count: counts.overdue, cls: "chip-danger" },
      { key: "paid", label: "已付清", count: counts.paid, cls: "" },
    ];
    const shown = filteredPayments().length;
    const activeUnpaidCount = (s.counts.unpaid || 0) + (s.counts.partial || 0) + (s.counts.overdue || 0);
    return `
      ${pageHeading("FINANCE · 回款跟进", "付款管理", "清晰掌握每笔订单的预付款、尾款与回款进度，让现金流心中有数。")}
      <section class="summary-grid">
        <div class="summary-card feature"><span class="summary-icon">${icon("receipt", 19)}</span><div class="summary-copy"><span class="summary-label">合同应收金额</span><div class="summary-value">${fmtMoney(s.contract_amount)}<small>USD</small></div><span class="summary-sub">${s.receivable_orders} 笔进行中的应收订单</span></div></div>
        <div class="summary-card"><span class="summary-icon">${icon("checkCircle", 19)}</span><div class="summary-copy"><span class="summary-label">已收金额</span><div class="summary-value">${fmtMoney(s.received_amount)}<small>USD</small></div><span class="summary-sub">整体回款率 ${s.collection_rate}%</span></div></div>
        <div class="summary-card"><span class="summary-icon amber">${icon("clock", 19)}</span><div class="summary-copy"><span class="summary-label">待收余额</span><div class="summary-value">${fmtMoney(s.outstanding_amount)}<small>USD</small></div><span class="summary-sub">${activeUnpaidCount} 笔订单待结清</span></div></div>
        <div class="summary-card"><span class="summary-icon coral">${icon("alertCircle", 19)}</span><div class="summary-copy"><span class="summary-label">逾期未收</span><div class="summary-value">${fmtMoney(s.overdue_outstanding)}<small>USD</small></div><span class="summary-sub ${s.overdue_outstanding > 0 ? "danger" : ""}">${s.overdue_outstanding > 0 ? `${s.counts.overdue || 0} 笔尾款已超过约定到期日` : "暂无逾期未收款项"}</span></div></div>
      </section>
      <div class="filters-card">
        <div class="toolbar-left">
          <div class="search-box">${icon("search", 16)}<input id="paymentsSearch" type="search" autocomplete="off" placeholder="搜索订单号、客户或产品" value="${esc(state.filters.paymentsSearch)}" aria-label="搜索回款订单">${searchClearButton("paymentsSearch", "paymentsSearch")}</div>
          <div class="filter-chips">${chips.map((c) => `<button type="button" class="filter-chip ${c.cls} ${state.filters.paymentsStatus === c.key ? "active" : ""}" data-action="set-filter" data-key="paymentsStatus" data-value="${c.key}">${c.label}<span class="chip-count">${c.count}</span></button>`).join("")}</div>
        </div>
        <div class="toolbar-right"><span class="count-chip" id="paymentResultCount">显示 ${shown} / ${items.length} 笔</span></div>
      </div>
      <div id="paymentsList">${paymentsListHtml()}</div>`;
  }

  function refreshPaymentsList() {
    const list = document.getElementById("paymentsList");
    if (!list) return;
    list.innerHTML = paymentsListHtml();
    const count = document.getElementById("paymentResultCount");
    if (count) count.textContent = `显示 ${filteredPayments().length} / ${state.payments.items.length} 笔`;
    toggleClearButton("paymentsSearch", "paymentsSearch");
  }

  // ---------------------------------------------------------------------
  // Logistics page
  // ---------------------------------------------------------------------
  function filteredLogistics() {
    const f = state.filters;
    const q = f.logisticsSearch.trim().toLowerCase();
    return state.logistics.items.filter((o) => {
      if (f.logisticsStatus !== "all" && o.logistics_status !== f.logisticsStatus) return false;
      if (!q) return true;
      return [o.order_no, o.customer_name, o.product_name, o.tracking_no, SHIPPING_METHODS[o.shipping_method]?.label || ""]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }

  function logisticsRowHtml(o) {
    const lm = LOGISTICS_META[o.logistics_status] || LOGISTICS_META.not_shipped;
    const mm = SHIPPING_METHODS[o.shipping_method] || SHIPPING_METHODS.undecided;
    return `
      <tr>
        <td>
          <div class="cell-primary">
            <span class="order-mark stage-${o.stage}">${icon("package", 18)}</span>
            <div>
              <button type="button" class="cell-title button-like" data-action="open-order-detail" data-id="${o.id}">${esc(o.order_no)}</button>
              <span class="cell-sub">${esc(o.customer_name)}${o.is_completed ? " · 已完成" : ""}</span>
            </div>
          </div>
        </td>
        <td><span class="logistics-method">${icon(mm.icon, 15)}${mm.label}</span></td>
        <td>${o.ship_date ? `<span class="due-date">${fmtDate(o.ship_date)}</span>` : '<span class="ship-date-empty">尚未发货</span>'}</td>
        <td><div class="due-cell"><span class="due-date">${fmtDate(o.expected_delivery_date)}</span>${o.is_completed ? "" : deliveryChip(o)}</div></td>
        <td><span class="pill ${lm.cls}">${lm.label}</span>${o.is_completed ? ' <span class="pill pill-green">已完成</span>' : ""}</td>
        <td>${o.tracking_no ? `<span class="tracking-no">${esc(o.tracking_no)}</span>` : '<span class="ship-date-empty">—</span>'}</td>
        <td><button type="button" class="btn btn-secondary btn-sm" data-action="edit-logistics" data-order-id="${o.id}">${icon("edit", 14)}更新物流</button></td>
      </tr>`;
  }

  function logisticsListHtml() {
    const items = filteredLogistics();
    if (!items.length) {
      const hasFilter = state.filters.logisticsStatus !== "all" || state.filters.logisticsSearch.trim();
      return `<div class="card table-card">${hasFilter
        ? emptyState("search", "没有符合条件的物流记录", "调整筛选条件，查看其他物流状态的订单。", `<button type="button" class="btn btn-secondary btn-sm" data-action="reset-logistics-filters">清空筛选</button>`)
        : emptyState("truck", "暂无需要跟踪的物流", "订单进入确认、生产或出货环节后，会出现在这里。", "")}</div>`;
    }
    return `
      <div class="card table-card">
        <div class="table-wrap">
          <table class="data-table logistics-table">
            <thead><tr><th>订单 / 客户</th><th>运输方式</th><th>发货日期</th><th>预计到货</th><th>物流状态</th><th>运单号</th><th><span class="sr-only">操作</span></th></tr></thead>
            <tbody>${items.map(logisticsRowHtml).join("")}</tbody>
          </table>
        </div>
      </div>`;
  }

  function logisticsPageHtml() {
    const s = state.logistics.summary;
    const statusOptions = Object.entries(LOGISTICS_META).map(([key, meta]) => `<option value="${key}" ${state.filters.logisticsStatus === key ? "selected" : ""}>${meta.label}（${s.counts[key] || 0}）</option>`).join("");
    const shown = filteredLogistics().length;
    const exceptional = s.exception > 0
      ? `<div class="alert-banner overdue">${icon("alertTriangle", 15)}<span>当前有 ${s.exception} 笔订单的物流状态为异常，请及时联系货代确认处理方案。</span></div>`
      : "";
    return `
      ${pageHeading("LOGISTICS · 出货跟踪", "物流管理", "跟踪发货日期、运输方式与在途状态，把货稳稳送到客户手上。")}
      <section class="summary-grid">
        <div class="summary-card"><span class="summary-icon amber">${icon("package", 19)}</span><div class="summary-copy"><span class="summary-label">待发货</span><div class="summary-value">${s.pending}<small>笔</small></div><span class="summary-sub">尚未安排发货</span></div></div>
        <div class="summary-card"><span class="summary-icon violet">${icon("clipboardCheck", 19)}</span><div class="summary-copy"><span class="summary-label">已订舱待发运</span><div class="summary-value">${s.booked}<small>笔</small></div><span class="summary-sub">舱位已确认，等待装运</span></div></div>
        <div class="summary-card"><span class="summary-icon blue">${icon("truck", 19)}</span><div class="summary-copy"><span class="summary-label">在途运输</span><div class="summary-value">${s.in_transit}<small>笔</small></div><span class="summary-sub">含运输中、清关与派送</span></div></div>
        <div class="summary-card"><span class="summary-icon">${icon("checkCircle", 19)}</span><div class="summary-copy"><span class="summary-label">已签收</span><div class="summary-value">${s.signed}<small>笔</small></div><span class="summary-sub">其中已完成订单 ${state.orders.filter((o) => o.is_completed).length} 笔</span></div></div>
      </section>
      ${exceptional}
      <div class="filters-card">
        <div class="toolbar-left">
          <div class="search-box">${icon("search", 16)}<input id="logisticsSearch" type="search" autocomplete="off" placeholder="搜索订单号、客户或运单号" value="${esc(state.filters.logisticsSearch)}" aria-label="搜索物流记录">${searchClearButton("logisticsSearch", "logisticsSearch")}</div>
          <div class="select-wrap"><select id="logisticsStatus" aria-label="按物流状态筛选"><option value="all">全部物流状态</option>${statusOptions}</select></div>
        </div>
        <div class="toolbar-right"><span class="count-chip" id="logisticsResultCount">显示 ${shown} / ${state.logistics.items.length} 笔</span></div>
      </div>
      <div id="logisticsList">${logisticsListHtml()}</div>`;
  }

  function refreshLogisticsList() {
    const list = document.getElementById("logisticsList");
    if (!list) return;
    list.innerHTML = logisticsListHtml();
    const count = document.getElementById("logisticsResultCount");
    if (count) count.textContent = `显示 ${filteredLogistics().length} / ${state.logistics.items.length} 笔`;
    toggleClearButton("logisticsSearch", "logisticsSearch");
  }

  // ---------------------------------------------------------------------
  // Exceptions page
  // ---------------------------------------------------------------------
  function filteredExceptions() {
    const f = state.filters;
    const q = f.exceptionsSearch.trim().toLowerCase();
    return state.exceptions.items.filter((e) => {
      if (f.exceptionsStatus !== "all" && e.status !== f.exceptionsStatus) return false;
      if (f.exceptionsType !== "all" && e.type !== f.exceptionsType) return false;
      if (!q) return true;
      return [e.order_no, e.customer_name, e.product_name, e.description, e.resolution, EXCEPTION_TYPE_META[e.type]?.label || ""]
        .some((v) => String(v || "").toLowerCase().includes(q));
    });
  }

  function exceptionCardHtml(e) {
    const resolved = e.status === "resolved";
    const typeMeta = EXCEPTION_TYPE_META[e.type] || EXCEPTION_TYPE_META.other;
    const sevLabel = SEVERITY_META[e.severity]?.label || "";
    return `
      <article class="exception-card sev-${e.severity} ${resolved ? "is-resolved" : ""}">
        <span class="exception-icon">${icon(resolved ? "checkCircle" : typeMeta.icon, 19)}</span>
        <div class="exception-main">
          <div class="exception-top">
            <span class="pill ${resolved ? "pill-green" : "pill-coral"}">${resolved ? "已解决" : "处理中"}</span>
            <span class="exception-type">${typeMeta.label}</span>
            <span class="severity-pill ${resolved ? "sev-resolved" : `sev-${e.severity}`}">${resolved ? "已关闭" : `${sevLabel}优先级`}</span>
            <button type="button" class="exception-order-ref" data-action="open-order-detail" data-id="${e.order_id}">${esc(e.order_no)} ${icon("arrowUpRight", 12)}</button>
          </div>
          <p class="exception-desc">${multiline(e.description)}</p>
          ${resolved ? `<div class="resolution-box">${icon("checkCircle", 15)}<div><strong>处理结果：</strong>${multiline(e.resolution)}</div></div>` : ""}
          <div class="exception-meta">
            <span>${icon("users", 12)}${esc(e.customer_name)} · ${esc(e.customer_country)}</span>
            <span>${icon("calendar", 12)}发生于 ${fmtDate(e.occurred_at)}</span>
            ${resolved && e.resolved_at ? `<span>${icon("check", 12)}解决于 ${fmtDate(e.resolved_at)}</span>` : ""}
          </div>
        </div>
        <div class="exception-actions">
          ${!resolved ? `<button type="button" class="btn btn-primary btn-sm" data-action="resolve-exception" data-id="${e.id}">${icon("check", 15)}标记解决</button>` : ""}
          <div class="exception-actions-row">
            <button type="button" class="btn btn-secondary btn-xs" data-action="edit-exception" data-id="${e.id}">${icon("edit", 13)}编辑</button>
            <button type="button" class="btn btn-danger-soft btn-xs" data-action="delete-exception" data-id="${e.id}">${icon("trash", 13)}删除</button>
          </div>
        </div>
      </article>`;
  }

  function exceptionsListHtml() {
    const items = filteredExceptions();
    if (!items.length) {
      const hasAny = state.exceptions.items.length > 0;
      return `<div class="card">${hasAny
        ? emptyState("search", "没有符合条件的异常记录", "调整搜索关键词、类型或处理状态后再试。", `<button type="button" class="btn btn-secondary btn-sm" data-action="reset-exception-filters">清空筛选</button>`)
        : emptyState("checkCircle", "暂无异常记录", "当订单出现延期、质量、付款或物流问题时，可以在这里记录下来。", `<button type="button" class="btn btn-primary btn-sm" data-action="new-exception">${icon("plus", 15)}记录异常</button>`)}</div>`;
    }
    return `<div class="exceptions-list">${items.map(exceptionCardHtml).join("")}</div>`;
  }

  function exceptionsPageHtml() {
    const s = state.exceptions.summary;
    const total = s.total || 0;
    const chips = [
      { key: "all", label: "全部", count: total },
      { key: "open", label: "处理中", count: s.open || 0 },
      { key: "resolved", label: "已解决", count: s.resolved || 0 },
    ];
    const typeOptions = Object.entries(EXCEPTION_TYPE_META).map(([key, meta]) => `<option value="${key}" ${state.filters.exceptionsType === key ? "selected" : ""}>${meta.label}</option>`).join("");
    const shown = filteredExceptions().length;
    return `
      ${pageHeading("EXCEPTIONS · 风险闭环", "异常记录", "及时记录交期、质量、付款与物流异常，并持续跟进到问题真正解决。", `<button type="button" class="btn btn-primary" data-action="new-exception">${icon("plus", 16)}记录异常</button>`)}
      <section class="summary-grid exception-summary">
        <div class="summary-card"><span class="summary-icon blue">${icon("orders", 19)}</span><div class="summary-copy"><span class="summary-label">全部异常</span><div class="summary-value">${total}<small>条</small></div><span class="summary-sub">完整异常跟踪台账</span></div></div>
        <div class="summary-card"><span class="summary-icon amber">${icon("clock", 19)}</span><div class="summary-copy"><span class="summary-label">处理中</span><div class="summary-value">${s.open || 0}<small>条</small></div><span class="summary-sub">仍需持续跟进</span></div></div>
        <div class="summary-card"><span class="summary-icon coral">${icon("alertTriangle", 19)}</span><div class="summary-copy"><span class="summary-label">高优先级待处理</span><div class="summary-value">${s.high_open || 0}<small>条</small></div><span class="summary-sub">${(s.high_open || 0) > 0 ? "建议优先处理" : "暂无高优先级风险"}</span></div></div>
        <div class="summary-card"><span class="summary-icon">${icon("checkCircle", 19)}</span><div class="summary-copy"><span class="summary-label">已解决</span><div class="summary-value">${s.resolved || 0}<small>条</small></div><span class="summary-sub">${total > 0 ? `解决率 ${Math.round(((s.resolved || 0) / total) * 100)}%` : "暂无记录"}</span></div></div>
      </section>
      <div class="filters-card">
        <div class="toolbar-left">
          <div class="search-box">${icon("search", 16)}<input id="exceptionsSearch" type="search" autocomplete="off" placeholder="搜索订单号、客户或异常描述" value="${esc(state.filters.exceptionsSearch)}" aria-label="搜索异常记录">${searchClearButton("exceptionsSearch", "exceptionsSearch")}</div>
          <div class="select-wrap"><select id="exceptionsType" aria-label="按异常类型筛选"><option value="all">全部异常类型</option>${typeOptions}</select></div>
          <div class="filter-chips">${chips.map((c) => `<button type="button" class="filter-chip ${state.filters.exceptionsStatus === c.key ? "active" : ""}" data-action="set-filter" data-key="exceptionsStatus" data-value="${c.key}">${c.label}<span class="chip-count">${c.count}</span></button>`).join("")}</div>
        </div>
        <div class="toolbar-right"><span class="count-chip" id="exceptionResultCount">显示 ${shown} / ${total} 条</span></div>
      </div>
      <div id="exceptionsList">${exceptionsListHtml()}</div>`;
  }

  function refreshExceptionsList() {
    const list = document.getElementById("exceptionsList");
    if (!list) return;
    list.innerHTML = exceptionsListHtml();
    const count = document.getElementById("exceptionResultCount");
    if (count) count.textContent = `显示 ${filteredExceptions().length} / ${state.exceptions.items.length} 条`;
    toggleClearButton("exceptionsSearch", "exceptionsSearch");
  }

  // ---------------------------------------------------------------------
  // Mail Lab — zero-basis business email practice
  // ---------------------------------------------------------------------
  const PRACTICE_STAGES = [
    { key: "guide", num: "01", label: "带写讲解", sub: "结构 · 用语 · 细节", icon: "bookOpen" },
    { key: "fill", num: "02", label: "填词巩固", sub: "把关键表达写出来", icon: "edit" },
    { key: "write", num: "03", label: "独立写作", sub: "关掉提示，完整写一封", icon: "send" },
  ];

  function practiceLevelClass(levelKey) {
    return levelKey === "grow" ? "grow" : "starter";
  }

  function practiceStageUnlocked(stage, progress) {
    if (stage === "guide") return true;
    if (stage === "fill") return Boolean(progress.guided_done);
    return Boolean(progress.fill_done);
  }

  function practiceStageDone(stage, progress) {
    if (stage === "guide") return Boolean(progress.guided_done);
    if (stage === "fill") return Boolean(progress.fill_done);
    return Boolean(progress.submission_count > 0);
  }

  function practicePathHtml(detail, progress, activeStage) {
    const parts = PRACTICE_STAGES.map((stage, index) => {
      const unlocked = practiceStageUnlocked(stage.key, progress);
      const done = practiceStageDone(stage.key, progress);
      const active = stage.key === activeStage;
      return `
        <button type="button" class="practice-path-step ${active ? "is-active" : ""} ${done ? "is-done" : ""} ${unlocked ? "" : "is-locked"}"
          data-action="practice-set-stage" data-stage="${stage.key}" ${unlocked ? "" : "disabled"} aria-current="${active ? "step" : "false"}" aria-label="${stage.num} ${stage.label}${done ? "（已完成）" : unlocked ? "" : "（未解锁）"}">
          <span class="practice-path-num">${done ? icon("check", 15) : unlocked ? stage.num : icon("lock", 14)}</span>
          <span class="practice-path-copy">
            <strong>${stage.label}${done ? '<span class="path-done-label">已完成</span>' : ""}</strong>
            <small>${stage.sub}</small>
          </span>
        </button>
        ${index < PRACTICE_STAGES.length - 1 ? `<span class="practice-path-link ${done ? "is-done" : ""}" aria-hidden="true"></span>` : ""}`;
    }).join("");
    return `<nav class="practice-path" aria-label="三步学习路径">${parts}</nav>`;
  }

  function practicePageHtml() {
    const overview = state.practiceOverview;
    if (!overview) {
      return `<div class="card"><div class="boot-loading"><span class="spinner"></span><span>正在准备邮件实训场景…</span></div></div>`;
    }
    if (state.practice.activeKey && state.practice.detail) {
      return practiceWorkspaceHtml();
    }
    return practiceOverviewHtml(overview);
  }

  function practiceOverviewHtml(overview) {
    const items = overview.items || [];
    const stats = overview.stats || {};
    const total = stats.total_scenarios || items.length;
    const completed = stats.completed_scenarios || 0;
    const percent = total ? Math.round((completed / total) * 100) : 0;
    const nextItem = items.find((item) => item.key === overview.next_recommended) || items[0];
    const nextLabel = overview.next_recommended && nextItem
      ? `${nextItem.progress.action_label}：${nextItem.title}`
      : nextItem ? `复习：${nextItem.title}` : "开始练习";
    const avg = stats.average_best_score;
    const hero = `
      <section class="mail-hero">
        <div class="mail-hero-copy">
          <span class="mail-hero-kicker">${icon("sparkles", 14)} ZERO-BASIS COACHING · 零基础带练</span>
          <h2>不用怕写错，<br><span>先跟着写一遍。</span></h2>
          <p>每个场景都来自真实外贸往来。带练教练先把一封范文拆成可模仿的步骤，再挖空让你巩固关键表达，最后关掉范文独立写一封，并获得四维诊断。</p>
          <div class="mail-hero-actions">
            <button type="button" class="btn btn-accent" data-action="practice-continue">${icon("play", 15)}${esc(nextLabel)}</button>
            <span>${icon("clock", 14)} 共 ${total} 个场景 · 每个约 10–15 分钟</span>
          </div>
        </div>
        <div class="mail-hero-panel">
          <div class="mail-hero-panel-head">
            <span>你的练习进度</span>
            <strong>${completed}<small> / ${total}</small></strong>
          </div>
          <p>已完成「带写 → 填词 → 独立写作」全部三步的场景</p>
          <div class="mail-hero-bar" aria-hidden="true"><span style="width:${percent}%"></span></div>
          <div class="mail-hero-stats">
            <div><strong>${stats.guided_done_scenarios || 0}</strong><span>完成带写</span></div>
            <div><strong>${stats.fill_done_scenarios || 0}</strong><span>完成填词</span></div>
            <div><strong>${stats.total_submissions || 0}</strong><span>提交作文</span></div>
          </div>
          <div class="mail-hero-foot">
            ${avg !== null && avg !== undefined
              ? `${icon("target", 15)}<span>已提交场景的平均最佳诊断分 <strong>${avg}</strong></span>`
              : `${icon("sparkles", 15)}<span>完成第一封独立写作后，这里会记录你的进步。</span>`}
          </div>
        </div>
      </section>`;

    const pathSteps = `
      <div class="mail-overview-path" aria-label="学习方式">
        <div class="overview-path-item"><span class="overview-path-num">01</span><div><strong>教练带写</strong><span>逐句看范文，解释结构、用语和细节</span></div></div>
        <span class="overview-path-arrow">${icon("arrowRight", 16)}</span>
        <div class="overview-path-item"><span class="overview-path-num">02</span><div><strong>回头填词</strong><span>把关键短语写出来，马上检查对错</span></div></div>
        <span class="overview-path-arrow">${icon("arrowRight", 16)}</span>
        <div class="overview-path-item"><span class="overview-path-num">03</span><div><strong>独立成文</strong><span>自己写完整邮件，获取四维改进建议</span></div></div>
      </div>`;

    const cards = items.map((item) => {
      const p = item.progress;
      const levelCls = practiceLevelClass(item.level_key);
      const stageStates = [
        { key: "guide", label: "带写", done: p.guided_done, unlocked: true },
        { key: "fill", label: "填词", done: p.fill_done, unlocked: p.guided_done },
        { key: "write", label: "写作", done: p.submission_count > 0, unlocked: p.fill_done },
      ];
      const miniStages = stageStates.map((st, index) => `
        <span class="mail-mini-stage ${st.done ? "is-done" : st.unlocked ? "is-open" : "is-locked"}">
          <i>${st.done ? icon("check", 11) : st.unlocked ? String(index + 1) : icon("lock", 10)}</i>${st.label}
        </span>${index < stageStates.length - 1 ? '<span class="mail-mini-link"></span>' : ""}`).join("");
      return `
        <article class="card mail-scenario-card mail-scenario-${levelCls} ${p.completed ? "is-completed" : ""}">
          <div class="mail-card-top">
            <span class="mail-scenario-icon">${icon(item.icon, 21)}</span>
            <span class="mail-level-badge ${levelCls}">${esc(item.level)}</span>
            ${p.submission_count > 0 ? `<span class="mail-best-badge">${icon("target", 12)}最佳 ${p.best_score} 分</span>` : ""}
            <span class="mail-minutes">${icon("clock", 13)}${item.minutes} 分钟</span>
          </div>
          <span class="mail-scenario-tag">${esc(item.tag)}</span>
          <h3 class="mail-scenario-title">${esc(item.title)}</h3>
          <p class="mail-scenario-en">${esc(item.title_en)}</p>
          <p class="mail-scenario-summary">${esc(item.summary)}</p>
          <div class="mail-scenario-meta">
            <span>${icon("users", 13)}${esc(item.company)} · ${esc(item.country)}</span>
            <span>${icon("edit", 13)}${item.steps_count} 步带写</span>
            <span>${icon("fileText", 13)}${item.blanks_count} 个填空</span>
          </div>
          <div class="mail-card-bottom">
            <div class="mail-mini-stages" aria-label="学习进度">${miniStages}</div>
            <button type="button" class="btn ${p.started ? "btn-secondary" : "btn-primary"} btn-sm mail-card-btn" data-action="practice-open" data-key="${item.key}">
              ${esc(p.action_label)} ${icon("arrowRight", 14)}
            </button>
          </div>
          ${p.completed ? '<span class="mail-completed-ribbon">三步已完成</span>' : p.started ? `<span class="mail-progress-label">已开始 · ${p.completion_percent}%</span>` : ""}
        </article>`;
    }).join("");

    return `
      ${pageHeading("MAIL LAB · 零基础商务邮件带练", "零基础，带你写出第一封外贸邮件", "不用怕写错：每个场景都先由教练拆解范文，再用填词巩固，最后关掉提示独立完成并获得四维诊断。")}
      ${hero}
      ${pathSteps}
      <section class="mail-scenarios">
        <div class="mail-section-head">
          <div><span class="eyebrow">SCENARIOS · 订单里的真实场景</span><h2>选择一个业务场景开始</h2></div>
          <p>建议从「入门」按顺序练习；每个场景都会保存进度，可随时中断后继续。</p>
        </div>
        <div class="mail-scenario-grid">${cards}</div>
      </section>
      <p class="mail-disclaimer">${icon("info", 14)}<span>带练讲解为内置的专家示范脚本，离线可用，不调用外部大模型；独立写作反馈是基于任务清单与规则的诊断，仅供练习参考，不等同于正式考试或教师人工评分。</span></p>`;
  }

  async function refreshPracticeOverview() {
    try {
      state.practiceOverview = await api("/api/practice");
    } catch (_err) { /* keep last known overview; detail still works */ }
  }

  async function openPracticeScenario(key) {
    const p = state.practice;
    if (p.saveState === "dirty" && p.activeKey) {
      await practiceSaveDraftNow();
    }
    if (p.saveTimer) {
      clearTimeout(p.saveTimer);
      p.saveTimer = null;
    }
    const detail = await api(`/api/practice/${encodeURIComponent(key)}`);
    const pr = detail.progress;
    p.activeKey = key;
    p.detail = detail;
    p.stage = !pr.guided_done ? "guide" : !pr.fill_done ? "fill" : "write";
    p.guideIndex = Math.max(0, Math.min(pr.guide_step, detail.steps.length - 1));
    p.fillValues = {};
    detail.fill.blanks.forEach((b) => {
      p.fillValues[b.id] = pr.fill_answers && typeof pr.fill_answers[b.id] === "string" ? pr.fill_answers[b.id] : "";
    });
    p.fillResults = { ...(pr.fill_results || {}) };
    p.fillChecked = Object.keys(p.fillResults).length > 0;
    p.draftSubject = pr.draft_subject || "";
    p.draftBody = pr.draft_body || "";
    p.savedSubject = p.draftSubject;
    p.savedBody = p.draftBody;
    p.saveState = "idle";
    p.savingPromise = null;
    p.editVersion = 0;
    p.submitting = false;
    p.showReference = false;
    window.scrollTo(0, 0);
    renderApp();
  }

  function practiceWorkspaceHtml() {
    const p = state.practice;
    const d = p.detail;
    const pr = d.progress;
    const levelCls = practiceLevelClass(d.level_key);
    const doneSteps = (pr.guided_done ? 1 : 0) + (pr.fill_done ? 1 : 0) + (pr.submission_count > 0 ? 1 : 0);
    let stageHtml = "";
    if (p.stage === "guide") stageHtml = practiceGuideHtml(d, pr, p);
    else if (p.stage === "fill") stageHtml = practiceFillHtml(d, pr, p);
    else stageHtml = practiceWriteHtml(d, pr, p);
    return `
      <div class="practice-topbar">
        <button type="button" class="btn btn-ghost btn-sm practice-back" data-action="practice-back">${icon("arrowLeft", 15)}返回场景列表</button>
        <div class="practice-top-meta">
          <span class="mail-level-badge ${levelCls}">${esc(d.level)}</span>
          <span class="mail-scenario-tag">${esc(d.tag)}</span>
          ${pr.submission_count > 0 ? `<span class="mail-best-badge">${icon("target", 12)}最佳 ${pr.best_score} 分</span>` : ""}
        </div>
      </div>
      <section class="practice-heading">
        <div>
          <p class="eyebrow">MAIL LAB · 场景带练</p>
          <h1>${esc(d.title)}</h1>
          <p class="practice-heading-en">${esc(d.title_en)}</p>
        </div>
        <div class="practice-head-stat">
          <span>学习进度</span>
          <strong>${doneSteps}<small> / 3 步</small></strong>
          <div class="practice-head-dots">${PRACTICE_STAGES.map((st) => `<i class="${practiceStageDone(st.key, pr) ? "is-done" : ""}"></i>`).join("")}</div>
        </div>
      </section>
      ${practicePathHtml(d, pr, p.stage)}
      <div class="practice-stage">${stageHtml}</div>`;
  }

  // ---- Stage 1: guided walkthrough ------------------------------------
  function renderEmailLines(text) {
    let html = "";
    String(text || "").split("\n").forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed) {
        html += '<div class="email-line email-line--blank" aria-hidden="true"></div>';
      } else if (line.startsWith("- ")) {
        html += `<div class="email-line email-line--bullet"><span class="email-bullet-dot">•</span><span>${esc(line.slice(2))}</span></div>`;
      } else if (line.startsWith("Subject:")) {
        html += `<div class="email-line email-line--subject"><span class="email-subject-label">SUBJECT</span><span>${esc(line.slice(8).trim())}</span></div>`;
      } else {
        html += `<div class="email-line">${esc(line)}</div>`;
      }
    });
    return html;
  }

  function renderGuideChunk(step, index, latest) {
    return `
      <div class="email-chunk ${latest ? "is-latest" : ""}" data-step="${index + 1}">
        <span class="email-chunk-num" title="第 ${index + 1} 步">${index + 1}</span>
        <div class="email-chunk-content">${renderEmailLines(step.model_text)}</div>
      </div>`;
  }

  function practiceGuideHtml(d, pr, p) {
    const steps = d.steps;
    const idx = Math.max(0, Math.min(p.guideIndex, steps.length - 1));
    const current = steps[idx];
    const last = steps.length - 1;
    const completed = Boolean(pr.guided_done);
    const revealed = steps.slice(0, idx + 1).map((step, i) => renderGuideChunk(step, i, i === idx)).join("");
    const phrases = current.phrases.map((phrase) => `
      <div class="coach-phrase"><code>${esc(phrase.en)}</code><span>${esc(phrase.zh)}</span></div>`).join("");
    let primary = "";
    if (idx < last) {
      primary = `<button type="button" class="btn btn-primary" data-action="practice-guide-next">下一步 ${icon("arrowRight", 15)}</button>`;
    } else if (completed) {
      primary = `<button type="button" class="btn btn-accent" data-action="practice-set-stage" data-stage="fill">${icon("edit", 15)}开始填词练习 ${icon("arrowRight", 15)}</button>`;
    } else {
      primary = `<button type="button" class="btn btn-primary" data-action="practice-guide-finish">${icon("check", 15)}完成带写，进入填词</button>`;
    }
    return `
      <div class="guide-grid">
        <section class="email-studio" aria-label="带写范文">
          <div class="email-studio-bar">
            <div class="window-dots" aria-hidden="true"><i></i><i></i><i></i></div>
            <span class="email-studio-title">${icon("mail", 14)}Model Email · 教练带你写一遍</span>
            <span class="email-step-chip">步骤 ${idx + 1} / ${steps.length}</span>
          </div>
          <div class="email-paper">
            <div class="email-recipient"><span>To</span><strong>${esc(d.customer.contact)} · ${esc(d.customer.company)}</strong><em>${esc(d.customer.country)}</em></div>
            <div class="email-content">${revealed}</div>
            ${completed || idx === last ? "" : `<div class="email-next-ghost"><span>${icon("lock", 13)}下一步将展开：${esc(steps[idx + 1].phase)} — ${esc(steps[idx + 1].tag)}</span></div>`}
          </div>
        </section>
        <aside class="coach-panel" aria-live="polite">
          <div class="coach-head">
            <span class="coach-avatar">${icon("sparkles", 19)}</span>
            <div class="coach-identity"><strong>带练教练</strong><small>${completed ? "本场景带写已完成 · 可随时回看" : `正在带你写第 ${idx + 1} 步，共 ${steps.length} 步`}</small></div>
            <span class="coach-step-count">${String(idx + 1).padStart(2, "0")}<small> / ${String(steps.length).padStart(2, "0")}</small></span>
          </div>
          <div class="coach-progress" aria-hidden="true">${steps.map((_, i) => `<i class="${i < idx || (completed && i <= idx) ? "is-done" : i === idx ? "is-current" : ""}"></i>`).join("")}</div>
          <div class="coach-body">
            <div class="coach-tags"><span class="coach-tag">${esc(current.phase)}</span><span class="coach-tag coach-tag--type">${esc(current.tag)}</span></div>
            <h3>${esc(current.title)}</h3>
            <p class="coach-explain">${esc(current.explanation)}</p>
            <div class="coach-block">
              <span class="coach-label">${icon("messageCircle", 14)}可套用的语块</span>
              <div class="coach-phrases">${phrases}</div>
            </div>
            <div class="coach-tip">
              <span class="coach-tip-icon">${icon("lightbulb", 16)}</span>
              <div><strong>细节提醒</strong><p>${esc(current.tip)}</p></div>
            </div>
            ${completed && idx === last ? `<div class="coach-complete"><span>${icon("checkCircle", 16)}</span><p><strong>带写完成！</strong> 你已经看完这封范文的结构、用语和细节。接下来会遮住范文，只保留挖空版，用自己的记忆填出关键表达。</p></div>` : ""}
          </div>
          <div class="coach-footer">
            <button type="button" class="btn btn-ghost" data-action="practice-guide-prev" ${idx === 0 ? "disabled" : ""}>${icon("arrowLeft", 15)}上一步</button>
            ${primary}
          </div>
        </aside>
      </div>`;
  }

  // ---- Stage 2: fill in the blanks ------------------------------------
  function renderFillInput(number, blank, p, disabled) {
    const id = `b${number}`;
    const value = p.fillValues[id] ?? "";
    const result = p.fillResults[id];
    const stateCls = result === true ? "is-correct" : result === false ? "is-wrong" : "";
    const baseWidth = Math.round(Math.max(72, Math.min(310, blank.width * 8.2)));
    const typedWidth = value ? Math.round(Math.min(330, String(value).length * 8.4 + 20)) : 0;
    const width = Math.max(baseWidth, typedWidth);
    return `<span class="fill-blank-wrap ${stateCls}"><span class="fill-blank-no" aria-hidden="true">${number}</span><input type="text" class="fill-input ${stateCls}" id="fill-${id}" data-fill-id="${id}" value="${esc(value)}" style="width:${width}px" maxlength="200" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="填入 ${number}" aria-label="第 ${number} 空：${esc(blank.hint)}" ${disabled ? "disabled" : ""}></span>`;
  }

  function renderFillLine(line, blanksById, p, disabled) {
    if (!line.trim()) return '<div class="email-line email-line--blank" aria-hidden="true"></div>';
    let bullet = false;
    let subject = false;
    let content = line;
    if (content.startsWith("- ")) {
      bullet = true;
      content = content.slice(2);
    }
    if (content.startsWith("Subject:")) {
      subject = true;
      content = content.slice(8).trim();
    }
    let html = "";
    let lastIndex = 0;
    const re = /\[\[(\d+)\]\]/g;
    let match;
    while ((match = re.exec(content)) !== null) {
      html += esc(content.slice(lastIndex, match.index));
      const number = Number(match[1]);
      const blank = blanksById[number];
      if (blank) html += renderFillInput(number, blank, p, disabled);
      lastIndex = re.lastIndex;
    }
    html += esc(content.slice(lastIndex));
    if (subject) return `<div class="email-line email-line--subject"><span class="email-subject-label">SUBJECT</span><span>${html}</span></div>`;
    if (bullet) return `<div class="email-line email-line--bullet"><span class="email-bullet-dot">•</span><span>${html}</span></div>`;
    return `<div class="email-line">${html}</div>`;
  }

  function practiceFillHtml(d, pr, p) {
    const disabled = Boolean(pr.fill_done);
    const total = d.fill.blanks.length;
    const blanksById = {};
    d.fill.blanks.forEach((blank) => { blanksById[Number(blank.id.slice(1))] = blank; });
    const paper = d.fill.template.split("\n").map((line) => renderFillLine(line, blanksById, p, disabled)).join("");
    const correctCount = d.fill.blanks.filter((b) => p.fillResults[b.id] === true).length;
    const anyResults = p.fillChecked || Object.keys(p.fillResults).length > 0;
    const allCorrect = disabled || (anyResults && correctCount === total);
    const hints = d.fill.blanks.map((b, i) => `
      <li>
        <span class="fill-hint-num">${i + 1}</span>
        <div><strong>${esc(b.hint)}</strong><small>首词提示：<code>${esc(b.first_word)}</code></small></div>
      </li>`).join("");
    let banner = "";
    if (allCorrect) {
      banner = `<div class="fill-result-banner success">${icon("checkCircle", 19)}<div><strong>填词全部正确！</strong><span>你已经写出了 ${total} 个关键表达。下一步关掉范文，独立完成整封邮件。</span></div></div>`;
    } else if (anyResults) {
      banner = `<div class="fill-result-banner retry">${icon("alertCircle", 19)}<div><strong>答对 ${correctCount} / ${total} 个</strong><span>红色空格可以修改后重新检查。右侧的中文提示和首词会帮你回忆。</span></div></div>`;
    }
    return `
      <div class="fill-grid">
        <section class="email-studio fill-studio" aria-label="填词练习">
          <div class="email-studio-bar">
            <div class="window-dots" aria-hidden="true"><i></i><i></i><i></i></div>
            <span class="email-studio-title">${icon("edit", 14)}Fill in the Blanks · 把关键词补回来</span>
            <span class="email-step-chip">${disabled ? `${total} / ${total} 正确` : `${correctCount} / ${total} 已答对`}</span>
          </div>
          <div class="email-paper fill-paper">
            <div class="email-recipient"><span>To</span><strong>${esc(d.customer.contact)} · ${esc(d.customer.company)}</strong><em>${esc(d.customer.country)}</em></div>
            <div class="email-content">${paper}</div>
          </div>
          <div class="fill-paper-actions">
            <span class="fill-input-tip">${icon("info", 14)}大小写、首尾标点不敏感；答案中的连字符 – 与 - 等价。</span>
            <div>
              ${disabled
                ? `<span class="fill-done-chip">${icon("checkCircle", 15)}已全部答对</span>`
                : `<button type="button" class="btn btn-primary" data-action="practice-check-fill">${icon("checkCircle", 16)}检查填空</button>`}
              ${disabled ? `<button type="button" class="btn btn-accent" data-action="practice-set-stage" data-stage="write">${icon("send", 15)}进入独立写作 ${icon("arrowRight", 15)}</button>` : ""}
            </div>
          </div>
        </section>
        <aside class="fill-aside">
          <div class="fill-intro">
            <span class="mini-eyebrow">STEP 02 · 填词巩固</span>
            <h2>回头填一次，记忆更牢</h2>
            <p>刚才的范文现在变成了挖空版。根据提示，在每个空里填入最合适的英文单词或短语。做完后点击「检查填空」，答对全部就能解锁独立写作。</p>
          </div>
          ${banner}
          <div class="fill-hints-panel">
            <div class="fill-hints-head"><h3>${icon("lightbulb", 15)}填空提示</h3><span>共 ${total} 空</span></div>
            <ol class="fill-hints">${hints}</ol>
          </div>
          ${disabled ? `<div class="fill-complete-card"><span>${icon("checkCircle", 18)}</span><div><strong>第二步已完成</strong><p>这一轮已经全部答对。现在进入独立写作：不要回看范文，先写出你自己的版本。</p></div></div>` : `<div class="fill-encourage">${icon("sparkles", 15)}<span>想不起来时，先看提示的中文意思和首词，不要急着猜。答错不扣分，可以无限次检查。</span></div>`}
        </aside>
      </div>`;
  }

  // ---- Stage 3: independent writing + diagnosis -----------------------
  function countEnglishWordsClient(text) {
    return (String(text || "").match(/[A-Za-z0-9]+(?:['’\-][A-Za-z0-9]+)*/g) || []).length;
  }

  function practiceSaveIndicatorHtml(p) {
    if (p.saveState === "saving") return `<span class="save-spinner"></span>正在保存草稿…`;
    if (p.saveState === "dirty") return `${icon("clock", 13)}有修改，稍后自动保存…`;
    if (p.saveState === "saved") {
      let timeText = "";
      try {
        const dt = new Date(p.savedAt || Date.now());
        if (!Number.isNaN(dt.getTime())) timeText = ` · ${pad2(dt.getHours())}:${pad2(dt.getMinutes())}`;
      } catch (_err) { /* ignore */ }
      return `${icon("checkCircle", 13)}草稿已保存${timeText}`;
    }
    if (p.saveState === "error") return `${icon("alertCircle", 13)}自动保存暂时失败，修改后会重试`;
    if (p.draftSubject || p.draftBody) return `${icon("checkCircle", 13)}已载入上次保存的草稿`;
    return `${icon("info", 13)}草稿会自动保存，不用担心丢失`;
  }

  function updatePracticeSaveIndicator() {
    const el = document.getElementById("practiceSaveIndicator");
    if (!el) return;
    el.classList.toggle("is-error", state.practice.saveState === "error");
    el.classList.toggle("is-saved", state.practice.saveState === "saved");
    el.innerHTML = practiceSaveIndicatorHtml(state.practice);
  }

  function updatePracticeEditorMeta() {
    const p = state.practice;
    if (!p.detail) return;
    const count = countEnglishWordsClient(p.draftBody);
    const wc = document.getElementById("practiceWordCount");
    const target = document.getElementById("practiceWordTarget");
    if (wc) wc.textContent = `${count} 词`;
    if (target) {
      const range = p.detail.writing.word_range;
      target.textContent = count === 0 ? `建议 ${range} 词` : count < p.detail.writing.min_words ? `建议 ${range} 词 · 还差一些` : count > p.detail.writing.max_words ? `建议 ${range} 词 · 可以更精简` : `建议 ${range} 词 · 词数合适`;
      target.classList.toggle("is-ok", count >= p.detail.writing.min_words && count <= p.detail.writing.max_words);
    }
    updatePracticeSaveIndicator();
  }

  function practiceHandleDraftInput(field, value) {
    const p = state.practice;
    if (!p.activeKey || !p.detail) return;
    if (field === "subject") p.draftSubject = value;
    else p.draftBody = value;
    p.editVersion += 1;
    p.saveState = "dirty";
    updatePracticeEditorMeta();
    if (p.saveTimer) clearTimeout(p.saveTimer);
    p.saveTimer = setTimeout(() => {
      p.saveTimer = null;
      practiceSaveDraftNow().catch(() => { /* indicator already reflects error */ });
    }, 650);
  }

  async function practiceSaveDraftNow() {
    const p = state.practice;
    if (!p.activeKey || !p.detail) return;
    if (p.savingPromise) {
      p.pendingSave = true;
      return p.savingPromise;
    }
    const key = p.activeKey;
    const subject = p.draftSubject;
    const body = p.draftBody;
    const version = p.editVersion;
    p.saveState = "saving";
    updatePracticeSaveIndicator();
    const promise = (async () => {
      try {
        const res = await api(`/api/practice/${encodeURIComponent(key)}/draft`, {
          method: "PUT", body: { subject, body },
        });
        if (state.practice.activeKey === key && state.practice.detail && state.practice.detail.key === key) {
          p.detail.progress.draft_subject = subject;
          p.detail.progress.draft_body = body;
          if (p.editVersion === version) {
            p.savedSubject = subject;
            p.savedBody = body;
            p.saveState = "saved";
            p.savedAt = res.saved_at;
          } else {
            p.saveState = "dirty";
          }
        }
      } catch (err) {
        if (state.practice.activeKey === key) {
          p.saveState = "error";
          updatePracticeSaveIndicator();
        }
        throw err;
      } finally {
        p.savingPromise = null;
        updatePracticeSaveIndicator();
        if (p.activeKey === key && (p.pendingSave || p.saveState === "dirty")) {
          p.pendingSave = false;
          if (p.saveTimer) clearTimeout(p.saveTimer);
          p.saveTimer = setTimeout(() => {
            p.saveTimer = null;
            practiceSaveDraftNow().catch(() => {});
          }, 80);
        }
      }
    })();
    p.savingPromise = promise;
    return promise;
  }

  function practiceWriteHtml(d, pr, p) {
    const writing = d.writing;
    const wordCount = countEnglishWordsClient(p.draftBody);
    const feedback = pr.latest_feedback;
    const facts = d.brief.map((row) => `<div class="write-fact-row"><span>${esc(row.label)}</span><strong>${esc(row.value)}</strong></div>`).join("");
    const checklist = writing.checklist.map((label, i) => `<li><span>${i + 1}</span>${esc(label)}</li>`).join("");
    const reminders = writing.reminders.map((r) => `<li>${esc(r)}</li>`).join("");
    const saveLabel = practiceSaveIndicatorHtml(p);
    return `
      <div class="write-grid">
        <section class="write-editor-card">
          <div class="write-editor-bar">
            <div>
              <span class="window-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <strong>Your Email · 独立写作</strong>
            </div>
            <span class="save-indicator ${p.saveState === "saved" ? "is-saved" : p.saveState === "error" ? "is-error" : ""}" id="practiceSaveIndicator">${saveLabel}</span>
          </div>
          <div class="write-editor-body">
            <label class="write-label" for="practiceSubject"><span>邮件主题 <em>Subject line</em></span><small>示例：Quotation for ... / Production Update – Order ...</small></label>
            <div class="write-subject-wrap">${icon("mail", 17)}<input id="practiceSubject" type="text" maxlength="300" value="${esc(p.draftSubject)}" placeholder="在这里写邮件主题…" autocomplete="off" autocapitalize="off" spellcheck="false"></div>
            <label class="write-label" for="practiceBody"><span>邮件正文 <em>Email body</em></span><small>请包含称呼、正文、结尾和签名</small></label>
            <textarea id="practiceBody" class="practice-editor" maxlength="12000" spellcheck="false" autocapitalize="sentences" placeholder="Dear ...,&#10;&#10;在这里写出完整邮件…">${esc(p.draftBody)}</textarea>
          </div>
          <div class="write-editor-foot">
            <div class="write-counts"><strong id="practiceWordCount">${wordCount} 词</strong><span id="practiceWordTarget" class="${wordCount >= writing.min_words && wordCount <= writing.max_words ? "is-ok" : ""}">${wordCount === 0 ? `建议 ${writing.word_range} 词` : wordCount < writing.min_words ? `建议 ${writing.word_range} 词 · 还差一些` : wordCount > writing.max_words ? `建议 ${writing.word_range} 词 · 可以更精简` : `建议 ${writing.word_range} 词 · 词数合适`}</span></div>
            <button type="button" class="btn btn-primary write-submit-btn" data-action="practice-submit" ${p.submitting ? "disabled" : ""}>${p.submitting ? '<span class="spinner spinner-sm"></span>正在诊断…' : `${icon("send", 15)}${pr.submission_count > 0 ? "提交修改稿" : "提交并诊断"}`}</button>
          </div>
        </section>
        <aside class="write-brief">
          <div class="write-brief-card write-brief-context">
            <span class="mini-eyebrow">STEP 03 · 独立写作</span>
            <h2>现在，关掉范文自己写</h2>
            <p>${esc(d.context)}</p>
            <div class="write-objective"><span>${icon("target", 15)}本次任务</span><p>${esc(d.objective)}</p></div>
            <div class="write-tone"><span>${icon("messageCircle", 15)}语气</span><p>${esc(d.tone)}</p></div>
          </div>
          <details class="write-brief-card write-facts">
            <summary>${icon("fileText", 16)}<span>情境与事实卡</span><small>${d.brief.length} 条关键信息 · 点击展开</small>${icon("chevronRight", 15)}</summary>
            <div class="write-fact-list">${facts}</div>
          </details>
          <div class="write-brief-card write-checklist">
            <h3>${icon("checkCircle", 17)}这封邮件要覆盖这些要点</h3>
            <ul>${checklist}</ul>
          </div>
          <details class="write-brief-card write-reminders">
            <summary>${icon("lightbulb", 16)}<span>写作结构小提醒</span>${icon("chevronRight", 15)}</summary>
            <ul>${reminders}</ul>
          </details>
        </aside>
      </div>
      ${feedback ? practiceFeedbackHtml(feedback, pr, p, d) : `
        <section class="mail-diag-placeholder">
          <span class="mail-diag-icon">${icon("target", 20)}</span>
          <div><strong>提交后会得到一份写作诊断报告</strong><p>系统会从四个维度帮你检查：任务完成 50 分、结构与格式 20 分、语气与专业度 15 分、语言与简洁 15 分。每个未通过项都会告诉你具体怎么改。</p></div>
          <div class="mail-diag-dims"><span>任务完成</span><span>结构与格式</span><span>语气与专业度</span><span>语言与简洁</span></div>
        </section>`}
      ${feedback && p.showReference ? `
        <section class="reference-email-card">
          <div class="reference-head"><div><span class="mini-eyebrow">MODEL EMAIL · 参考范文</span><h2>对照范文，看看可以怎样表达</h2></div><span class="reference-note">${icon("info", 13)}不是唯一答案，重点是信息完整、表达得体</span></div>
          <div class="email-paper reference-paper"><div class="email-content">${renderEmailLines(d.model_email)}</div></div>
        </section>` : ""}`;
  }

  function practiceFeedbackHtml(feedback, pr, p, d) {
    const score = Math.max(0, Math.min(100, Number(feedback.score) || 0));
    const history = pr.submissions.slice().reverse().map((s, i) => `<span class="history-pill ${i === pr.submissions.length - 1 ? "is-latest" : ""}">第 ${i + 1} 稿 <strong>${s.score}</strong></span>`).join(`<span class="history-arrow">${icon("arrowRight", 12)}</span>`);
    const dimensions = feedback.dimensions.map((dim) => {
      const pct = dim.max_score ? Math.round((dim.score / dim.max_score) * 100) : 0;
      return `<div class="diag-dim-card diag-dim-${dim.key}">
          <div class="diag-dim-top"><span>${esc(dim.label)}</span><strong>${dim.score}<small> / ${dim.max_score}</small></strong></div>
          <div class="diag-dim-bar"><span style="width:${pct}%"></span></div>
          <p>${esc(dim.description)}</p>
        </div>`;
    }).join("");
    const checkGroups = feedback.dimensions.map((dim) => {
      const rows = dim.items.map((item) => `
        <li class="${item.passed ? "is-pass" : "is-fail"}">
          <span class="check-mark">${icon(item.passed ? "checkCircle" : "alertCircle", 15)}</span>
          <div><span>${esc(item.label)}</span>${item.passed ? "" : `<small>${esc(item.tip)}</small>`}</div>
        </li>`).join("");
      return `<div class="diag-check-group"><div class="diag-check-head"><strong>${esc(dim.label)}</strong><span>${dim.score} / ${dim.max_score}</span></div><ul>${rows}</ul></div>`;
    }).join("");
    const strengths = feedback.strengths.length
      ? `<ul class="diag-strengths">${feedback.strengths.map((s) => `<li>${icon("checkCircle", 14)}<span>${esc(s)}</span></li>`).join("")}</ul>`
      : '<p class="diag-empty-note">先把主题、称呼、正文层次和签名写完整，你的优势会出现在这里。</p>';
    const suggestions = feedback.suggestions.length
      ? `<ol class="diag-suggestions">${feedback.suggestions.map((s) => `<li><span class="suggestion-dim">${esc(s.dimension)}</span><strong>${esc(s.label)}</strong><p>${esc(s.tip)}</p></li>`).join("")}</ol>`
      : `<div class="diag-all-pass">${icon("checkCircle", 22)}<div><strong>所有检查项均已通过</strong><p>可以尝试再写一稿，用更自然、简洁的表达巩固这次学习。</p></div></div>`;
    return `
      <section class="feedback-card" id="writingFeedback">
        <div class="feedback-hero">
          <div class="feedback-hero-copy">
            <span class="mini-eyebrow">DIAGNOSTIC REPORT · 四维写作诊断</span>
            <h2>${esc(feedback.level)}</h2>
            <p>${esc(feedback.summary)}</p>
            <div class="feedback-meta-row">
              <span>${icon("edit", 13)}第 ${pr.submission_count} 稿</span>
              <span>${icon("fileText", 13)}正文 ${feedback.word_count} 词 · 建议 ${feedback.word_range} 词</span>
              <span>${icon("target", 13)}最佳 ${pr.best_score} 分</span>
            </div>
            ${pr.submissions.length > 1 ? `<div class="feedback-history"><span>修改轨迹</span>${history}</div>` : ""}
          </div>
          <div class="score-ring ring-${feedback.level_key}" style="--score:${score}">
            <div><strong>${score}</strong><small>/ 100</small><span>离线诊断分</span></div>
          </div>
        </div>
        <div class="diag-dims">${dimensions}</div>
        <div class="feedback-detail-grid">
          <div class="diag-checks-panel">
            <h3>${icon("target", 17)}逐项检查明细</h3>
            ${checkGroups}
          </div>
          <div class="diag-side-panel">
            <div class="diag-side-block diag-strength-block">
              <h3>${icon("sparkles", 16)}做得好的地方</h3>
              ${strengths}
            </div>
            <div class="diag-side-block diag-suggestion-block">
              <h3>${icon("edit", 16)}优先改进建议</h3>
              ${suggestions}
            </div>
          </div>
        </div>
        <div class="feedback-footer">
          <p class="feedback-disclaimer">${icon("info", 14)}<span>${esc(feedback.disclaimer)}</span></p>
          <div class="feedback-footer-actions">
            <button type="button" class="btn btn-secondary btn-sm" data-action="practice-set-stage" data-stage="guide">${icon("bookOpen", 14)}回看带写</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="practice-toggle-reference">${icon("fileText", 14)}${p.showReference ? "收起参考范文" : "对照参考范文"}</button>
          </div>
        </div>
      </section>`;
  }

  // ---------------------------------------------------------------------
  // Modal infrastructure
  // ---------------------------------------------------------------------
  async function pushModal(modal) {
    state.modalStack.push(modal);
    await paintModal();
  }

  async function closeModal() {
    if (!state.modalStack.length) return;
    state.modalStack.pop();
    await paintModal();
  }

  async function paintModal() {
    const root = document.getElementById("modalRoot");
    const modal = state.modalStack[state.modalStack.length - 1];
    if (!modal) {
      root.innerHTML = "";
      document.body.classList.remove("modal-open");
      return;
    }
    let html = "";
    let layerClass = "";
    try {
      switch (modal.type) {
        case "customerDetail":
          modal.data = await api(`/api/customers/${modal.id}`);
          html = customerDrawerHtml(modal.data, modal);
          layerClass = "modal-layer--drawer";
          break;
        case "orderDetail":
          modal.data = await api(`/api/orders/${modal.id}`);
          html = orderDrawerHtml(modal.data);
          layerClass = "modal-layer--drawer";
          break;
        case "customerForm":
          html = customerFormHtml(modal);
          break;
        case "followupForm":
          html = followupFormHtml(modal);
          break;
        case "orderForm":
          html = orderFormHtml(modal);
          break;
        case "paymentForm":
          html = paymentFormHtml(modal);
          break;
        case "logisticsForm":
          html = logisticsFormHtml(modal);
          break;
        case "exceptionForm":
          html = exceptionFormHtml(modal);
          break;
        case "confirm":
          html = confirmDialogHtml(modal);
          break;
        default:
          throw new Error("Unknown modal type");
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        state.modalStack.pop();
        toast(err.message, "error");
        return paintModal();
      }
      throw err;
    }
    root.innerHTML = `<div class="modal-layer ${layerClass}">${html}</div>`;
    document.body.classList.add("modal-open");
    if (modal.type === "paymentForm") {
      const form = root.querySelector("#modalForm");
      if (form) updatePaymentPreview(form);
    }
    if (!modal._focused) {
      modal._focused = true;
      requestAnimationFrame(() => {
        if (state.modalStack[state.modalStack.length - 1] !== modal) return;
        const target = root.querySelector("[autofocus]")
          || root.querySelector(".modal-form input:not([type=hidden]):not(:disabled), .modal-form textarea:not(:disabled), .modal-form select:not(:disabled)")
          || root.querySelector(".drawer, .dialog");
        if (target) {
          try { target.focus({ preventScroll: true }); } catch (_err) { /* ignore */ }
        }
      });
    }
  }

  function dialogFormShell({ title, subtitle = "", kicker = "", formType, id = null, body, submitLabel, size = "", extraAttrs = "" }) {
    return `
      <div class="dialog ${size}" role="dialog" aria-modal="true" aria-labelledby="dialogTitle" tabindex="-1">
        <form class="modal-form" id="modalForm" data-form="${formType}" data-id="${id ?? ""}" ${extraAttrs} novalidate>
          <div class="modal-header">
            <div class="modal-header-copy">
              ${kicker ? `<span class="modal-kicker">${esc(kicker)}</span>` : ""}
              <h2 class="modal-title" id="dialogTitle">${esc(title)}</h2>
              ${subtitle ? `<p class="modal-subtitle">${esc(subtitle)}</p>` : ""}
            </div>
            <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭">${icon("x", 18)}</button>
          </div>
          <div class="modal-body">
            <div class="form-error" id="formError" role="alert" hidden></div>
            ${body}
          </div>
          <div class="modal-footer">
            <button type="button" class="btn btn-secondary" data-action="close-modal">取消</button>
            <button type="submit" class="btn btn-primary">${icon("check", 16)}${esc(submitLabel)}</button>
          </div>
        </form>
      </div>`;
  }

  function confirmDialogHtml(modal) {
    const neutral = modal.tone === "neutral";
    return `
      <div class="dialog dialog-sm" role="alertdialog" aria-modal="true" aria-labelledby="confirmTitle" aria-describedby="confirmDesc" tabindex="-1">
        <div class="confirm-body">
          <div class="confirm-icon ${neutral ? "neutral" : ""}">${icon(modal.icon || (neutral ? "info" : "trash"), 25)}</div>
          <h2 id="confirmTitle">${esc(modal.title)}</h2>
          <p id="confirmDesc">${esc(modal.message)}</p>
          <div class="confirm-actions">
            <button type="button" class="btn btn-secondary" data-action="close-modal">取消</button>
            <button type="button" class="btn ${neutral ? "btn-primary" : "btn-danger"}" data-action="confirm-accept">${esc(modal.confirmLabel || "确认")}</button>
          </div>
        </div>
      </div>`;
  }

  function openConfirm({ title, message, confirmLabel, icon, tone, onConfirm }) {
    return pushModal({ type: "confirm", title, message, confirmLabel, icon, tone, onConfirm });
  }

  // ---------------------------------------------------------------------
  // Follow-up card (shared by customer drawer / order drawer)
  // ---------------------------------------------------------------------
  function followupCardHtml(f, { actions = true, showOrder = true } = {}) {
    const method = FOLLOWUP_METHOD_META[f.method] || FOLLOWUP_METHOD_META.other;
    const todoClass = f.todo_state === "overdue" ? "is-overdue" : f.todo_done ? "is-done" : "";
    const nextDone = f.todo_done ? "false" : "true";
    const toggleLabel = f.todo_done ? "恢复为待办" : "标记待办为已完成";
    const todoHtml = f.next_todo
      ? `<div class="followup-todo ${todoClass}">
          <button type="button" class="todo-check ${f.todo_done ? "checked" : ""}" data-action="toggle-todo" data-id="${f.id}" data-done="${nextDone}" aria-label="${toggleLabel}：${esc(f.next_todo)}">${icon("check", 12)}</button>
          <div class="followup-todo-main">
            <div class="followup-todo-label"><span>后续待办</span>${todoDueBadge(f)}</div>
            <p class="followup-todo-text">${esc(f.next_todo)}</p>
          </div>
        </div>`
      : "";
    return `
      <article class="followup-card">
        <div class="followup-top">
          <span class="followup-method">${icon(method.icon, 12)}${method.label}</span>
          <span class="followup-time">${fmtDateTime(f.contact_time)}</span>
          ${showOrder && f.order_no ? `<span class="followup-order-tag">${icon("package", 11)} ${esc(f.order_no)}</span>` : ""}
        </div>
        <p class="followup-content">${multiline(f.content)}</p>
        ${todoHtml}
        ${actions ? `<div class="followup-actions">
          <button type="button" class="icon-action" data-action="edit-followup" data-id="${f.id}" title="编辑跟进记录" aria-label="编辑跟进记录">${icon("edit", 15)}</button>
          <button type="button" class="icon-action danger" data-action="delete-followup" data-id="${f.id}" title="删除跟进记录" aria-label="删除跟进记录">${icon("trash", 15)}</button>
        </div>` : ""}
      </article>`;
  }

  // ---------------------------------------------------------------------
  // Customer detail drawer
  // ---------------------------------------------------------------------
  function customerOrderItemHtml(o) {
    return `
      <button type="button" class="customer-order-item" data-action="open-order-detail" data-id="${o.id}">
        <span class="order-mark stage-${o.stage}">${icon("package", 18)}</span>
        <span class="customer-order-main">
          <span class="customer-order-top"><strong>${esc(o.product_name)}</strong><span>${esc(o.order_no)}</span></span>
          <span class="customer-order-product">${fmtNumber(o.quantity)} 件 · 预计 ${fmtDate(o.expected_delivery_date)} 交货</span>
          <span class="customer-order-sub">${deliveryChip(o)} <span>${paymentDisplay(o).label}</span>${o.is_completed ? '<span class="pill pill-green">已完成</span>' : ""}</span>
        </span>
        <span class="customer-order-right">
          <span class="money">${fmtMoney(o.amount)}</span>
          ${stagePill(o.stage)}
        </span>
      </button>`;
  }

  function customerDrawerHtml(data, modal) {
    const c = data.customer;
    const stats = data.stats;
    const tab = modal.tab === "followups" ? "followups" : "orders";
    const contacts = [];
    if (c.contact_name) contacts.push(`<span class="contact-item">${icon("users", 13)}<span>${esc(c.contact_name)}</span></span>`);
    if (c.email) contacts.push(`<span class="contact-item">${icon("mail", 13)}<span>${esc(c.email)}</span></span>`);
    if (c.phone) contacts.push(`<span class="contact-item">${icon("phone", 13)}<span>${esc(c.phone)}</span></span>`);
    let tabContent = "";
    if (tab === "orders") {
      tabContent = data.orders.length
        ? `<div class="customer-orders">${data.orders.map(customerOrderItemHtml).join("")}</div>`
        : emptyState("package", "还没有订单", "为这位客户创建第一笔订单，开始跟踪从询盘到出货的全过程。", "", true);
    } else {
      tabContent = data.followups.length
        ? `<div class="followup-list">${data.followups.map((f) => followupCardHtml(f, { actions: true, showOrder: true })).join("")}</div>`
        : emptyState("messageCircle", "还没有跟进记录", "记录第一次沟通的时间、内容与后续待办。", `<button type="button" class="btn btn-secondary btn-sm" data-action="new-followup" data-customer-id="${c.id}">${icon("plus", 14)}记录第一次跟进</button>`, true);
    }
    return `
      <aside class="drawer detail-drawer" role="dialog" aria-modal="true" aria-labelledby="customerDrawerTitle" tabindex="-1">
        <header class="drawer-head">
          <div class="drawer-head-top">
            <div class="drawer-identity">
              <span class="avatar av-${c.id % 6}">${esc(initialsOf(c.name))}</span>
              <div>
                <h2 id="customerDrawerTitle">${esc(c.name)}</h2>
                <span class="customer-country">${icon("globe", 13)}${esc(c.country)}</span>
              </div>
            </div>
            <div class="drawer-head-actions">
              <button type="button" class="icon-action" data-action="edit-customer" data-id="${c.id}" title="编辑客户" aria-label="编辑客户">${icon("edit", 17)}</button>
              <button type="button" class="icon-action danger" data-action="delete-customer" data-id="${c.id}" title="删除客户" aria-label="删除客户">${icon("trash", 17)}</button>
              <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭客户档案">${icon("x", 18)}</button>
            </div>
          </div>
          <div class="drawer-contact-row">${contacts.join("") || "<span>暂未填写联系方式</span>"}</div>
        </header>
        <div class="drawer-tabs" role="tablist" aria-label="客户档案内容">
          <button type="button" role="tab" aria-selected="${tab === "orders"}" class="drawer-tab ${tab === "orders" ? "active" : ""}" data-action="set-customer-tab" data-tab="orders">订单记录<span class="tab-count">${data.orders.length}</span></button>
          <button type="button" role="tab" aria-selected="${tab === "followups"}" class="drawer-tab ${tab === "followups" ? "active" : ""}" data-action="set-customer-tab" data-tab="followups">跟进记录<span class="tab-count">${data.followups.length}</span></button>
        </div>
        <div class="modal-body">
          <div class="info-panel">
            <div class="info-label">${icon("sparkles", 13)}客户需求</div>
            <p>${c.needs ? multiline(c.needs) : '<span class="muted">暂未填写客户需求，点击右上角编辑按钮补充。</span>'}</p>
          </div>
          <div class="customer-stats-row">
            <div class="customer-stat-box"><span>订单总数</span><strong>${stats.order_count} 笔</strong></div>
            <div class="customer-stat-box"><span>进行中</span><strong>${stats.active_order_count} 笔</strong></div>
            <div class="customer-stat-box"><span>累计金额</span><strong title="${fmtMoney(stats.total_amount, true)} USD">${fmtMoney(stats.total_amount)}</strong></div>
            <div class="customer-stat-box"><span>待跟进</span><strong>${stats.pending_todos} 项</strong></div>
          </div>
          <div class="section-heading">
            <h3>${tab === "orders" ? "订单记录" : "跟进记录"} <span class="section-count">${tab === "orders" ? data.orders.length : data.followups.length}</span></h3>
            ${tab === "orders"
              ? `<button type="button" class="text-link" data-action="new-order" data-customer-id="${c.id}">${icon("plus", 14)}新建订单</button>`
              : `<button type="button" class="text-link" data-action="new-followup" data-customer-id="${c.id}">${icon("plus", 14)}记录跟进</button>`}
          </div>
          ${tabContent}
        </div>
        <footer class="drawer-footer">
          <span class="footer-note">建档于 ${fmtDate(c.created_at)}</span>
          <div class="drawer-footer-right">
            <button type="button" class="btn btn-secondary btn-sm" data-action="edit-customer" data-id="${c.id}">${icon("edit", 14)}编辑档案</button>
            <button type="button" class="btn btn-primary btn-sm" data-action="${tab === "followups" ? "new-followup" : "new-order"}" data-customer-id="${c.id}">${icon("plus", 14)}${tab === "followups" ? "记录跟进" : "新建订单"}</button>
          </div>
        </footer>
      </aside>`;
  }

  // ---------------------------------------------------------------------
  // Order detail drawer
  // ---------------------------------------------------------------------
  function orderBannerHtml(o) {
    if (o.delivery_state === "completed") {
      return `<div class="alert-banner completed">${icon("checkCircle", 16)}<span>订单已于 ${fmtDate(o.completed_at)} 完成归档，款项已结清，物流已签收。</span></div>`;
    }
    if (o.delivery_state === "overdue") {
      return `<div class="alert-banner overdue">${icon("alertCircle", 16)}<span>交期已逾期 ${-o.days_left} 天，预计交货日期为 ${fmtDate(o.expected_delivery_date)}。建议立即确认最新生产或物流进度，并与客户同步。</span></div>`;
    }
    if (o.delivery_state === "due_today") {
      return `<div class="alert-banner due_today">${icon("bell", 16)}<span>预计今天（${fmtDate(o.expected_delivery_date)}）交货，请尽快确认发货、签收与回款安排。</span></div>`;
    }
    if (o.delivery_state === "due_soon") {
      return `<div class="alert-banner due_soon">${icon("clock", 16)}<span>距离预计交货还有 ${o.days_left} 天（${fmtDate(o.expected_delivery_date)}），请留意生产与出货节点。</span></div>`;
    }
    return "";
  }

  function stageActionHtml(o) {
    if (o.is_completed) {
      return `<div class="stage-action-row">
          <span class="stage-action-note">${icon("checkCircle", 13)}订单已归档完成，所有环节均已走完。</span>
          <button type="button" class="btn btn-secondary btn-sm" data-action="reopen-order" data-id="${o.id}">恢复为进行中</button>
        </div>`;
    }
    if (o.stage !== "shipping") {
      const next = STAGE_META[o.stage].next;
      return `<div class="stage-action-row">
          <span class="stage-action-note">${icon("info", 13)}当前处于「${STAGE_META[o.stage].label}」环节</span>
          <button type="button" class="btn btn-primary btn-sm" data-action="advance-stage" data-id="${o.id}" data-next="${next}">推进至「${STAGE_META[next].label}」 ${icon("arrowRight", 14)}</button>
        </div>`;
    }
    if (canComplete(o)) {
      return `<div class="stage-action-row">
          <span class="stage-action-note complete-ready">${icon("checkCircle", 13)}物流已签收、款项已结清，可以归档完成。</span>
          <button type="button" class="btn btn-primary btn-sm" data-action="complete-order" data-id="${o.id}">${icon("check", 14)}完成订单</button>
        </div>`;
    }
    const missing = [];
    if (o.payment_status !== "paid") missing.push("款项未结清");
    if (o.logistics_status !== "signed") missing.push("物流未签收");
    return `<div class="stage-action-row">
        <span class="stage-action-note">${icon("info", 13)}完成订单需：物流已签收且款项已结清（当前：${missing.join("、") || "处理中"}）</span>
      </div>`;
  }

  function orderDrawerHtml(data) {
    const o = data.order;
    const stageIdx = STAGES.indexOf(o.stage);
    const pay = paymentDisplay(o);
    const rate = Math.max(0, Math.min(100, Number(o.collection_rate || 0)));
    const method = SHIPPING_METHODS[o.shipping_method] || SHIPPING_METHODS.undecided;
    const logi = LOGISTICS_META[o.logistics_status] || LOGISTICS_META.not_shipped;
    const stepsHtml = STAGES.map((stage, i) => {
      const done = i < stageIdx || (o.is_completed && i <= stageIdx);
      const current = i === stageIdx && !o.is_completed;
      return `<div class="step ${done ? "is-done" : ""} ${current ? "is-current" : ""}">
          <span class="step-dot">${done ? icon("check", 12) : i + 1}</span>
          <span class="step-name">${STAGE_META[stage].label}</span>
        </div>`;
    }).join("");

    let balanceNote = `<strong>${fmtMoney(o.balance_amount)} · ${o.balance_paid ? "已到账" : "未到账"}</strong>`;
    if (o.balance_amount <= 0) balanceNote = '<strong class="success">无需支付尾款</strong>';
    else if (o.balance_paid) balanceNote = `<strong class="success">${fmtMoney(o.balance_amount)} · 已到账</strong>`;
    else if (o.payment_status === "overdue") balanceNote = `<strong class="danger">${fmtMoney(o.balance_amount)} · 已逾期</strong>`;
    else balanceNote = `<strong>${fmtMoney(o.balance_amount)} · 未到账</strong>`;

    let dueText = "未设置";
    if (o.payment_due_date) {
      dueText = fmtDate(o.payment_due_date) + (o.payment_status === "overdue" ? "（已逾期）" : "");
    }
    const dueClass = o.payment_status === "overdue" ? "danger" : "";

    const exceptionsHtml = data.exceptions.length
      ? `<div class="order-exception-list">${data.exceptions.map((e) => {
          const resolved = e.status === "resolved";
          const tm = EXCEPTION_TYPE_META[e.type] || EXCEPTION_TYPE_META.other;
          return `<div class="order-exception ${resolved ? "is-resolved" : "is-open"}">
              <div class="order-exception-top">
                <span class="pill ${resolved ? "pill-green" : "pill-coral"}">${resolved ? "已解决" : "处理中"}</span>
                <strong>${tm.label} · ${SEVERITY_META[e.severity]?.label || ""}优先级</strong>
                <span class="ex-date">${fmtDate(e.occurred_at)}</span>
              </div>
              <p>${multiline(e.description)}</p>
              ${resolved ? `<div class="resolution-box">${icon("checkCircle", 14)}<div><strong>处理结果：</strong>${multiline(e.resolution)}</div></div>` : ""}
              <div class="order-exception-actions">
                ${!resolved ? `<button type="button" class="btn btn-primary btn-xs" data-action="resolve-exception" data-id="${e.id}">${icon("check", 12)}标记解决</button>` : ""}
                <button type="button" class="btn btn-ghost btn-xs" data-action="edit-exception" data-id="${e.id}">${icon("edit", 12)}编辑</button>
                <button type="button" class="btn btn-danger-soft btn-xs" data-action="delete-exception" data-id="${e.id}">${icon("trash", 12)}删除</button>
              </div>
            </div>`;
        }).join("")}</div>`
      : `<div class="info-panel"><p class="muted">这笔订单暂无异常记录，交付过程顺利。</p></div>`;

    const followupsHtml = data.followups.length
      ? `<div class="followup-list order-followups">${data.followups.map((f) => followupCardHtml(f, { actions: true, showOrder: false })).join("")}</div>`
      : `<div class="info-panel"><p class="muted">这笔订单还没有跟进记录。记录一次沟通，让每次进展都有据可查。</p></div>`;

    return `
      <aside class="drawer detail-drawer order-drawer" role="dialog" aria-modal="true" aria-labelledby="orderDrawerTitle" tabindex="-1">
        <header class="drawer-head">
          <div class="drawer-head-top">
            <div>
              <div class="order-drawer-kicker">${stagePill(o.stage)}${o.is_completed ? '<span class="pill pill-green">已完成</span>' : ""}<span class="order-no">${esc(o.order_no)}</span></div>
              <h2 id="orderDrawerTitle">${esc(o.product_name)}</h2>
              <button type="button" class="order-customer-link" data-action="open-customer-detail" data-id="${o.customer_id}" data-tab="orders">${icon("users", 14)}${esc(o.customer_name)} · ${esc(o.customer_country)} ${icon("chevronRight", 13)}</button>
            </div>
            <button type="button" class="modal-close" data-action="close-modal" aria-label="关闭订单详情">${icon("x", 18)}</button>
          </div>
        </header>
        <div class="modal-body">
          ${orderBannerHtml(o)}
          <div class="stepper" aria-label="订单进度">${stepsHtml}</div>
          ${stageActionHtml(o)}
          <div class="order-summary-grid">
            <div class="order-summary-item"><span>订单金额</span><strong>${fmtMoney(o.amount)} USD</strong></div>
            <div class="order-summary-item"><span>产品数量</span><strong>${fmtNumber(o.quantity)} 件</strong></div>
            <div class="order-summary-item"><span>预计交货</span><strong>${fmtDate(o.expected_delivery_date)}</strong></div>
            <div class="order-summary-item"><span>尾款到期</span><strong>${o.payment_due_date ? fmtDate(o.payment_due_date) : "未设置"}</strong></div>
          </div>
          <div class="order-detail-grid">
            <section class="detail-panel">
              <div class="detail-panel-head">
                <span class="detail-panel-title">${icon("wallet", 15)}付款情况</span>
                <button type="button" class="detail-panel-edit" data-action="edit-payment" data-order-id="${o.id}">${icon("edit", 12)}更新</button>
              </div>
              <div class="detail-amount"><strong>${fmtMoney(o.received_amount)}</strong><span>已收 / 合同 ${fmtMoney(o.amount)}</span></div>
              <div class="pill-row"><span class="pill ${pay.cls}">${pay.label}</span></div>
              <div class="detail-progress">
                <div class="progress-track ${progressClass(o)}"><span style="width:${rate}%"></span></div>
                <span>${rate}%</span>
              </div>
              <div class="detail-kv">
                <div class="detail-kv-row"><span>预付款</span><strong class="${o.deposit_paid ? "success" : ""}">${o.deposit_amount > 0 ? fmtMoney(o.deposit_amount) : fmtMoney(0)} · ${o.deposit_amount <= 0 ? "未约定" : o.deposit_paid ? "已到账" : "未到账"}</strong></div>
                <div class="detail-kv-row"><span>尾款</span>${balanceNote}</div>
                <div class="detail-kv-row"><span>尾款到期日</span><strong class="${dueClass}">${dueText}</strong></div>
                <div class="detail-kv-row"><span>待收余额</span><strong class="${o.outstanding_amount <= 0 ? "success" : o.payment_status === "overdue" ? "danger" : ""}">${fmtMoney(o.outstanding_amount)}</strong></div>
              </div>
            </section>
            <section class="detail-panel">
              <div class="detail-panel-head">
                <span class="detail-panel-title">${icon("truck", 15)}物流信息</span>
                <button type="button" class="detail-panel-edit" data-action="edit-logistics" data-order-id="${o.id}">${icon("edit", 12)}更新</button>
              </div>
              <div class="pill-row"><span class="pill ${logi.cls}">${logi.label}</span><span class="logistics-method">${icon(method.icon, 15)}${method.label}</span></div>
              <div class="detail-kv" style="margin-top:12px">
                <div class="detail-kv-row"><span>运输方式</span><strong>${method.label}</strong></div>
                <div class="detail-kv-row"><span>发货日期</span><strong>${o.ship_date ? fmtDate(o.ship_date) : "尚未发货"}</strong></div>
                <div class="detail-kv-row"><span>预计到货</span><strong>${fmtDate(o.expected_delivery_date)}</strong></div>
                <div class="detail-kv-row"><span>物流状态</span><strong>${logi.label}</strong></div>
              </div>
              <div class="detail-tracking">运单号${o.tracking_no ? `<strong>${esc(o.tracking_no)}</strong>` : '<span class="muted"> 暂未填写</span>'}</div>
            </section>
          </div>
          <section class="order-section">
            <div class="order-section-head">
              <h3>${icon("alertTriangle", 16)}异常记录 <span>${data.exceptions.length}</span></h3>
              <button type="button" class="btn btn-secondary btn-xs" data-action="new-exception" data-order-id="${o.id}">${icon("plus", 13)}记录异常</button>
            </div>
            ${exceptionsHtml}
          </section>
          <section class="order-section">
            <div class="order-section-head">
              <h3>${icon("messageCircle", 16)}跟进记录 <span>${data.followups.length}</span></h3>
              <button type="button" class="btn btn-secondary btn-xs" data-action="new-followup" data-customer-id="${o.customer_id}" data-order-id="${o.id}">${icon("plus", 13)}添加跟进</button>
            </div>
            ${followupsHtml}
          </section>
        </div>
        <footer class="drawer-footer">
          <button type="button" class="btn btn-ghost btn-sm" data-action="open-customer-detail" data-id="${o.customer_id}" data-tab="orders">${icon("users", 15)}客户档案</button>
          <div class="drawer-footer-right">
            <button type="button" class="btn btn-secondary btn-sm" data-action="edit-order" data-id="${o.id}">${icon("edit", 14)}编辑订单</button>
            <button type="button" class="btn btn-danger-soft btn-sm" data-action="delete-order" data-id="${o.id}">${icon("trash", 14)}删除</button>
          </div>
        </footer>
      </aside>`;
  }

  // ---------------------------------------------------------------------
  // Form modals
  // ---------------------------------------------------------------------
  function sortedCustomers() {
    return [...state.customers].sort((a, b) => a.name.localeCompare(b.name, "zh-Hans-CN"));
  }

  function customerOptions(selectedId) {
    return sortedCustomers().map((c) => `<option value="${c.id}" ${Number(selectedId) === c.id ? "selected" : ""}>${esc(c.name)} · ${esc(c.country)}</option>`).join("");
  }

  function customerFormHtml(modal) {
    const existing = modal.id ? state.customers.find((c) => c.id === modal.id) : null;
    if (modal.id && !existing) throw new ApiError("客户不存在或已被删除。", 404);
    const c = existing || {};
    const body = `
      <div class="form-grid">
        <div class="form-field full">
          <label for="custName">客户名称<span class="required-mark">*</span></label>
          <input id="custName" name="name" type="text" maxlength="100" value="${esc(c.name || "")}" placeholder="例如：Nordlicht Home GmbH" autocomplete="off" autofocus required>
        </div>
        <div class="form-field">
          <label for="custCountry">国家 / 地区<span class="required-mark">*</span></label>
          <input id="custCountry" name="country" type="text" maxlength="60" value="${esc(c.country || "")}" list="countryOptions" placeholder="例如：德国" autocomplete="off" required>
        </div>
        <div class="form-field">
          <label for="custContact">联系人</label>
          <input id="custContact" name="contact_name" type="text" maxlength="80" value="${esc(c.contact_name || "")}" placeholder="例如：Anna Weber" autocomplete="off">
        </div>
        <div class="form-field">
          <label for="custEmail">邮箱 <span class="field-hint">与电话至少填一项</span></label>
          <input id="custEmail" name="email" type="email" maxlength="160" value="${esc(c.email || "")}" placeholder="name@company.com" autocomplete="off">
        </div>
        <div class="form-field">
          <label for="custPhone">联系电话</label>
          <input id="custPhone" name="phone" type="tel" maxlength="60" value="${esc(c.phone || "")}" placeholder="含国家区号，例如 +49…" autocomplete="off">
        </div>
        <div class="form-field full">
          <label for="custNeeds">客户需求</label>
          <textarea id="custNeeds" name="needs" rows="4" maxlength="2000" placeholder="产品偏好、认证要求、包装与交期关注点…">${esc(c.needs || "")}</textarea>
        </div>
      </div>
      <datalist id="countryOptions">${COMMON_COUNTRIES.map((country) => `<option value="${esc(country)}"></option>`).join("")}</datalist>
      <div class="form-hint-box">${icon("info", 14)}<span>客户名称、国家/地区与至少一项联系方式为必填。保存后可继续为客户建档跟进、创建订单。</span></div>`;
    return dialogFormShell({
      title: existing ? "编辑客户档案" : "新增客户",
      kicker: "客户档案",
      subtitle: existing ? "更新客户的基础信息、联系方式与需求，让团队信息保持准确。" : "建立客户档案，后续订单与跟进记录都会关联到这里。",
      formType: "customer",
      id: existing ? c.id : null,
      body,
      submitLabel: existing ? "保存修改" : "创建客户",
      size: "dialog-lg",
    });
  }

  function followupOrderOptions(customerId, selectedOrderId) {
    const orders = state.orders.filter((o) => o.customer_id === Number(customerId));
    orders.sort((a, b) => (a.is_completed === b.is_completed ? b.id - a.id : a.is_completed ? 1 : -1));
    return `<option value="">不关联具体订单</option>` + orders.map((o) => `<option value="${o.id}" ${Number(selectedOrderId) === o.id ? "selected" : ""}>${esc(o.order_no)} · ${esc(o.product_name)}${o.is_completed ? "（已完成）" : ""}</option>`).join("");
  }

  function followupFormHtml(modal) {
    const rec = modal.record || null;
    const customers = sortedCustomers();
    if (!customers.length) throw new ApiError("请先创建客户，再记录跟进。", 404);
    let selectedCustomer = Number(modal.customerId || rec?.customer_id);
    if (!customers.some((c) => c.id === selectedCustomer)) selectedCustomer = customers[0].id;
    let selectedOrder = modal.orderId !== undefined && modal.orderId !== null ? Number(modal.orderId) : rec?.order_id ? Number(rec.order_id) : "";
    const validOrder = state.orders.some((o) => o.id === Number(selectedOrder) && o.customer_id === selectedCustomer);
    if (!validOrder) selectedOrder = "";
    const methods = Object.entries(FOLLOWUP_METHOD_META).map(([key, meta]) => `<option value="${key}" ${key === (rec?.method || "email") ? "selected" : ""}>${meta.label}</option>`).join("");
    const contactTime = rec?.contact_time || nowLocalInput();
    const todoDone = Boolean(rec?.todo_done);
    const body = `
      <div class="form-grid">
        <div class="form-field full">
          <label for="followupCustomer">关联客户<span class="required-mark">*</span></label>
          <select id="followupCustomer" name="customer_id" data-change="followup-customer" required>${customerOptions(selectedCustomer)}</select>
        </div>
        <div class="form-field">
          <label for="followupTime">沟通时间<span class="required-mark">*</span></label>
          <input id="followupTime" name="contact_time" type="datetime-local" value="${esc(contactTime)}" required autofocus>
        </div>
        <div class="form-field">
          <label for="followupMethod">沟通方式<span class="required-mark">*</span></label>
          <select id="followupMethod" name="method" required>${methods}</select>
        </div>
        <div class="form-field full">
          <label for="followupOrder">关联订单 <span class="field-hint">可选，仅显示所选客户的订单</span></label>
          <select id="followupOrder" name="order_id">${followupOrderOptions(selectedCustomer, selectedOrder)}</select>
        </div>
        <div class="form-field full">
          <label for="followupContent">沟通内容<span class="required-mark">*</span></label>
          <textarea id="followupContent" name="content" rows="4" maxlength="3000" placeholder="客户反馈了什么？确认了哪些需求、价格、交期或文件？" required>${esc(rec?.content || "")}</textarea>
        </div>
        <div class="form-field full">
          <label for="followupTodo">后续待办 <span class="field-hint">可选，将同步到工作台待办清单</span></label>
          <textarea id="followupTodo" name="next_todo" rows="2" maxlength="1000" placeholder="下一步需要完成什么？例如：周五前寄出产前样">${esc(rec?.next_todo || "")}</textarea>
        </div>
        <div class="form-field">
          <label for="followupDate">下次跟进日期 <span class="field-hint">可选</span></label>
          <input id="followupDate" name="next_follow_date" type="date" value="${esc(rec?.next_follow_date || "")}">
        </div>
        <div class="form-field">
          <span class="field-label">待办状态</span>
          <label class="check-card">
            <input type="checkbox" name="todo_done" ${todoDone ? "checked" : ""}>
            <span class="check-card-copy"><strong>待办已完成</strong><small>完成后不再出现在工作台待办中</small></span>
          </label>
        </div>
      </div>
      <div class="form-hint-box">${icon("info", 14)}<span>填写后续待办后，它会出现在工作台的「跟进待办」中；如设置了跟进日期，系统会提示到期或超期。</span></div>`;
    return dialogFormShell({
      title: rec ? "编辑跟进记录" : "记录客户跟进",
      kicker: "客户跟进",
      subtitle: "记录本次沟通的时间、内容和后续待办，让下一次联系有准备、不遗漏。",
      formType: "followup",
      id: rec?.id || null,
      body,
      submitLabel: rec ? "保存修改" : "保存跟进",
      size: "dialog-lg",
    });
  }

  function orderFormHtml(modal) {
    if (!state.customers.length) throw new ApiError("请先创建客户，再新建订单。", 404);
    const existing = modal.id ? state.orders.find((o) => o.id === modal.id) : null;
    if (modal.id && !existing) throw new ApiError("订单不存在或已被删除。", 404);
    let selectedCustomer = Number(existing?.customer_id || modal.customerId || sortedCustomers()[0]?.id);
    if (!state.customers.some((c) => c.id === selectedCustomer)) selectedCustomer = sortedCustomers()[0].id;
    const orderNo = existing?.order_no || state.meta.next_order_no;
    const stages = STAGES.map((s) => `<option value="${s}" ${s === (existing?.stage || "inquiry") ? "selected" : ""}>${STAGE_META[s].label}</option>`).join("");
    const body = `
      <div class="form-grid">
        <div class="form-field">
          <label for="orderNo">订单编号<span class="required-mark">*</span></label>
          <input id="orderNo" name="order_no" type="text" maxlength="32" value="${esc(orderNo)}" placeholder="例如：TD-2026-045" autocomplete="off" autofocus required>
          <span class="field-hint">支持字母、数字与 . _ / -，保存后自动转为大写。</span>
        </div>
        <div class="form-field">
          <label for="orderCustomer">客户<span class="required-mark">*</span></label>
          <select id="orderCustomer" name="customer_id" required>${customerOptions(selectedCustomer)}</select>
        </div>
        <div class="form-field full">
          <label for="orderProduct">产品名称<span class="required-mark">*</span></label>
          <input id="orderProduct" name="product_name" type="text" maxlength="160" value="${esc(existing?.product_name || "")}" placeholder="例如：竹纤维收纳盒 6 件套" autocomplete="off" required>
        </div>
        <div class="form-field">
          <label for="orderQuantity">数量<span class="required-mark">*</span></label>
          <input id="orderQuantity" name="quantity" type="number" min="1" step="1" inputmode="numeric" value="${existing ? existing.quantity : ""}" placeholder="例如：3000" required>
        </div>
        <div class="form-field">
          <label for="orderAmount">订单金额（USD）<span class="required-mark">*</span></label>
          <div class="input-affix"><span class="affix">USD</span><input id="orderAmount" name="amount" type="number" min="0.01" step="0.01" inputmode="decimal" value="${existing ? existing.amount : ""}" placeholder="例如：28500" required></div>
        </div>
        <div class="form-field">
          <label for="orderStage">当前阶段<span class="required-mark">*</span></label>
          <select id="orderStage" name="stage" required>${stages}</select>
        </div>
        <div class="form-field">
          <label for="orderDueDate">预计交货日期<span class="required-mark">*</span></label>
          <input id="orderDueDate" name="expected_delivery_date" type="date" value="${existing ? existing.expected_delivery_date : ""}" required>
        </div>
        ${existing ? "" : `
        <div class="form-field full">
          <label for="orderDeposit">预付款金额（USD） <span class="field-hint">可选，可稍后在付款管理中调整</span></label>
          <div class="input-affix"><span class="affix">USD</span><input id="orderDeposit" name="deposit_amount" type="number" min="0" step="0.01" inputmode="decimal" value="" placeholder="例如：订单金额的 30%"></div>
        </div>`}
      </div>
      <div class="form-hint-box">${icon(existing ? "info" : "sparkles", 14)}<span>${existing
        ? "此处调整订单基础信息与当前阶段；预付款、到账状态与物流信息请在订单详情的对应模块中更新。"
        : "订单编号需保持唯一。创建后可进入订单详情，继续维护付款、物流、异常与跟进记录。"}</span></div>`;
    return dialogFormShell({
      title: existing ? "编辑订单" : "新建订单",
      kicker: "订单管理",
      subtitle: existing ? "更新订单编号、客户、产品、金额、阶段或预计交货日期。" : "录入一笔新订单，从询盘到出货全程跟踪。",
      formType: "order",
      id: existing?.id || null,
      body,
      submitLabel: existing ? "保存修改" : "创建订单",
      size: "dialog-lg",
    });
  }

  function paymentFormHtml(modal) {
    const o = state.orders.find((item) => item.id === modal.orderId);
    if (!o) throw new ApiError("订单不存在或已被删除。", 404);
    const body = `
      <div class="context-banner">
        <span class="context-banner-icon">${icon("receipt", 17)}</span>
        <div class="context-banner-copy"><strong>${esc(o.order_no)} · ${esc(o.customer_name)}</strong><span>${esc(o.product_name)}</span></div>
      </div>
      <div class="payment-preview" id="paymentPreview" aria-live="polite">
        <div class="payment-preview-item"><span>尾款金额</span><strong id="pvBalance">—</strong></div>
        <div class="payment-preview-item"><span>已到账合计</span><strong class="accent" id="pvReceived">—</strong></div>
        <div class="payment-preview-item"><span>待收余额</span><strong class="accent" id="pvOutstanding">—</strong></div>
      </div>
      <div class="form-grid">
        <div class="form-field">
          <label for="depositAmount">预付款金额（USD）<span class="required-mark">*</span></label>
          <div class="input-affix"><span class="affix">USD</span><input id="depositAmount" name="deposit_amount" type="number" min="0" max="${o.amount}" step="0.01" inputmode="decimal" value="${o.deposit_amount}" autofocus required></div>
          <span class="field-hint">订单总额 ${fmtMoney(o.amount, true)}，尾款 = 订单金额 − 预付款金额。</span>
        </div>
        <div class="form-field">
          <label for="paymentDueDate">尾款到期日 <span class="field-hint">可选</span></label>
          <input id="paymentDueDate" name="payment_due_date" type="date" value="${esc(o.payment_due_date || "")}">
          <span class="field-hint">超过约定日期仍未收齐尾款时，会自动标记为逾期。</span>
        </div>
        <div class="form-field">
          <span class="field-label">预付款到账</span>
          <label class="check-card">
            <input type="checkbox" name="deposit_paid" ${o.deposit_paid ? "checked" : ""}>
            <span class="check-card-copy"><strong>预付款已到账</strong><small>已确认收到客户支付的预付款</small></span>
          </label>
        </div>
        <div class="form-field">
          <span class="field-label">尾款到账</span>
          <label class="check-card">
            <input type="checkbox" name="balance_paid" ${o.balance_paid ? "checked" : ""}>
            <span class="check-card-copy"><strong>尾款已到账</strong><small>已确认收到客户支付的尾款</small></span>
          </label>
        </div>
      </div>
      <div class="form-hint-box">${icon("info", 14)}<span>到账状态由你手动确认；系统会结合预付款、尾款到账情况与尾款到期日，自动判断「未付款 / 部分到账 / 尾款逾期 / 已付清」。${o.is_completed ? "已完成订单如需修改收款，请先在订单详情恢复为进行中。" : ""}</span></div>`;
    return dialogFormShell({
      title: "更新收款信息",
      kicker: "收款管理",
      subtitle: `${o.order_no} · 登记预付款与尾款到账情况，系统会自动更新回款状态。`,
      formType: "payment",
      id: o.id,
      extraAttrs: `data-order-id="${o.id}"`,
      body,
      submitLabel: "保存收款信息",
      size: "dialog-lg",
    });
  }

  function logisticsFormHtml(modal) {
    const o = state.orders.find((item) => item.id === modal.orderId);
    if (!o) throw new ApiError("订单不存在或已被删除。", 404);
    const methods = Object.entries(SHIPPING_METHODS).map(([key, meta]) => `<option value="${key}" ${key === o.shipping_method ? "selected" : ""}>${meta.label}</option>`).join("");
    const statuses = Object.entries(LOGISTICS_META).map(([key, meta]) => `<option value="${key}" ${key === o.logistics_status ? "selected" : ""}>${meta.label}</option>`).join("");
    const body = `
      <div class="context-banner">
        <span class="context-banner-icon">${icon("truck", 17)}</span>
        <div class="context-banner-copy"><strong>${esc(o.order_no)} · ${esc(o.customer_name)}</strong><span>${esc(o.product_name)}</span></div>
      </div>
      <div class="form-grid">
        <div class="form-field">
          <label for="shippingMethod">运输方式<span class="required-mark">*</span></label>
          <select id="shippingMethod" name="shipping_method" required autofocus>${methods}</select>
        </div>
        <div class="form-field">
          <label for="logisticsFormStatus">物流状态<span class="required-mark">*</span></label>
          <select id="logisticsFormStatus" name="logistics_status" required>${statuses}</select>
        </div>
        <div class="form-field">
          <label for="shipDate">发货日期 <span class="field-hint">尚未发货可留空</span></label>
          <input id="shipDate" name="ship_date" type="date" value="${esc(o.ship_date || "")}">
        </div>
        <div class="form-field">
          <label for="trackingNo">运单号 / 提单号 <span class="field-hint">可选</span></label>
          <input id="trackingNo" name="tracking_no" type="text" maxlength="100" value="${esc(o.tracking_no || "")}" placeholder="例如：COSU6392841050" autocomplete="off">
        </div>
      </div>
      <div class="form-hint-box">${icon("info", 14)}<span>物流状态更新为「已签收」，且订单已进入出货环节、款项全部结清后，可在订单详情中点击「完成订单」。${o.is_completed ? "当前为已完成订单，需保持「已签收」状态。" : ""}</span></div>`;
    return dialogFormShell({
      title: "更新物流信息",
      kicker: "物流跟踪",
      subtitle: `${o.order_no} · 更新运输方式、发货日期、运单号与最新物流状态。`,
      formType: "logistics",
      id: o.id,
      extraAttrs: `data-order-id="${o.id}"`,
      body,
      submitLabel: "保存物流信息",
      size: "dialog-lg",
    });
  }

  function exceptionFormHtml(modal) {
    if (!state.orders.length) throw new ApiError("请先创建订单，再记录异常。", 404);
    const rec = modal.record || null;
    let orderId = Number(modal.orderId || rec?.order_id || 0);
    if (!state.orders.some((o) => o.id === orderId)) orderId = sortOrders(state.orders)[0].id;
    const status = modal.resolve ? "resolved" : (rec?.status || "open");
    const orderOpts = sortOrders(state.orders).map((o) => `<option value="${o.id}" ${o.id === orderId ? "selected" : ""}>${esc(o.order_no)} · ${esc(o.customer_name)} · ${esc(o.product_name)}</option>`).join("");
    const typeOpts = Object.entries(EXCEPTION_TYPE_META).map(([key, meta]) => `<option value="${key}" ${key === (rec?.type || "delay") ? "selected" : ""}>${meta.label}</option>`).join("");
    const severityOpts = [["high", "高 · 需优先处理"], ["medium", "中 · 需要持续关注"], ["low", "低 · 一般记录"]].map(([key, label]) => `<option value="${key}" ${key === (rec?.severity || "medium") ? "selected" : ""}>${label}</option>`).join("");
    const statusOpts = `<option value="open" ${status === "open" ? "selected" : ""}>处理中</option><option value="resolved" ${status === "resolved" ? "selected" : ""}>已解决</option>`;
    const body = `
      <div class="form-grid">
        <div class="form-field full">
          <label for="exceptionOrder">关联订单<span class="required-mark">*</span></label>
          <select id="exceptionOrder" name="order_id" required autofocus>${orderOpts}</select>
        </div>
        <div class="form-field">
          <label for="exceptionType">异常类型<span class="required-mark">*</span></label>
          <select id="exceptionType" name="type" required>${typeOpts}</select>
        </div>
        <div class="form-field">
          <label for="exceptionSeverity">严重程度<span class="required-mark">*</span></label>
          <select id="exceptionSeverity" name="severity" required>${severityOpts}</select>
        </div>
        <div class="form-field">
          <label for="exceptionDate">发生日期<span class="required-mark">*</span></label>
          <input id="exceptionDate" name="occurred_at" type="date" value="${esc(rec?.occurred_at || state.today)}" required>
        </div>
        <div class="form-field">
          <label for="exceptionStatus">处理状态<span class="required-mark">*</span></label>
          <select id="exceptionStatus" name="status" data-change="exception-status" required>${statusOpts}</select>
        </div>
        <div class="form-field full">
          <label for="exceptionDescription">异常描述<span class="required-mark">*</span></label>
          <textarea id="exceptionDescription" name="description" rows="4" maxlength="3000" placeholder="描述异常的具体情况、影响范围与当前已采取的措施…" required>${esc(rec?.description || "")}</textarea>
        </div>
        <div class="form-field full" id="resolutionField" ${status === "resolved" ? "" : "hidden"}>
          <label for="exceptionResolution">处理结果<span class="required-mark">*</span></label>
          <textarea id="exceptionResolution" name="resolution" rows="3" maxlength="3000" placeholder="说明问题如何解决、客户是否确认，以及后续预防措施…">${esc(rec?.resolution || "")}</textarea>
        </div>
      </div>
      <div class="form-hint-box">${icon("info", 14)}<span>将状态切换为「已解决」时需填写处理结果；解决后的异常会保留在台账中，可随时回溯处理过程。</span></div>`;
    return dialogFormShell({
      title: modal.resolve ? "标记异常已解决" : rec ? "编辑异常记录" : "记录订单异常",
      kicker: "异常记录",
      subtitle: modal.resolve ? "填写处理结果，将本次异常正式关闭。" : "记录交期、质量、付款或物流问题，持续跟踪直到解决。",
      formType: "exception",
      id: rec?.id || null,
      body,
      submitLabel: modal.resolve ? "确认已解决" : rec ? "保存修改" : "保存异常记录",
      size: "dialog-lg",
    });
  }

  // ---------------------------------------------------------------------
  // Modal mutations
  // ---------------------------------------------------------------------
  function showFormError(form, message) {
    const box = form.querySelector("#formError");
    if (!box) return;
    box.hidden = false;
    box.innerHTML = `${icon("alertCircle", 15)}<span>${esc(message)}</span>`;
    try { box.scrollIntoView({ block: "nearest", behavior: "smooth" }); } catch (_err) { /* ignore */ }
  }

  function clearFormError(form) {
    const box = form.querySelector("#formError");
    if (!box) return;
    box.hidden = true;
    box.innerHTML = "";
  }

  async function afterModalSave(message) {
    const top = state.modalStack[state.modalStack.length - 1];
    const savedType = top && String(top.type).endsWith("Form") ? top.type : null;
    if (savedType) state.modalStack.pop();
    const previous = state.modalStack[state.modalStack.length - 1];
    if (savedType === "followupForm" && previous?.type === "customerDetail") previous.tab = "followups";
    if (savedType === "orderForm" && previous?.type === "customerDetail") previous.tab = "orders";
    await refreshData();
    renderApp();
    await paintModal();
    toast(message, "success");
  }

  function updatePaymentPreview(form) {
    if (!form) return;
    const order = state.orders.find((o) => o.id === Number(form.dataset.orderId));
    if (!order) return;
    const depEl = form.elements.deposit_amount;
    const depPaidEl = form.elements.deposit_paid;
    const balPaidEl = form.elements.balance_paid;
    let raw = Number(depEl ? depEl.value : 0);
    if (!Number.isFinite(raw) || raw < 0) raw = 0;
    const deposit = Math.min(raw, order.amount);
    const balance = Math.max(0, order.amount - deposit);
    const received = Math.min(
      order.amount,
      (depPaidEl && depPaidEl.checked ? deposit : 0) + (balPaidEl && balPaidEl.checked ? balance : 0),
    );
    const outstanding = Math.max(0, order.amount - received);
    const pvBalance = form.querySelector("#pvBalance");
    const pvReceived = form.querySelector("#pvReceived");
    const pvOutstanding = form.querySelector("#pvOutstanding");
    if (pvBalance) pvBalance.textContent = fmtMoney(balance, true);
    if (pvReceived) pvReceived.textContent = fmtMoney(received, true);
    if (pvOutstanding) {
      pvOutstanding.textContent = fmtMoney(outstanding, true);
      pvOutstanding.classList.toggle("danger", outstanding > 0.004);
    }
  }

  async function handleFormSubmit(form) {
    if (form.dataset.submitting === "1") return;
    const type = form.dataset.form;
    const id = Number(form.dataset.id) || null;
    const top = state.modalStack[state.modalStack.length - 1];
    if (!top || !String(top.type).endsWith("Form")) return;
    const submitBtn = form.querySelector('button[type="submit"]');
    form.dataset.submitting = "1";
    clearFormError(form);
    if (submitBtn) submitBtn.disabled = true;
    try {
      const fd = new FormData(form);
      let message = "已保存。";
      if (type === "customer") {
        await api(id ? `/api/customers/${id}` : "/api/customers", {
          method: id ? "PUT" : "POST",
          body: {
            name: fd.get("name") ?? "",
            country: fd.get("country") ?? "",
            contact_name: fd.get("contact_name") ?? "",
            email: fd.get("email") ?? "",
            phone: fd.get("phone") ?? "",
            needs: fd.get("needs") ?? "",
          },
        });
        message = id ? "客户档案已更新。" : "客户已创建，可以开始记录跟进了。";
      } else if (type === "followup") {
        const body = {
          customer_id: Number(fd.get("customer_id")),
          order_id: fd.get("order_id") ? Number(fd.get("order_id")) : null,
          contact_time: fd.get("contact_time") ?? "",
          method: fd.get("method") ?? "",
          content: fd.get("content") ?? "",
          next_todo: fd.get("next_todo") ?? "",
          next_follow_date: fd.get("next_follow_date") || null,
          todo_done: Boolean(form.elements.todo_done && form.elements.todo_done.checked),
        };
        await api(id ? `/api/followups/${id}` : "/api/followups", {
          method: id ? "PUT" : "POST",
          body,
        });
        message = id ? "跟进记录已更新。" : body.next_todo.trim() ? "跟进已记录，后续待办已同步到工作台。" : "跟进记录已保存。";
      } else if (type === "order") {
        const body = {
          order_no: fd.get("order_no") ?? "",
          customer_id: Number(fd.get("customer_id")),
          product_name: fd.get("product_name") ?? "",
          quantity: Number(fd.get("quantity")),
          amount: Number(fd.get("amount")),
          stage: fd.get("stage") ?? "",
          expected_delivery_date: fd.get("expected_delivery_date") ?? "",
        };
        if (!id) body.deposit_amount = fd.get("deposit_amount") ? Number(fd.get("deposit_amount")) : 0;
        await api(id ? `/api/orders/${id}` : "/api/orders", {
          method: id ? "PUT" : "POST",
          body,
        });
        message = id ? "订单信息已更新。" : "订单已创建，可进入详情继续跟进付款与物流。";
      } else if (type === "payment") {
        await api(`/api/orders/${id}/payment`, {
          method: "PATCH",
          body: {
            deposit_amount: Number(fd.get("deposit_amount") ?? 0),
            deposit_paid: Boolean(form.elements.deposit_paid && form.elements.deposit_paid.checked),
            balance_paid: Boolean(form.elements.balance_paid && form.elements.balance_paid.checked),
            payment_due_date: fd.get("payment_due_date") || null,
          },
        });
        message = "收款信息已更新，回款状态已重新计算。";
      } else if (type === "logistics") {
        await api(`/api/orders/${id}/logistics`, {
          method: "PATCH",
          body: {
            shipping_method: fd.get("shipping_method") ?? "",
            logistics_status: fd.get("logistics_status") ?? "",
            ship_date: fd.get("ship_date") || null,
            tracking_no: fd.get("tracking_no") ?? "",
          },
        });
        message = "物流信息已更新。";
      } else if (type === "exception") {
        const body = {
          order_id: Number(fd.get("order_id")),
          type: fd.get("type") ?? "",
          severity: fd.get("severity") ?? "",
          occurred_at: fd.get("occurred_at") ?? "",
          status: fd.get("status") ?? "open",
          description: fd.get("description") ?? "",
          resolution: fd.get("resolution") ?? "",
        };
        await api(id ? `/api/exceptions/${id}` : "/api/exceptions", {
          method: id ? "PUT" : "POST",
          body,
        });
        message = top.resolve && body.status === "resolved"
          ? "异常已标记为已解决，处理结果已归档。"
          : id ? "异常记录已更新。" : "异常已记录，请持续跟进处理进展。";
      } else {
        throw new Error("Unknown form type");
      }
      await afterModalSave(message);
    } catch (err) {
      if (err instanceof ApiError) {
        showFormError(form, err.message);
      } else {
        console.error(err);
        showFormError(form, "操作未能完成，请稍后重试。");
      }
    } finally {
      if (form.isConnected) {
        delete form.dataset.submitting;
        if (submitBtn) submitBtn.disabled = false;
      }
    }
  }

  // ---------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------
  const ACTIONS = {
    "close-modal": async () => { await closeModal(); },

    "new-customer": async () => {
      await pushModal({ type: "customerForm", id: null });
    },

    "edit-customer": async (el) => {
      const id = Number(el.dataset.id);
      if (!state.customers.some((c) => c.id === id)) {
        toast("该客户已不存在，请刷新页面。", "error");
        return;
      }
      await pushModal({ type: "customerForm", id });
    },

    "delete-customer": async (el) => {
      const id = Number(el.dataset.id);
      const c = state.customers.find((item) => item.id === id);
      if (!c) return;
      await openConfirm({
        title: "删除客户档案？",
        message: `将永久删除「${c.name}」的客户档案与全部跟进记录。若该客户仍有关联订单，系统会阻止删除。`,
        confirmLabel: "删除客户",
        icon: "trash",
        onConfirm: async () => {
          await api(`/api/customers/${id}`, { method: "DELETE" });
          state.modalStack = state.modalStack.filter((m) => !(
            m.type === "confirm"
            || (m.type === "customerDetail" && m.id === id)
            || (m.type === "customerForm" && m.id === id)
            || (m.type === "followupForm" && m.record?.customer_id === id)
          ));
          await refreshData();
          renderApp();
          await paintModal();
          toast(`已删除客户「${c.name}」。`, "success");
        },
      });
    },

    "open-customer-detail": async (el) => {
      const id = Number(el.dataset.id);
      const tab = el.dataset.tab === "followups" ? "followups" : "orders";
      const top = state.modalStack[state.modalStack.length - 1];
      if (top?.type === "customerDetail" && top.id === id) {
        top.tab = tab;
        await paintModal();
        return;
      }
      await pushModal({ type: "customerDetail", id, tab });
    },

    "set-customer-tab": async (el) => {
      const top = state.modalStack[state.modalStack.length - 1];
      if (top?.type !== "customerDetail") return;
      top.tab = el.dataset.tab === "followups" ? "followups" : "orders";
      await paintModal();
      const active = document.querySelector(".drawer-tab.active");
      if (active) active.focus({ preventScroll: true });
    },

    "new-followup": async (el) => {
      if (!state.customers.length) {
        toast("请先新增客户，再记录跟进。", "error");
        return;
      }
      await pushModal({
        type: "followupForm",
        id: null,
        customerId: el.dataset.customerId ? Number(el.dataset.customerId) : null,
        orderId: el.dataset.orderId ? Number(el.dataset.orderId) : null,
      });
    },

    "edit-followup": async (el) => {
      const id = Number(el.dataset.id);
      const record = await api(`/api/followups/${id}`);
      await pushModal({
        type: "followupForm",
        id: record.id,
        record,
        customerId: record.customer_id,
        orderId: record.order_id ?? null,
      });
    },

    "delete-followup": async (el) => {
      const id = Number(el.dataset.id);
      await openConfirm({
        title: "删除这条跟进记录？",
        message: "删除后，该次沟通内容与关联的后续待办将无法恢复。",
        confirmLabel: "删除记录",
        icon: "trash",
        onConfirm: async () => {
          await api(`/api/followups/${id}`, { method: "DELETE" });
          if (state.modalStack[state.modalStack.length - 1]?.type === "confirm") state.modalStack.pop();
          await refreshData();
          renderApp();
          await paintModal();
          toast("跟进记录已删除。", "success");
        },
      });
    },

    "toggle-todo": async (el) => {
      const id = Number(el.dataset.id);
      const done = el.dataset.done === "true";
      await api(`/api/followups/${id}/todo`, { method: "PATCH", body: { todo_done: done } });
      await refreshData();
      renderApp();
      if (state.modalStack.length) await paintModal();
      toast(done ? "待办已完成，继续保持跟进节奏。" : "待办已恢复为未完成。", "success");
    },

    "new-order": async (el) => {
      if (!state.customers.length) {
        toast("请先新增客户，再创建订单。", "error");
        return;
      }
      await pushModal({
        type: "orderForm",
        id: null,
        customerId: el.dataset.customerId ? Number(el.dataset.customerId) : null,
      });
    },

    "edit-order": async (el) => {
      const id = Number(el.dataset.id);
      if (!state.orders.some((o) => o.id === id)) {
        toast("该订单已不存在，请刷新页面。", "error");
        return;
      }
      await pushModal({ type: "orderForm", id });
    },

    "open-order-detail": async (el) => {
      const id = Number(el.dataset.id);
      const top = state.modalStack[state.modalStack.length - 1];
      if (top?.type === "orderDetail" && top.id === id) return;
      await pushModal({ type: "orderDetail", id });
    },

    "delete-order": async (el) => {
      const id = Number(el.dataset.id);
      const o = state.orders.find((item) => item.id === id);
      if (!o) return;
      const relatedExceptions = state.exceptions.items.filter((e) => e.order_id === id).length;
      const extra = relatedExceptions > 0 ? `及其 ${relatedExceptions} 条异常记录` : "";
      await openConfirm({
        title: "删除这笔订单？",
        message: `将永久删除订单 ${o.order_no}（${o.product_name}）${extra}。关联的跟进记录会保留，但不再关联该订单。删除后无法恢复。`,
        confirmLabel: "删除订单",
        icon: "trash",
        onConfirm: async () => {
          await api(`/api/orders/${id}`, { method: "DELETE" });
          state.modalStack = state.modalStack.filter((m) => !(
            m.type === "confirm"
            || (m.type === "orderDetail" && m.id === id)
            || (m.type === "orderForm" && m.id === id)
            || (m.type === "paymentForm" && m.orderId === id)
            || (m.type === "logisticsForm" && m.orderId === id)
          ));
          await refreshData();
          renderApp();
          await paintModal();
          toast(`订单 ${o.order_no} 已删除。`, "success");
        },
      });
    },

    "advance-stage": async (el) => {
      const id = Number(el.dataset.id);
      const next = el.dataset.next;
      if (!STAGES.includes(next)) return;
      const order = state.orders.find((o) => o.id === id);
      if (!order) return;
      await api(`/api/orders/${id}/stage`, { method: "PATCH", body: { stage: next } });
      await refreshData();
      renderApp();
      await paintModal();
      toast(`订单 ${order.order_no} 已推进至「${STAGE_META[next].label}」环节。`, "success");
    },

    "complete-order": async (el) => {
      const id = Number(el.dataset.id);
      const order = state.orders.find((o) => o.id === id);
      if (!order) return;
      await api(`/api/orders/${id}/completion`, { method: "PATCH", body: { is_completed: true } });
      await refreshData();
      renderApp();
      await paintModal();
      toast(`订单 ${order.order_no} 已签收并结清，归档完成。`, "success");
    },

    "reopen-order": async (el) => {
      const id = Number(el.dataset.id);
      const order = state.orders.find((o) => o.id === id);
      if (!order) return;
      await api(`/api/orders/${id}/completion`, { method: "PATCH", body: { is_completed: false } });
      await refreshData();
      renderApp();
      await paintModal();
      toast(`订单 ${order.order_no} 已恢复为进行中。`, "success");
    },

    "edit-payment": async (el) => {
      const orderId = Number(el.dataset.orderId);
      if (!state.orders.some((o) => o.id === orderId)) {
        toast("该订单已不存在，请刷新页面。", "error");
        return;
      }
      await pushModal({ type: "paymentForm", orderId });
    },

    "edit-logistics": async (el) => {
      const orderId = Number(el.dataset.orderId);
      if (!state.orders.some((o) => o.id === orderId)) {
        toast("该订单已不存在，请刷新页面。", "error");
        return;
      }
      await pushModal({ type: "logisticsForm", orderId });
    },

    "new-exception": async (el) => {
      if (!state.orders.length) {
        toast("请先创建订单，再记录异常。", "error");
        return;
      }
      await pushModal({
        type: "exceptionForm",
        id: null,
        orderId: el.dataset.orderId ? Number(el.dataset.orderId) : null,
        resolve: false,
      });
    },

    "edit-exception": async (el) => {
      const id = Number(el.dataset.id);
      const record = state.exceptions.items.find((e) => e.id === id);
      if (!record) {
        toast("该异常记录已不存在，请刷新页面。", "error");
        return;
      }
      await pushModal({ type: "exceptionForm", id, record, orderId: record.order_id, resolve: false });
    },

    "resolve-exception": async (el) => {
      const id = Number(el.dataset.id);
      const record = state.exceptions.items.find((e) => e.id === id);
      if (!record) {
        toast("该异常记录已不存在，请刷新页面。", "error");
        return;
      }
      await pushModal({ type: "exceptionForm", id, record, orderId: record.order_id, resolve: true });
    },

    "delete-exception": async (el) => {
      const id = Number(el.dataset.id);
      const record = state.exceptions.items.find((e) => e.id === id);
      if (!record) return;
      await openConfirm({
        title: "删除这条异常记录？",
        message: `将永久删除订单 ${record.order_no} 的「${EXCEPTION_TYPE_META[record.type]?.label || "其他"}」异常记录及处理结果，删除后无法恢复。`,
        confirmLabel: "删除异常记录",
        icon: "trash",
        onConfirm: async () => {
          await api(`/api/exceptions/${id}`, { method: "DELETE" });
          if (state.modalStack[state.modalStack.length - 1]?.type === "confirm") state.modalStack.pop();
          await refreshData();
          renderApp();
          await paintModal();
          toast("异常记录已删除。", "success");
        },
      });
    },

    "confirm-accept": async (el) => {
      const top = state.modalStack[state.modalStack.length - 1];
      if (top?.type !== "confirm" || typeof top.onConfirm !== "function") return;
      el.disabled = true;
      try {
        await top.onConfirm();
      } finally {
        if (el.isConnected) el.disabled = false;
      }
    },

    "set-filter": async (el) => {
      const { key, value } = el.dataset;
      if (!(key in state.filters)) return;
      state.filters[key] = value;
      renderApp();
    },

    "set-view": async (el) => {
      const value = el.dataset.value === "board" ? "board" : "list";
      state.filters.ordersView = value;
      savePrefs();
      renderApp();
    },

    "go-board": async () => {
      state.filters.ordersView = "board";
      savePrefs();
      if (state.route === "orders") renderApp();
      else window.location.hash = "#/orders";
    },

    "go-orders": async () => {
      if (state.route === "orders") renderApp();
      else window.location.hash = "#/orders";
    },

    "go-alerts": async () => {
      if (state.route === "alerts") renderApp();
      else window.location.hash = "#/alerts";
    },

    "go-exceptions": async () => {
      if (state.route === "exceptions") renderApp();
      else window.location.hash = "#/exceptions";
    },

    "clear-search": async (el) => {
      const key = el.dataset.key;
      const input = document.getElementById(el.dataset.input);
      if (!(key in state.filters)) return;
      state.filters[key] = "";
      if (input) {
        input.value = "";
        refreshForFilter(key);
        input.focus();
      }
    },

    "reset-customer-filters": async () => {
      state.filters.customersSearch = "";
      state.filters.customersCountry = "all";
      renderApp();
    },

    "reset-order-filters": async () => {
      state.filters.ordersSearch = "";
      state.filters.ordersStage = "all";
      state.filters.ordersStatus = "active";
      renderApp();
    },

    "reset-payment-filters": async () => {
      state.filters.paymentsSearch = "";
      state.filters.paymentsStatus = "all";
      renderApp();
    },

    "reset-logistics-filters": async () => {
      state.filters.logisticsSearch = "";
      state.filters.logisticsStatus = "all";
      renderApp();
    },

    "reset-exception-filters": async () => {
      state.filters.exceptionsSearch = "";
      state.filters.exceptionsStatus = "all";
      state.filters.exceptionsType = "all";
      renderApp();
    },
  };

  // ---------------------------------------------------------------------
  // Mail Lab actions
  // ---------------------------------------------------------------------
  function resetPracticeSession() {
    const p = state.practice;
    if (p.saveTimer) {
      clearTimeout(p.saveTimer);
      p.saveTimer = null;
    }
    p.activeKey = null;
    p.detail = null;
    p.stage = null;
    p.guideIndex = 0;
    p.fillValues = {};
    p.fillResults = {};
    p.fillChecked = false;
    p.draftSubject = "";
    p.draftBody = "";
    p.savedSubject = "";
    p.savedBody = "";
    p.saveState = "idle";
    p.savingPromise = null;
    p.editVersion = 0;
    p.submitting = false;
    p.showReference = false;
  }

  function handlePracticeInput(t) {
    if (t.id === "practiceSubject") {
      practiceHandleDraftInput("subject", t.value);
    } else if (t.id === "practiceBody") {
      practiceHandleDraftInput("body", t.value);
    } else if (t.dataset && t.dataset.fillId) {
      state.practice.fillValues[t.dataset.fillId] = t.value;
    }
  }

  Object.assign(ACTIONS, {
    "practice-continue": async () => {
      const overview = state.practiceOverview;
      if (!overview || !overview.items || !overview.items.length) return;
      const key = overview.next_recommended || overview.items[0].key;
      await openPracticeScenario(key);
    },

    "practice-open": async (el) => {
      await openPracticeScenario(el.dataset.key);
    },

    "practice-back": async () => {
      const p = state.practice;
      if (p.activeKey) {
        try {
          if (p.saveState === "dirty") await practiceSaveDraftNow();
          else if (p.savingPromise) await p.savingPromise;
        } catch (err) {
          notifyError(err);
          return;
        }
      }
      resetPracticeSession();
      await refreshPracticeOverview();
      renderApp();
      window.scrollTo(0, 0);
    },

    "practice-guide-next": async () => {
      const p = state.practice;
      if (!p.detail) return;
      const last = p.detail.steps.length - 1;
      if (p.guideIndex >= last) return;
      const next = p.guideIndex + 1;
      const res = await api(`/api/practice/${encodeURIComponent(p.activeKey)}/guide`, {
        method: "PUT", body: { step: next, completed: false },
      });
      p.detail.progress = res.progress;
      p.guideIndex = next;
      await refreshPracticeOverview();
      renderApp();
    },

    "practice-guide-prev": async () => {
      const p = state.practice;
      if (!p.detail || p.guideIndex <= 0) return;
      const prev = p.guideIndex - 1;
      const res = await api(`/api/practice/${encodeURIComponent(p.activeKey)}/guide`, {
        method: "PUT", body: { step: prev, completed: false },
      });
      p.detail.progress = res.progress;
      p.guideIndex = prev;
      renderApp();
    },

    "practice-guide-finish": async () => {
      const p = state.practice;
      if (!p.detail) return;
      const last = p.detail.steps.length - 1;
      const res = await api(`/api/practice/${encodeURIComponent(p.activeKey)}/guide`, {
        method: "PUT", body: { step: last, completed: true },
      });
      p.detail.progress = res.progress;
      p.guideIndex = last;
      p.fillValues = {};
      p.detail.fill.blanks.forEach((b) => {
        p.fillValues[b.id] = res.progress.fill_answers && typeof res.progress.fill_answers[b.id] === "string"
          ? res.progress.fill_answers[b.id] : "";
      });
      p.fillResults = { ...(res.progress.fill_results || {}) };
      p.fillChecked = Object.keys(p.fillResults).length > 0;
      p.stage = "fill";
      await refreshPracticeOverview();
      renderApp();
      window.scrollTo(0, 0);
      toast("带写完成！接下来用填词把关键表达记牢。", "success");
    },

    "practice-set-stage": async (el) => {
      const p = state.practice;
      if (!p.detail) return;
      const stage = el.dataset.stage;
      if (!PRACTICE_STAGES.some((s) => s.key === stage)) return;
      if (!practiceStageUnlocked(stage, p.detail.progress)) return;
      if (p.saveState === "dirty") {
        try { await practiceSaveDraftNow(); } catch (err) { notifyError(err); return; }
      }
      if (stage === "fill" && p.detail.progress.fill_done && p.detail.progress.fill_answers) {
        p.detail.fill.blanks.forEach((b) => {
          if (typeof p.detail.progress.fill_answers[b.id] === "string") {
            p.fillValues[b.id] = p.detail.progress.fill_answers[b.id];
          }
        });
        p.fillResults = { ...(p.detail.progress.fill_results || {}) };
        p.fillChecked = Object.keys(p.fillResults).length > 0;
      }
      p.stage = stage;
      p.showReference = false;
      renderApp();
      window.scrollTo(0, 0);
    },

    "practice-check-fill": async () => {
      const p = state.practice;
      if (!p.detail) return;
      $$(".fill-input[data-fill-id]").forEach((input) => {
        p.fillValues[input.dataset.fillId] = input.value;
      });
      const res = await api(`/api/practice/${encodeURIComponent(p.activeKey)}/fill/check`, {
        method: "POST", body: { answers: p.fillValues },
      });
      p.fillResults = res.results;
      p.fillChecked = true;
      p.detail.progress = res.progress;
      await refreshPracticeOverview();
      renderApp();
      if (res.all_correct) {
        toast("填词全部正确，已解锁独立写作。", "success");
      }
    },

    "practice-submit": async (el) => {
      const p = state.practice;
      if (!p.detail || p.submitting) return;
      if (p.saveTimer) {
        clearTimeout(p.saveTimer);
        p.saveTimer = null;
      }
      if (p.savingPromise) {
        try { await p.savingPromise; } catch (_err) { /* submit will surface any real error */ }
      }
      p.submitting = true;
      el.disabled = true;
      el.innerHTML = '<span class="spinner spinner-sm"></span>正在诊断…';
      try {
        const res = await api(`/api/practice/${encodeURIComponent(p.activeKey)}/submit`, {
          method: "POST", body: { subject: p.draftSubject, body: p.draftBody },
        });
        p.detail.progress = res.progress;
        p.savedSubject = p.draftSubject;
        p.savedBody = p.draftBody;
        p.saveState = "saved";
        p.savedAt = new Date().toISOString();
        p.showReference = false;
        p.submitting = false;
        await refreshPracticeOverview();
        renderApp();
        toast(`第 ${res.progress.submission_count} 稿诊断完成：${res.feedback.score} 分。`, "success");
        requestAnimationFrame(() => {
          const feedback = document.getElementById("writingFeedback");
          if (feedback) feedback.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      } catch (err) {
        notifyError(err);
        if (el.isConnected) {
          el.disabled = false;
          el.innerHTML = `${icon("send", 15)}${p.detail.progress.submission_count > 0 ? "提交修改稿" : "提交并诊断"}`;
        }
      } finally {
        p.submitting = false;
      }
    },

    "practice-toggle-reference": async () => {
      const p = state.practice;
      if (!p.detail) return;
      p.showReference = !p.showReference;
      renderApp();
      requestAnimationFrame(() => {
        const target = p.showReference
          ? document.querySelector(".reference-email-card")
          : document.getElementById("writingFeedback");
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    },
  });

  // ---------------------------------------------------------------------
  // Filtering helpers & events
  // ---------------------------------------------------------------------
  function refreshForFilter(key) {
    if (key === "customersSearch") refreshCustomerList();
    else if (key === "ordersSearch") refreshOrdersList();
    else if (key === "paymentsSearch") refreshPaymentsList();
    else if (key === "logisticsSearch") refreshLogisticsList();
    else if (key === "exceptionsSearch") refreshExceptionsList();
  }

  function bindEvents() {
    document.addEventListener("click", async (event) => {
      const target = event.target instanceof Element ? event.target.closest("[data-action]") : null;
      if (!target || target.disabled) return;
      const handler = ACTIONS[target.dataset.action];
      if (!handler) return;
      event.preventDefault();
      try {
        await handler(target, event);
      } catch (err) {
        notifyError(err);
      }
    });

    document.addEventListener("click", (event) => {
      if (!(event.target instanceof Element)) return;
      if (event.target.classList.contains("modal-layer")) {
        closeModal().catch(notifyError);
      }
      if (event.target.closest(".nav-item")) closeSidebar();
    });

    document.addEventListener("submit", async (event) => {
      const form = event.target;
      if (!(form instanceof HTMLFormElement) || form.id !== "modalForm") return;
      event.preventDefault();
      await handleFormSubmit(form);
    });

    document.addEventListener("input", (event) => {
      const t = event.target;
      if (!(t instanceof HTMLElement)) return;
      if (state.route === "practice") {
        handlePracticeInput(t);
        return;
      }
      if (["customerSearch", "ordersSearch", "paymentsSearch", "logisticsSearch", "exceptionsSearch"].includes(t.id)) {
        const key = t.id === "customerSearch" ? "customersSearch" : t.id;
        state.filters[key] = t.value;
        refreshForFilter(key);
        return;
      }
      if (t.id === "depositAmount" && t.form) updatePaymentPreview(t.form);
    });

    document.addEventListener("change", (event) => {
      const t = event.target;
      if (!(t instanceof HTMLElement)) return;
      if (t.id === "customerCountry") {
        state.filters.customersCountry = t.value;
        refreshCustomerList();
      } else if (t.id === "logisticsStatus") {
        state.filters.logisticsStatus = t.value;
        refreshLogisticsList();
      } else if (t.id === "exceptionsType") {
        state.filters.exceptionsType = t.value;
        refreshExceptionsList();
      } else if (t.dataset.change === "followup-customer") {
        const orderSelect = document.getElementById("followupOrder");
        if (orderSelect) orderSelect.innerHTML = followupOrderOptions(t.value, "");
      } else if (t.dataset.change === "exception-status") {
        const field = document.getElementById("resolutionField");
        const textarea = document.getElementById("exceptionResolution");
        if (field && textarea) {
          const resolved = t.value === "resolved";
          field.hidden = !resolved;
          textarea.required = resolved;
          if (resolved) setTimeout(() => textarea.focus(), 0);
        }
      } else if (t.form && t.form.id === "modalForm" && ["depositAmount", "deposit_paid", "balance_paid"].includes(t.name)) {
        updatePaymentPreview(t.form);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        if (state.modalStack.length) {
          closeModal().catch(notifyError);
        } else {
          closeSidebar();
        }
        return;
      }
      if ((event.key === "Enter" || event.key === " ") && event.target instanceof Element) {
        const roleButton = event.target.closest('[role="button"][data-action]');
        if (roleButton) {
          event.preventDefault();
          roleButton.click();
        }
      }
    });

    const menuBtn = document.getElementById("menuBtn");
    if (menuBtn) {
      menuBtn.addEventListener("click", () => {
        document.body.classList.toggle("sidebar-open");
      });
    }
    const overlay = document.getElementById("sidebarOverlay");
    if (overlay) overlay.addEventListener("click", closeSidebar);
    const bell = document.getElementById("bellBtn");
    if (bell) {
      bell.addEventListener("click", () => {
        if (state.route === "alerts") {
          renderApp();
        } else {
          window.location.hash = "#/alerts";
        }
      });
    }
    window.addEventListener("hashchange", handleRouteChange);
  }

  async function boot() {
    loadPrefs();
    state.route = parseRoute();
    try {
      await refreshData();
      renderSidebar();
      bindEvents();
      renderApp();
    } catch (err) {
      console.error(err);
      const message = err instanceof ApiError ? err.message : "应用初始化时遇到问题，请稍后重试。";
      pageEl().innerHTML = `
        <div class="card" style="margin-top:8vh">
          ${emptyState("alertTriangle", "暂时无法打开工作台", message, `<button type="button" class="btn btn-primary" id="bootRetry">${icon("refresh", 16)}重新加载</button>`, false, true)}
        </div>`;
      const retry = document.getElementById("bootRetry");
      if (retry) retry.addEventListener("click", () => window.location.reload());
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
