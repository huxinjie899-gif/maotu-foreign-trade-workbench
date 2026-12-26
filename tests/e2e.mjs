/**
 * Browser end-to-end test for 贸途 · 外贸跟单工作台.
 *
 * Uses only Node.js 22+ built-ins (global fetch + WebSocket) and headless Edge.
 * It starts its own Python server against a temporary SQLite database, drives
 * the real UI through Chrome DevTools Protocol, asserts the resulting DOM and
 * persisted API state, and leaves the demo database untouched.
 *
 *   node tests/e2e.mjs
 *   E2E_ARTIFACTS=C:\temp\maotu-shots node tests/e2e.mjs
 */
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "maotu-e2e-"));
const DB_PATH = path.join(TMP, "e2e.db");
const ARTIFACTS = process.env.E2E_ARTIFACTS || path.join(os.tmpdir(), "maotu-e2e-artifacts");
fs.mkdirSync(ARTIFACTS, { recursive: true });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function findPython() {
  const candidates = [
    process.env.TRADE_PYTHON,
    process.env.PYTHON,
    process.env.USERPROFILE && path.join(process.env.USERPROFILE, ".dsh", "dsh-runtimes", "dsh-primary-runtime", "dependencies", "python", "python.exe"),
    "python",
  ].filter(Boolean);
  return candidates.find((candidate) => candidate === "python" || !candidate.includes(path.sep) || fs.existsSync(candidate)) || "python";
}

function findEdge() {
  const candidates = [
    process.env.EDGE_PATH,
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
    "/usr/bin/microsoft-edge",
    "/usr/bin/google-chrome",
  ].filter(Boolean);
  const found = candidates.find((candidate) => fs.existsSync(candidate) || !candidate.startsWith("C:"));
  if (!found) throw new Error("Edge not found. Set EDGE_PATH to the browser executable.");
  return found;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.unref();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

async function waitHttp(url, timeout = 12000) {
  const end = Date.now() + timeout;
  let last = "";
  while (Date.now() < end) {
    try {
      const response = await fetch(url);
      if (response.ok) return response;
      last = `HTTP ${response.status}`;
    } catch (err) {
      last = err.message;
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for ${url}: ${last}`);
}

// ---------------------------------------------------------------------------
// Tiny CDP client
// ---------------------------------------------------------------------------
class CdpClient {
  constructor(socket) {
    this.socket = socket;
    this.nextId = 1;
    this.pending = new Map();
    this.pageErrors = [];
    this.consoleErrors = [];
    socket.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id) {
        const waiter = this.pending.get(message.id);
        if (!waiter) return;
        this.pending.delete(message.id);
        if (message.error) waiter.reject(new Error(`${message.error.message} (${message.error.code})`));
        else waiter.resolve(message.result);
        return;
      }
      if (message.method === "Runtime.exceptionThrown") {
        const detail = message.params.exceptionDetails;
        this.pageErrors.push(detail.exception?.description || detail.text || "Uncaught exception");
      }
      if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
        this.consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? "").join(" "));
      }
    });
  }

  send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = this.nextId++;
      this.pending.set(id, { resolve, reject });
      this.socket.send(JSON.stringify({ id, method, params }));
    });
  }

  async evaluate(expression) {
    const result = await this.send("Runtime.evaluate", {
      expression, awaitPromise: true, returnByValue: true, userGesture: true,
    });
    if (result.exceptionDetails) {
      const d = result.exceptionDetails;
      throw new Error(`Page evaluation failed: ${d.exception?.description || d.text}\nExpression: ${expression.slice(0, 240)}`);
    }
    return result.result.value;
  }
}

// ---------------------------------------------------------------------------
// In-page helpers (installed once after initial navigation)
// ---------------------------------------------------------------------------
const PAGE_HELPERS = `
window.__e2e = {
  q(sel, root = document) { const el = root.querySelector(sel); if (!el) throw new Error('Missing element: ' + sel); return el; },
  text(sel, root = document) { const el = root.querySelector(sel); return el ? el.innerText.replace(/\\s+/g, ' ').trim() : ''; },
  find(sel, text) { return [...document.querySelectorAll(sel)].find((el) => el.innerText.includes(text)) || null; },
  click(sel, root = document) { this.q(sel, root).click(); return true; },
  clickText(sel, text) {
    const el = [...document.querySelectorAll(sel)].find((node) => node.innerText.includes(text));
    if (!el) throw new Error('No ' + sel + ' containing ' + text);
    el.click();
    return true;
  },
  set(sel, value) {
    const el = this.q(sel);
    const proto = el instanceof HTMLTextAreaElement ? HTMLTextAreaElement.prototype
      : el instanceof HTMLSelectElement ? HTMLSelectElement.prototype : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(el, String(value));
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
    return el.value;
  },
  selectByText(sel, text) {
    const el = this.q(sel);
    const option = [...el.options].find((o) => o.textContent.includes(text));
    if (!option) throw new Error('No option containing ' + text + ' in ' + sel);
    el.value = option.value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    return el.value;
  },
  check(sel, checked = true) {
    const el = this.q(sel);
    if (el.checked !== checked) el.click();
    return el.checked;
  },
  toast() { const list = [...document.querySelectorAll('.toast')]; const el = list[list.length - 1]; return el ? el.innerText.replace(/\\s+/g, ' ').trim() : ''; },
};
void 0;
`;

let serverProc = null;
let edgeProc = null;
let cdp = null;
const steps = [];
let artifactCounter = 0;

async function assertVisible(expression, message) {
  const value = await cdp.evaluate(expression);
  assert.ok(value, message);
}

async function waitFor(expression, description, timeout = 10000) {
  const end = Date.now() + timeout;
  let lastError = null;
  while (Date.now() < end) {
    try {
      if (await cdp.evaluate(expression)) return;
    } catch (err) {
      lastError = err;
    }
    await sleep(80);
  }
  throw new Error(`Timed out waiting for ${description}${lastError ? ` (${lastError.message})` : ""}`);
}

async function waitForApi(description, fn, timeout = 8000) {
  const end = Date.now() + timeout;
  let lastError = null;
  while (Date.now() < end) {
    try {
      const value = await fn();
      if (value) return value;
    } catch (err) {
      lastError = err;
    }
    await sleep(100);
  }
  throw new Error(`Timed out waiting for API state: ${description}${lastError ? ` (${lastError.message})` : ""}`);
}

async function shot(name, { fullPage = false } = {}) {
  artifactCounter += 1;
  await sleep(520);
  // Transient success toasts are already asserted above; keep documentation screenshots clean.
  await cdp.evaluate("document.querySelectorAll('.toast').forEach((el) => el.remove()); true");
  const params = { format: "png", fromSurface: true };
  if (fullPage) {
    const metrics = await cdp.send("Page.getLayoutMetrics");
    const width = Math.ceil(metrics.cssContentSize.width);
    const height = Math.ceil(metrics.cssContentSize.height);
    // Grow the real viewport so fixed elements (sidebar, background) fill the tall capture.
    await cdp.send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile: false });
    await sleep(180);
    const result = await cdp.send("Page.captureScreenshot", params);
    const file = path.join(ARTIFACTS, name);
    fs.writeFileSync(file, Buffer.from(result.data, "base64"));
    await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false });
    await sleep(160);
    console.log(`   screenshot → ${file}`);
    return;
  }
  const result = await cdp.send("Page.captureScreenshot", params);
  const file = path.join(ARTIFACTS, name);
  fs.writeFileSync(file, Buffer.from(result.data, "base64"));
  console.log(`   screenshot → ${file}`);
}

function step(title) {
  steps.push(title);
  console.log(`\n[${steps.length}] ${title}`);
}

function js(value) {
  return JSON.stringify(value);
}

// ---------------------------------------------------------------------------
// Test run
// ---------------------------------------------------------------------------
async function run() {
  const python = findPython();
  const edge = findEdge();
  const port = await freePort();
  const cdpPort = await freePort();
  const base = `http://127.0.0.1:${port}`;
  console.log(`贸途 E2E · server ${base} · Edge CDP ${cdpPort}`);
  console.log(`Artifacts: ${ARTIFACTS}`);

  serverProc = spawn(python, [path.join(ROOT, "server.py"), "--port", String(port)], {
    cwd: ROOT, env: { ...process.env, TRADE_DB: DB_PATH, PYTHONUTF8: "1" },
    stdio: "ignore", windowsHide: true,
  });
  await waitHttp(`${base}/api/health`);
  const api = async (route, method = "GET", body = undefined) => {
    const response = await fetch(base + route, {
      method, headers: { Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const data = await response.json();
    if (!response.ok) throw new Error(`${method} ${route} → ${response.status}: ${JSON.stringify(data)}`);
    return data;
  };
  const meta = await api("/api/meta");
  const addDays = (iso, delta) => {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d + delta));
    return dt.toISOString().slice(0, 10);
  };
  const today = meta.today;
  const tomorrow = addDays(today, 1);
  const yesterday = addDays(today, -1);
  const newNo = meta.next_order_no;

  edgeProc = spawn(edge, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--no-first-run",
    "--no-default-browser-check", "--disable-extensions", "--disable-background-networking",
    `--remote-debugging-port=${cdpPort}`, `--user-data-dir=${path.join(TMP, "edge-profile")}`,
    "--window-size=1440,1050", "about:blank",
  ], { stdio: "ignore", windowsHide: true });
  await waitHttp(`http://127.0.0.1:${cdpPort}/json/version`);
  let target = null;
  for (let i = 0; i < 40 && !target; i += 1) {
    const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
    target = targets.find((t) => t.type === "page");
    if (!target) await sleep(100);
  }
  if (!target) throw new Error("No page target exposed by Edge");
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener("open", resolve, { once: true });
    socket.addEventListener("error", () => reject(new Error("CDP WebSocket failed")), { once: true });
  });
  cdp = new CdpClient(socket);
  await cdp.send("Page.enable");
  await cdp.send("Runtime.enable");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false });
  await cdp.send("Page.navigate", { url: `${base}/#/dashboard` });
  await waitFor("document.readyState === 'complete' && !!document.querySelector('.kpi-grid')", "dashboard initial render");
  await cdp.evaluate(PAGE_HELPERS);

  // -----------------------------------------------------------------------
  step("Dashboard shows seeded KPIs, pipeline, delivery alerts and todos");
  let body = await cdp.evaluate("document.body.innerText");
  assert.match(body, /今日有 5 项交期需关注/);
  assert.match(body, /\$189,920/);
  assert.match(body, /\$107,350/);
  assert.match(body, /2 笔已逾期/);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.nav-item').length"), 8);
  assert.equal(await cdp.evaluate("document.querySelector('#navAlertBadge').textContent"), "5");
  assert.equal(await cdp.evaluate("document.querySelector('#navExceptionBadge').textContent"), "3");
  assert.equal(await cdp.evaluate("document.querySelectorAll('.pipeline-stage').length"), 5);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.dash-alert-item').length"), 4);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.todo-row').length"), 6);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.exception-mini').length"), 3);
  await shot("01-dashboard.png", { fullPage: true });

  // -----------------------------------------------------------------------
  step("Switch to order progress board; all five stages visualized");
  await cdp.evaluate("document.querySelector('a[data-route=\"orders\"]').click(); true");
  await waitFor("document.querySelector('#crumbCurrent')?.textContent === '订单管理' && !!document.querySelector('.order-table')", "orders list page");
  await cdp.evaluate("__e2e.click('[data-action=\"set-view\"][data-value=\"board\"]'); true");
  await waitFor("!!document.querySelector('.kanban-board')", "kanban board");
  await waitFor("document.querySelectorAll('.kanban-card').length === 8", "8 active order cards");
  const columns = await cdp.evaluate("[...document.querySelectorAll('.kanban-column')].map(c => ({ name: c.querySelector('.kanban-col-title').innerText.trim(), count: Number(c.querySelector('.kanban-col-count').textContent), cards: c.querySelectorAll('.kanban-card').length }))");
  assert.deepEqual(columns.map((c) => c.name), ["询盘", "报价", "确认订单", "生产", "出货"]);
  assert.deepEqual(columns.map((c) => c.count), [1, 1, 1, 3, 2]);
  assert.ok(columns.every((c) => c.count === c.cards));
  await shot("02-orders-board.png", { fullPage: true });

  // Keep the board screenshot pure, then inspect a seeded order drawer.
  step("Open seeded order detail, verify five-step progress, payment, logistics, exceptions and follow-ups");
  await cdp.evaluate("__e2e.find('.kanban-card', 'TD-2026-041').click(); true");
  await waitFor("!!document.querySelector('.order-drawer') && !document.querySelector('#modalForm')", "seeded order drawer");
  const seedDetail = await cdp.evaluate(`({
    title: document.querySelector('#orderDrawerTitle').innerText.trim(),
    steps: [...document.querySelectorAll('.order-drawer .step')].map(s => ({ name: s.querySelector('.step-name').innerText.trim(), cls: s.className })),
    banner: document.querySelector('.order-drawer .alert-banner')?.innerText.trim() || '',
    text: document.querySelector('.order-drawer').innerText
  })`);
  assert.equal(seedDetail.title, "竹纤维收纳盒 6 件套");
  assert.deepEqual(seedDetail.steps.map((s) => s.name), ["询盘", "报价", "确认订单", "生产", "出货"]);
  assert.ok(seedDetail.steps[0].cls.includes("is-done") && seedDetail.steps[1].cls.includes("is-done") && seedDetail.steps[2].cls.includes("is-done"));
  assert.ok(seedDetail.steps[3].cls.includes("is-current"));
  assert.match(seedDetail.banner, /还有 5 天/);
  assert.match(seedDetail.text, /尾款逾期/);
  assert.match(seedDetail.text, /已订舱/);
  assert.match(seedDetail.text, /客户财务系统升级/);
  assert.match(seedDetail.text, /确认竹纤维收纳盒色卡/);
  await shot("03-order-detail.png");
  await cdp.evaluate("__e2e.click('.order-drawer .modal-close'); true");
  await waitFor("!document.querySelector('.order-drawer')", "seeded order drawer closes");

  // -----------------------------------------------------------------------
  step("Customer profile drawer: needs, stats, order list and follow-up timeline");
  await cdp.evaluate("document.querySelector('a[data-route=\"customers\"]').click(); true");
  await waitFor("!!document.querySelector('.customer-grid') && !!__e2e.find('.customer-card', 'Nordlicht Home GmbH')", "customers page");
  await cdp.evaluate("__e2e.find('.customer-card', 'Nordlicht Home GmbH').querySelector('[data-action=\"open-customer-detail\"]').click(); true");
  await waitFor("!!document.querySelector('.detail-drawer') && document.querySelector('.detail-drawer').innerText.includes('Nordlicht Home GmbH') && !document.querySelector('#modalForm')", "seed customer drawer");
  const seedCustomer = await cdp.evaluate("document.querySelector('.detail-drawer').innerText");
  assert.match(seedCustomer, /FSC 认证纸质包装/);
  assert.match(seedCustomer, /订单记录2/);
  assert.match(seedCustomer, /竹纤维收纳盒 6 件套/);
  await shot("04-customer-profile.png");
  await cdp.evaluate("__e2e.click('.drawer-tab[data-tab=\"followups\"]'); true");
  await waitFor("document.querySelector('.drawer-tab.active')?.dataset.tab === 'followups' && document.querySelector('.detail-drawer').innerText.includes('确认竹纤维收纳盒色卡')", "customer follow-ups tab");
  const followupTabText = await cdp.evaluate("document.querySelector('.detail-drawer').innerText");
  assert.match(followupTabText, /寄出产前样，并附上质检清单/);
  await shot("05-customer-followups.png");
  await cdp.evaluate("__e2e.click('.detail-drawer .modal-close'); true");
  await waitFor("!document.querySelector('.detail-drawer')", "customer drawer closed");

  // -----------------------------------------------------------------------
  const customerName = "E2E Test Imports Pte. Ltd.";
  step("Create a customer through the UI and find it with live search");
  await cdp.evaluate("__e2e.click('.page-actions [data-action=\"new-customer\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"customer\"]')", "customer form");
  await cdp.evaluate(`(() => {
    const e = __e2e;
    e.set('#custName', ${js(customerName)});
    e.set('#custCountry', '新加坡');
    e.set('#custContact', '林晓雯');
    e.set('#custEmail', 'lin.xiaowen@e2e-imports.sg');
    e.set('#custPhone', '+65 6555 0188');
    e.set('#custNeeds', 'E2E 自动化测试客户：采购环保旅行杯，要求 FSC 包装与英文标签。');
    return true;
  })()`);
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "customer form closes");
  await waitFor("document.body.innerText.includes('客户已创建')", "customer created toast");
  await waitFor(`__e2e.find('.customer-card', ${js(customerName)}) !== null`, "new customer card");
  let toastText = await cdp.evaluate("__e2e.toast()");
  assert.match(toastText, /客户已创建/);
  let customerRecord = (await api("/api/customers")).items.find((c) => c.name === customerName);
  assert.ok(customerRecord, "new customer should be persisted");
  assert.equal(customerRecord.country, "新加坡");
  const customerId = customerRecord.id;

  await cdp.evaluate("__e2e.set('#customerSearch', 'E2E Test'); true");
  await waitFor("document.querySelectorAll('#customerList .customer-card').length === 1", "live customer search filters to one");
  assert.ok(await cdp.evaluate(`__e2e.find('#customerList .customer-card', ${js(customerName)}) !== null`));

  step("Edit the customer and verify persistence");
  await cdp.evaluate("__e2e.click('#customerList .customer-card [data-action=\"edit-customer\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"customer\"]')", "edit customer form");
  assert.equal(await cdp.evaluate("document.querySelector('#custName').value"), customerName);
  await cdp.evaluate("__e2e.set('#custNeeds', 'E2E 更新需求：环保旅行杯需通过 FDA 与 LFGB 检测，首批 1,200 只。'); true");
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "edit customer form closes");
  await waitFor("document.body.innerText.includes('客户档案已更新')", "customer updated toast");
  customerRecord = (await api("/api/customers")).items.find((c) => c.id === customerId);
  assert.match(customerRecord.needs, /首批 1,200 只/);
  assert.equal(customerRecord.email, "lin.xiaowen@e2e-imports.sg");
  await cdp.evaluate("__e2e.click('.search-clear[data-input=\"customerSearch\"]'); true");
  await waitFor("document.querySelectorAll('#customerList .customer-card').length === 7", "clearing search shows all 7 customers");

  // -----------------------------------------------------------------------
  step("Create an order through the UI for the new customer");
  await cdp.evaluate("document.querySelector('a[data-route=\"orders\"]').click(); true");
  await waitFor("!!document.querySelector('.kanban-board')", "orders board persisted");
  await cdp.evaluate("__e2e.click('.page-actions [data-action=\"new-order\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"order\"]')", "order form");
  assert.equal(await cdp.evaluate("document.querySelector('#orderNo').value"), newNo);
  await cdp.evaluate(`(() => {
    const e = __e2e;
    e.selectByText('#orderCustomer', ${js(customerName)});
    e.set('#orderProduct', 'E2E 环保旅行杯 450ml');
    e.set('#orderQuantity', '1800');
    e.set('#orderAmount', '18000');
    e.set('#orderDeposit', '5400');
    e.set('#orderStage', 'confirmed');
    e.set('#orderDueDate', ${js(addDays(today, 2))});
    return true;
  })()`);
  await shot("06-order-form.png");
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "order form closes");
  await waitFor("document.body.innerText.includes('订单已创建')", "order created toast");
  const createdOrder = (await api("/api/orders")).items.find((o) => o.order_no === newNo);
  assert.ok(createdOrder, "new order persisted");
  assert.equal(createdOrder.customer_id, customerId);
  assert.equal(createdOrder.amount, 18000);
  assert.equal(createdOrder.deposit_amount, 5400);
  assert.equal(createdOrder.stage, "confirmed");
  assert.equal(createdOrder.payment_status, "unpaid");
  assert.equal(createdOrder.delivery_state, "due_soon");
  const orderId = createdOrder.id;
  await waitFor(`!!document.querySelector('.kanban-card[data-id="${orderId}"]')`, "new card visible on board");

  step("Open the new order; check stage, alert banner and payment summary");
  await cdp.evaluate(`document.querySelector('.kanban-card[data-id="${orderId}"]').click(); true`);
  await waitFor("!!document.querySelector('.order-drawer') && document.querySelector('.order-drawer').innerText.includes('E2E 环保旅行杯 450ml')", "new order drawer");
  let drawerText = await cdp.evaluate("document.querySelector('.order-drawer').innerText");
  assert.match(drawerText, new RegExp(newNo));
  assert.match(drawerText, /距离预计交货还有 2 天/);
  assert.match(drawerText, /未付款/);
  assert.ok(await cdp.evaluate("document.querySelectorAll('.order-drawer .step')[2].classList.contains('is-current')"));
  await shot("07-order-detail-new.png");

  // -----------------------------------------------------------------------
  step("Record deposit receipt with past-due balance; preview recalculates live and status becomes overdue");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"edit-payment\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"payment\"]')", "payment form");
  assert.deepEqual(await cdp.evaluate("[document.querySelector('#pvBalance').textContent, document.querySelector('#pvReceived').textContent, document.querySelector('#pvOutstanding').textContent]"), ["$12,600.00", "$0.00", "$18,000.00"]);
  await cdp.evaluate("__e2e.check('#modalForm input[name=\"deposit_paid\"]', true); true");
  assert.deepEqual(await cdp.evaluate("[document.querySelector('#pvBalance').textContent, document.querySelector('#pvReceived').textContent, document.querySelector('#pvOutstanding').textContent]"), ["$12,600.00", "$5,400.00", "$12,600.00"]);
  await cdp.evaluate(`__e2e.set('#paymentDueDate', ${js(yesterday)}); true`);
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "payment form closes");
  await waitFor("document.body.innerText.includes('收款信息已更新')", "payment updated toast");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('尾款逾期')", "drawer shows overdue status");
  let orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.payment_status, "overdue");
  assert.equal(orderState.received_amount, 5400);
  assert.equal(orderState.outstanding_amount, 12600);
  drawerText = await cdp.evaluate("document.querySelector('.order-drawer').innerText");
  assert.match(drawerText, /已逾期/);

  step("Update logistics through the UI");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"edit-logistics\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"logistics\"]')", "logistics form");
  await cdp.evaluate(`(() => {
    __e2e.set('#shippingMethod', 'air_freight');
    __e2e.set('#logisticsFormStatus', 'in_transit');
    __e2e.set('#shipDate', ${js(yesterday)});
    __e2e.set('#trackingNo', 'SF-E2E-20261225');
    return true;
  })()`);
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "logistics form closes");
  await waitFor("document.body.innerText.includes('物流信息已更新')", "logistics updated toast");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('SF-E2E-20261225')", "drawer shows tracking");
  orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.shipping_method, "air_freight");
  assert.equal(orderState.logistics_status, "in_transit");
  assert.equal(orderState.ship_date, yesterday);
  assert.equal(orderState.tracking_no, "SF-E2E-20261225");

  // -----------------------------------------------------------------------
  step("Advance production → shipping from the order drawer");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"advance-stage\"]'); true");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('当前处于「生产」环节')", "order advances to production");
  orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.stage, "production");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"advance-stage\"]'); true");
  await waitFor("document.querySelector('.order-drawer .order-drawer-kicker')?.innerText.includes('出货')", "order advances to shipping");
  orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.stage, "shipping");
  drawerText = await cdp.evaluate("document.querySelector('.order-drawer').innerText");
  assert.match(drawerText, /物流已签收且款项已结清|完成订单需/);
  await shot("08-order-shipping.png");

  step("Log a quality exception, test required resolution validation, then resolve it");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"new-exception\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"exception\"]')", "exception form");
  const excDescription = "E2E 测试：首批旅行杯杯盖螺纹需全检，部分密封圈装配偏紧。";
  assert.equal(await cdp.evaluate("document.querySelector('#exceptionOrder').value"), String(orderId));
  await cdp.evaluate(`(() => {
    const e = __e2e;
    e.set('#exceptionType', 'quality');
    e.set('#exceptionSeverity', 'high');
    e.set('#exceptionDate', ${js(today)});
    e.set('#exceptionDescription', ${js(excDescription)});
    return true;
  })()`);
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "exception form closes");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('E2E 测试：首批旅行杯杯盖螺纹需全检')", "exception shown in order drawer");
  let exceptionRecord = (await api("/api/exceptions")).items.find((e) => e.description === excDescription);
  assert.ok(exceptionRecord, "exception persisted");
  assert.equal(exceptionRecord.status, "open");
  assert.equal(exceptionRecord.severity, "high");
  await shot("09-order-exception.png");

  await cdp.evaluate("__e2e.click('.order-drawer .order-exception [data-action=\"resolve-exception\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"exception\"]')", "resolve exception form");
  assert.equal(await cdp.evaluate("document.querySelector('#exceptionStatus').value"), "resolved");
  assert.equal(await cdp.evaluate("document.querySelector('#resolutionField').hidden"), false);
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!!document.querySelector('#formError') && !document.querySelector('#formError').hidden && document.querySelector('#formError').innerText.includes('处理结果')", "empty resolution error shown inline");
  assert.ok(await cdp.evaluate("!!document.querySelector('#modalForm')"), "modal stays open after validation error");
  await waitFor("!document.querySelector('#modalForm button[type=\"submit\"]').disabled", "submit button re-enabled after validation error");
  const resolutionText = "已全检 1,800 只杯盖并更换 120 只密封圈，复检合格，客户书面确认接受。";
  await cdp.evaluate(`__e2e.set('#exceptionResolution', ${js(resolutionText)}); true`);
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "resolve form closes");
  await waitFor("document.body.innerText.includes('异常已标记为已解决')", "resolved toast");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('已全检 1,800 只杯盖')", "resolution shown in drawer");
  exceptionRecord = (await api("/api/exceptions")).items.find((e) => e.id === exceptionRecord.id);
  assert.equal(exceptionRecord.status, "resolved");
  assert.equal(exceptionRecord.resolution, resolutionText);
  assert.ok(exceptionRecord.resolved_at);

  step("Add a customer follow-up with a next todo from the order drawer");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"new-followup\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"followup\"]')", "follow-up form");
  const followupContent = "WhatsApp 确认杯盖全检已完成，客户同意按更新后交期出货，并索取最终验货照片。";
  const followupTodo = "周五前发送最终验货报告与出货照片";
  assert.ok((await cdp.evaluate("document.querySelector('#followupCustomer').selectedOptions[0].textContent")).includes(customerName));
  assert.equal(await cdp.evaluate("document.querySelector('#followupOrder').value"), String(orderId));
  await cdp.evaluate(`(() => {
    const e = __e2e;
    e.set('#followupMethod', 'whatsapp');
    e.set('#followupContent', ${js(followupContent)});
    e.set('#followupTodo', ${js(followupTodo)});
    e.set('#followupDate', ${js(tomorrow)});
    return true;
  })()`);
  await shot("10-followup-form.png");
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "follow-up form closes");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('周五前发送最终验货报告与出货照片')", "follow-up shown in drawer");
  const followups = (await api(`/api/followups?order_id=${orderId}`)).items;
  assert.equal(followups.length, 1);
  const followupId = followups[0].id;
  assert.equal(followups[0].next_todo, followupTodo);
  assert.equal(followups[0].todo_done, false);
  assert.equal(followups[0].todo_state, "upcoming");
  await shot("11-order-with-followup.png");
  await cdp.evaluate("__e2e.click('.order-drawer .modal-close'); true");
  await waitFor("!document.querySelector('.order-drawer')", "order drawer closed");

  // -----------------------------------------------------------------------
  step("Dashboard automatically reflects new order, overdue payment, alert and follow-up todo");
  await cdp.evaluate("document.querySelector('a[data-route=\"dashboard\"]').click(); true");
  await waitFor("document.querySelector('#crumbCurrent')?.textContent === '工作台' && !!document.querySelector('.kpi-grid')", "dashboard rerender");
  let dashboard = await api("/api/dashboard");
  assert.equal(dashboard.stats.active_orders, 9);
  assert.equal(dashboard.stats.active_amount, 207920);
  assert.equal(dashboard.stats.alert_total, 6);
  assert.equal(dashboard.stats.due_soon_orders, 4);
  assert.equal(dashboard.payment_summary.outstanding_amount, 119950);
  assert.equal(dashboard.payment_summary.overdue_outstanding, 32550);
  assert.equal(dashboard.payment_summary.contract_amount, 181900);
  assert.equal(dashboard.payment_summary.received_amount, 61950);
  assert.deepEqual(dashboard.payment_summary.counts, { unpaid: 1, partial: 3, overdue: 2, paid: 1 });
  assert.ok(dashboard.upcoming_todos.some((t) => t.id === followupId && t.next_todo === followupTodo));
  const kpiTexts = await cdp.evaluate("[...document.querySelectorAll('.kpi-value')].map(el => el.innerText.replace(/\\s+/g, ' ').trim())");
  assert.equal(kpiTexts[0], "$207,920 USD");
  assert.equal(kpiTexts[1], "9 笔");
  assert.equal(kpiTexts[2], "$119,950 USD");
  assert.equal(kpiTexts[3], "6 项");
  assert.equal(await cdp.evaluate("document.querySelector('#navAlertBadge').textContent"), "6");
  body = await cdp.evaluate("document.body.innerText");
  assert.ok(body.includes(followupTodo), "new follow-up todo should be listed on dashboard");
  assert.ok(body.includes("E2E 环保旅行杯 450ml"), "new order should appear in pipeline or alerts");
  assert.match(await cdp.evaluate("document.querySelector('.kpi-card--feature').innerText"), /共 10 笔订单/);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.todo-row').length"), 6);
  await shot("12-dashboard-after-updates.png", { fullPage: true });

  step("Complete a follow-up todo from the dashboard and confirm it leaves the pending list");
  assert.ok(await cdp.evaluate(`__e2e.find('.todo-row', ${js(followupTodo)}) !== null`));
  await cdp.evaluate(`__e2e.find('.todo-row', ${js(followupTodo)}).querySelector('.todo-check').click(); true`);
  await waitFor(`__e2e.find('.todo-row', ${js(followupTodo)}) === null`, "completed todo removed from dashboard");
  await waitFor("document.body.innerText.includes('待办已完成')", "todo completed toast");
  let todoRecord = await waitForApi("todo marked done", async () => {
    const data = await api(`/api/followups?order_id=${orderId}`);
    return data.items[0]?.todo_done ? data.items[0] : null;
  });
  assert.equal(todoRecord.todo_state, "done");
  assert.ok(!(await api("/api/dashboard")).upcoming_todos.some((t) => t.id === followupId));

  // -----------------------------------------------------------------------
  step("Settle the balance and mark logistics signed, then complete the order from the drawer");
  await cdp.evaluate("document.querySelector('a[data-route=\"orders\"]').click(); true");
  await waitFor("!!document.querySelector('.kanban-board')", "orders board after dashboard");
  await waitFor(`!!document.querySelector('.kanban-card[data-id="${orderId}"]')`, "new active order card visible");
  await cdp.evaluate(`document.querySelector('.kanban-card[data-id="${orderId}"]').click(); true`);
  await waitFor("!!document.querySelector('.order-drawer') && document.querySelector('.order-drawer').innerText.includes('E2E 环保旅行杯 450ml')", "new order drawer reopened");

  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"edit-payment\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"payment\"]')", "payment form reopened");
  assert.ok(await cdp.evaluate("document.querySelector('#modalForm input[name=\"deposit_paid\"]').checked"));
  await cdp.evaluate("__e2e.check('#modalForm input[name=\"balance_paid\"]', true); true");
  assert.deepEqual(await cdp.evaluate("[document.querySelector('#pvReceived').textContent, document.querySelector('#pvOutstanding').textContent]"), ["$18,000.00", "$0.00"]);
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "settlement form closes");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('已付清')", "drawer shows paid in full");
  orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.payment_status, "paid");
  assert.equal(orderState.received_amount, 18000);
  assert.equal(orderState.outstanding_amount, 0);

  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"edit-logistics\"]'); true");
  await waitFor("!!document.querySelector('#modalForm[data-form=\"logistics\"]')", "logistics form reopened");
  await cdp.evaluate("__e2e.set('#logisticsFormStatus', 'signed'); true");
  await cdp.evaluate("__e2e.click('#modalForm button[type=\"submit\"]'); true");
  await waitFor("!document.querySelector('#modalForm')", "signed logistics form closes");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('已签收')", "drawer shows signed");
  orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.logistics_status, "signed");
  assert.equal(orderState.payment_status, "paid");
  assert.equal(orderState.stage, "shipping");
  await waitFor("!!document.querySelector('.order-drawer [data-action=\"complete-order\"]')", "complete order button enabled only after signed + paid");

  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"complete-order\"]'); true");
  await waitFor("document.querySelector('.order-drawer')?.innerText.includes('完成归档')", "completed banner in drawer");
  await waitFor("document.body.innerText.includes('归档完成')", "completion toast");
  orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.is_completed, true);
  assert.ok(orderState.completed_at);
  assert.equal(orderState.payment_status, "paid");
  await shot("13-order-completed.png");

  dashboard = await api("/api/dashboard");
  assert.equal(dashboard.stats.active_orders, 8);
  assert.equal(dashboard.stats.completed_orders, 2);
  assert.equal(dashboard.stats.total_orders, 10);
  assert.equal(dashboard.stats.active_amount, 189920);
  assert.equal(dashboard.stats.alert_total, 5);
  assert.equal(dashboard.stats.due_soon_orders, 3);
  assert.deepEqual(dashboard.payment_summary, {
    contract_amount: 163900, received_amount: 56550, outstanding_amount: 107350,
    overdue_outstanding: 19950, collection_rate: 34.5, counts: { unpaid: 1, partial: 3, overdue: 1, paid: 1 },
    receivable_orders: 6,
  });
  assert.ok(!dashboard.upcoming_todos.some((t) => t.id === followupId));
  const completedPayment = (await api("/api/payments")).items.find((o) => o.id === orderId);
  assert.equal(completedPayment.is_completed, true);
  assert.equal(completedPayment.payment_status, "paid");

  await cdp.evaluate("document.querySelector('a[data-route=\"dashboard\"]').click(); true");
  await waitFor("!!document.querySelector('.kpi-grid')", "dashboard after completion");
  const completedKpis = await cdp.evaluate("[...document.querySelectorAll('.kpi-value')].map(el => el.innerText.replace(/\\s+/g, ' ').trim())");
  assert.deepEqual(completedKpis, ["$189,920 USD", "8 笔", "$107,350 USD", "5 项"]);
  assert.equal(await cdp.evaluate("document.querySelector('#navAlertBadge').textContent"), "5");
  assert.match(await cdp.evaluate("document.querySelector('.kpi-card--feature').innerText"), /共 10 笔订单/);
  assert.match(await cdp.evaluate("document.querySelectorAll('.kpi-card')[1].innerText"), /已完成 2 笔/);
  assert.ok(!(await cdp.evaluate("document.body.innerText")).includes(followupTodo));

  // -----------------------------------------------------------------------
  step("Reopen the archived order and verify it returns to active views with alerts");
  await cdp.evaluate("document.querySelector('a[data-route=\"orders\"]').click(); true");
  await waitFor("!!document.querySelector('.kanban-board')", "orders board for reopen");
  await cdp.evaluate("__e2e.click('[data-action=\"set-filter\"][data-key=\"ordersStatus\"][data-value=\"completed\"]'); true");
  await waitFor(`!!document.querySelector('.kanban-card[data-id="${orderId}"]')`, "completed filter shows archived order");
  assert.equal(await cdp.evaluate("document.querySelectorAll('.kanban-card').length"), 2);
  await cdp.evaluate(`document.querySelector('.kanban-card[data-id="${orderId}"]').click(); true`);
  await waitFor("!!document.querySelector('.order-drawer [data-action=\"reopen-order\"]')", "reopen button in archived order");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"reopen-order\"]'); true");
  await waitFor("document.querySelector('.order-drawer .order-drawer-kicker')?.innerText.includes('出货') && !document.querySelector('.order-drawer .order-drawer-kicker')?.innerText.includes('已完成')", "order reopened to active");
  await waitFor("document.body.innerText.includes('恢复为进行中')", "reopen toast");
  orderState = (await api(`/api/orders/${orderId}`)).order;
  assert.equal(orderState.is_completed, false);
  assert.equal(orderState.completed_at, null);
  assert.equal(orderState.payment_status, "paid");
  dashboard = await api("/api/dashboard");
  assert.equal(dashboard.stats.active_orders, 9);
  assert.equal(dashboard.stats.completed_orders, 1);
  assert.equal(dashboard.stats.alert_total, 6);
  assert.equal(dashboard.payment_summary.received_amount, 74550);
  assert.equal(dashboard.payment_summary.contract_amount, 181900);
  assert.equal(dashboard.payment_summary.outstanding_amount, 107350);

  // -----------------------------------------------------------------------
  step("Delete the order from the drawer; exception is cascaded and follow-up is kept unlinked");
  await waitFor("!!document.querySelector('.order-drawer [data-action=\"delete-order\"]')", "delete order button");
  await cdp.evaluate("__e2e.click('.order-drawer [data-action=\"delete-order\"]'); true");
  await waitFor("!!document.querySelector('[role=\"alertdialog\"]')", "delete order confirmation");
  const deleteOrderPrompt = await cdp.evaluate("document.querySelector('[role=\"alertdialog\"]').innerText");
  assert.match(deleteOrderPrompt, /删除这笔订单/);
  assert.ok(deleteOrderPrompt.includes(newNo));
  assert.ok(deleteOrderPrompt.includes("1 条异常记录"));
  assert.ok(deleteOrderPrompt.includes("跟进记录会保留"));
  await cdp.evaluate("__e2e.click('[data-action=\"confirm-accept\"]'); true");
  await waitFor("!document.querySelector('.order-drawer') && !document.querySelector('[role=\"alertdialog\"]')", "order drawer closed after deletion");
  await waitFor("document.body.innerText.includes('已删除')", "order deleted toast");
  const deletedLookup = await fetch(`${base}/api/orders/${orderId}`);
  assert.equal(deletedLookup.status, 404);
  const keptFollowup = (await api(`/api/followups?order_id=${orderId}`)).items;
  assert.equal(keptFollowup.length, 0, "link to deleted order should be cleared");
  const customerFollowups = (await api(`/api/followups?customer_id=${customerId}`)).items;
  assert.equal(customerFollowups.length, 1);
  assert.equal(customerFollowups[0].id, followupId);
  assert.equal(customerFollowups[0].order_id, null);
  assert.equal(customerFollowups[0].content, followupContent);
  assert.equal(customerFollowups[0].todo_done, true);
  assert.deepEqual((await api("/api/exceptions")).summary, { total: 5, open: 3, resolved: 2, high_open: 2 });
  dashboard = await api("/api/dashboard");
  assert.equal(dashboard.stats.active_orders, 8);
  assert.equal(dashboard.stats.completed_orders, 1);
  assert.equal(dashboard.stats.total_orders, 9);
  assert.equal(dashboard.stats.alert_total, 5);
  assert.equal(dashboard.payment_summary.outstanding_amount, 107350);

  // -----------------------------------------------------------------------
  step("Customer drawer: revisit the retained follow-up, delete it, then delete the customer");
  await cdp.evaluate("document.querySelector('a[data-route=\"customers\"]').click(); true");
  await waitFor("!!document.querySelector('.customer-grid')", "customers page after order deletion");
  assert.equal(await cdp.evaluate("document.querySelectorAll('.customer-card').length"), 7);
  assert.ok(await cdp.evaluate(`__e2e.find('.customer-card', ${js(customerName)}) !== null`));
  await cdp.evaluate(`__e2e.find('.customer-card', ${js(customerName)}).querySelector('[data-action="open-customer-detail"]').click(); true`);
  await waitFor("!!document.querySelector('.detail-drawer') && document.querySelector('.detail-drawer').innerText.includes('E2E 更新需求')", "new customer profile drawer");
  let profileText = await cdp.evaluate("document.querySelector('.detail-drawer').innerText");
  assert.match(profileText, /E2E 更新需求：环保旅行杯需通过 FDA 与 LFGB 检测/);
  assert.match(profileText, /订单总数\s*0 笔/);
  assert.match(profileText, /待跟进\s*0 项/);
  await cdp.evaluate("__e2e.click('.drawer-tab[data-tab=\"followups\"]'); true");
  await waitFor("document.querySelector('.drawer-tab.active')?.dataset.tab === 'followups' && document.querySelector('.detail-drawer').innerText.includes('WhatsApp 确认杯盖全检已完成')", "customer followup tab after order deletion");
  profileText = await cdp.evaluate("document.querySelector('.detail-drawer').innerText");
  assert.ok(profileText.includes(followupContent));
  assert.ok(profileText.includes(followupTodo));
  assert.match(profileText, /已完成/);
  await shot("14-customer-followup-retained.png");
  await cdp.evaluate("__e2e.click('.followup-card [data-action=\"delete-followup\"]'); true");
  await waitFor("!!document.querySelector('[role=\"alertdialog\"]')", "delete followup confirmation");
  assert.match(await cdp.evaluate("document.querySelector('[role=\"alertdialog\"]').innerText"), /无法恢复/);
  await cdp.evaluate("__e2e.click('[data-action=\"confirm-accept\"]'); true");
  await waitFor("document.querySelector('.detail-drawer') && document.querySelector('.detail-drawer').innerText.includes('还没有跟进记录')", "followup removed; empty state shown");
  await waitForApi("followup deleted", async () => (await api(`/api/followups?customer_id=${customerId}`)).items.length === 0);
  assert.equal((await api("/api/customers")).items.length, 7, "customer still exists before its deletion");

  await cdp.evaluate("__e2e.click('.drawer-head [data-action=\"delete-customer\"]'); true");
  await waitFor("!!document.querySelector('[role=\"alertdialog\"]')", "delete customer confirmation");
  const deleteCustomerPrompt = await cdp.evaluate("document.querySelector('[role=\"alertdialog\"]').innerText");
  assert.match(deleteCustomerPrompt, /删除客户档案/);
  assert.ok(deleteCustomerPrompt.includes(customerName));
  await cdp.evaluate("__e2e.click('[data-action=\"confirm-accept\"]'); true");
  await waitFor("!document.querySelector('.detail-drawer') && !document.querySelector('[role=\"alertdialog\"]')", "customer drawer closed after deletion");
  await waitFor("document.querySelectorAll('.customer-card').length === 6", "customer list back to 6");
  assert.equal((await api("/api/customers")).items.length, 6);
  assert.equal(await cdp.evaluate(`__e2e.find('.customer-card', ${js(customerName)}) === null`), true);
  dashboard = await api("/api/dashboard");
  assert.equal(dashboard.stats.active_orders, 8);
  assert.equal(dashboard.stats.completed_orders, 1);
  assert.equal(dashboard.stats.total_orders, 9);
  assert.equal(dashboard.stats.active_amount, 189920);
  assert.equal(dashboard.stats.alert_total, 5);
  assert.equal(dashboard.payment_summary.outstanding_amount, 107350);
  assert.deepEqual((await api("/api/exceptions")).summary, { total: 5, open: 3, resolved: 2, high_open: 2 });

  // -----------------------------------------------------------------------
  step("Mail Lab: overview with 8 zero-basis scenarios and saved progress");
  await cdp.evaluate("document.querySelector('a[data-route=\"practice\"]').click(); true");
  await waitFor("document.querySelector('#crumbCurrent')?.textContent === '邮件实训' && !!document.querySelector('.mail-hero') && document.querySelectorAll('.mail-scenario-card').length === 8", "Mail Lab overview");
  let practiceOverviewText = await cdp.evaluate("document.querySelector('.mail-hero').innerText");
  assert.match(practiceOverviewText, /0\s*\/\s*8/);
  assert.match(practiceOverviewText, /完成带写|完成第一封/);
  assert.match(await cdp.evaluate("document.querySelector('.mail-scenario-card').innerText"), /回复德国客户询盘并报价/);
  await shot("17-mail-lab-overview.png", { fullPage: true });

  step("Mail Lab stage 1: coach walks through the model email step by step");
  await cdp.evaluate("__e2e.click('.mail-scenario-card [data-action=\"practice-open\"][data-key=\"inquiry_quote\"]'); true");
  await waitFor("!!document.querySelector('.guide-grid') && document.querySelectorAll('.email-chunk').length === 1", "guide first step");
  assert.ok(await cdp.evaluate("document.querySelector('.email-chunk.is-latest').innerText.toLowerCase().includes('subject') && document.querySelector('.email-chunk.is-latest').innerText.includes('Quotation for 6-Piece Bamboo Fiber Storage Box Set')"));
  assert.match(await cdp.evaluate("document.querySelector('.coach-panel').innerText"), /主题：产品 \+ 报价，一眼看懂/);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.coach-phrase').length >= 1 && document.querySelectorAll('.coach-progress i').length === 7"), true);
  assert.ok(await cdp.evaluate("document.querySelector('[data-action=\"practice-guide-prev\"]').disabled"));
  for (let count = 2; count <= 7; count += 1) {
    await cdp.evaluate("__e2e.click('[data-action=\"practice-guide-next\"]'); true");
    await waitFor(`document.querySelectorAll('.email-chunk').length === ${count}`, `guide reveals step ${count}`);
  }
  const finalGuide = await cdp.evaluate("document.querySelector('.guide-grid').innerText");
  assert.ok(finalGuide.includes("Best regards,") && finalGuide.includes("FSC-certified paper boxes with your logo"));
  assert.ok(await cdp.evaluate("!!document.querySelector('[data-action=\"practice-guide-finish\"]')"));
  let guideProgress = (await api("/api/practice/inquiry_quote")).progress;
  assert.equal(guideProgress.guided_done, false);
  assert.equal(guideProgress.guide_step, 6);
  await shot("18-mail-lab-guided-walkthrough.png");
  await cdp.evaluate("__e2e.click('[data-action=\"practice-guide-finish\"]'); true");
  await waitFor("!!document.querySelector('.fill-grid') && document.querySelectorAll('.fill-input').length === 7", "fill stage after finishing guide");
  await waitFor("document.body.innerText.includes('带写完成')", "guide completion toast");
  guideProgress = (await api("/api/practice/inquiry_quote")).progress;
  assert.equal(guideProgress.guided_done, true);
  assert.equal(guideProgress.fill_done, false);
  assert.equal(guideProgress.next_stage, "fill");
  await waitFor("document.querySelector('.mail-hero') === null && document.querySelector('.practice-path-step.is-active')?.dataset.stage === 'fill'", "path highlights fill stage");
  const fillStageText = await cdp.evaluate("document.querySelector('.fill-aside').innerText");
  assert.match(fillStageText, /填空提示/);
  assert.match(fillStageText, /感谢客户询盘的礼貌开头/);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.fill-hints li').length"), 7);
  await shot("19-mail-lab-fill-start.png");

  step("Mail Lab stage 2: fill blanks, receive targeted retry feedback, then pass with accepted variants");
  const fillAnswers = {
    b1: "Thank you for your inquiry",
    b2: "USD 9.50 per set",
    b3: "FOB Ningbo",
    b4: "25 days",
    b5: "30% T/T deposit",
    b6: "valid until",
    b7: "destination port",
  };
  for (const [id, value] of Object.entries(fillAnswers)) {
    await cdp.evaluate(`__e2e.set('#fill-${id}', ${js(value)}); true`);
  }
  await cdp.evaluate("__e2e.click('[data-action=\"practice-check-fill\"]'); true");
  await waitFor("!!document.querySelector('.fill-result-banner.retry')", "fill retry feedback");
  const retryBanner = await cdp.evaluate("document.querySelector('.fill-result-banner.retry').innerText");
  assert.match(retryBanner, /答对 6 \/ 7 个/);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.fill-input.is-wrong').length"), 1);
  assert.ok(await cdp.evaluate("document.querySelector('#fill-b4').classList.contains('is-wrong')"));
  assert.equal(await cdp.evaluate("document.querySelectorAll('.fill-input.is-correct').length"), 6);
  let fillProgress = (await api("/api/practice/inquiry_quote")).progress;
  assert.equal(fillProgress.fill_done, false);
  assert.equal(fillProgress.fill_attempts, 1);
  assert.equal(fillProgress.fill_results.b4, false);
  await shot("20-mail-lab-fill-retry.png");
  await cdp.evaluate("__e2e.set('#fill-b4', '25 to 30 days'); __e2e.set('#fill-b1', 'thank you for your enquiry'); __e2e.set('#fill-b2', '$9.50 per set'); __e2e.set('#fill-b3', 'FOB, Ningbo'); __e2e.set('#fill-b5', '30% T/T deposit'); __e2e.set('#fill-b6', 'valid through'); __e2e.set('#fill-b7', 'port of destination'); true");
  await cdp.evaluate("__e2e.click('[data-action=\"practice-check-fill\"]'); true");
  await waitFor("!!document.querySelector('.fill-result-banner.success')", "fill all correct banner");
  assert.match(await cdp.evaluate("document.querySelector('.fill-result-banner.success').innerText"), /填词全部正确/);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.fill-input.is-correct').length"), 7);
  assert.equal(await cdp.evaluate("document.querySelectorAll('.fill-input:disabled').length"), 7);
  assert.ok(await cdp.evaluate("!!document.querySelector('.fill-paper-actions [data-action=\"practice-set-stage\"][data-stage=\"write\"]')"));
  fillProgress = (await api("/api/practice/inquiry_quote")).progress;
  assert.equal(fillProgress.fill_done, true);
  assert.equal(fillProgress.fill_attempts, 2);
  assert.equal(fillProgress.next_stage, "write");
  await waitFor("document.body.innerText.includes('填词全部正确，已解锁独立写作')", "fill success toast");
  await shot("21-mail-lab-fill-complete.png");

  step("Mail Lab stage 3: independent writing, autosave draft, weak first attempt and a revised version");
  await cdp.evaluate("__e2e.click('.fill-paper-actions [data-action=\"practice-set-stage\"][data-stage=\"write\"]'); true");
  await waitFor("!!document.querySelector('#practiceSubject') && !!document.querySelector('#practiceBody')", "writing editor opens");
  assert.equal(await cdp.evaluate("document.querySelector('#practiceSubject').value"), "");
  assert.equal(await cdp.evaluate("document.querySelector('#practiceBody').value"), "");
  assert.equal(await cdp.evaluate("document.querySelector('.reference-email-card') === null && !document.querySelector('.write-grid').innerText.includes('Model Email')"), true);
  await shot("22-mail-lab-independent-writing.png");
  const practiceDetail = await api("/api/practice/inquiry_quote");
  const weakSubject = "Question";
  const weakBody = "Dear Ms. Weber,\n\nPlease kindly send me your best price asap. We are interested in the boxes.\n\nThanks";
  await cdp.evaluate(`__e2e.set('#practiceSubject', ${js(weakSubject)}); __e2e.set('#practiceBody', ${js(weakBody)}); true`);
  await waitFor("document.querySelector('#practiceSaveIndicator')?.innerText.includes('草稿已保存')", "draft autosaved");
  let savedDraft = (await api("/api/practice/inquiry_quote")).progress;
  assert.equal(savedDraft.draft_subject, weakSubject);
  assert.equal(savedDraft.draft_body, weakBody);
  await cdp.evaluate("__e2e.click('.write-submit-btn'); true");
  await waitFor("!!document.querySelector('#writingFeedback') && document.querySelector('.feedback-meta-row')?.innerText.includes('第 1 稿')", "first diagnostic report");
  const weakReport = await cdp.evaluate("({score:Number(document.querySelector('.score-ring strong').textContent), text:document.querySelector('#writingFeedback').innerText, fails:document.querySelectorAll('.diag-check-group li.is-fail').length, suggestions:document.querySelectorAll('.diag-suggestions li').length})");
  assert.ok(weakReport.score < 60, `weak report should be low: ${weakReport.score}`);
  assert.ok(weakReport.fails >= 6 && weakReport.suggestions >= 6);
  assert.match(weakReport.text, /优先改进建议/);
  assert.match(weakReport.text, /任务完成/);
  let writingProgress = (await api("/api/practice/inquiry_quote")).progress;
  assert.equal(writingProgress.submission_count, 1);
  assert.equal(writingProgress.latest_feedback.score, weakReport.score);
  await shot("23-mail-lab-feedback-first-draft.png");

  await cdp.evaluate(`__e2e.set('#practiceSubject', ${js(practiceDetail.model_subject)}); __e2e.set('#practiceBody', ${js(practiceDetail.model_body)}); true`);
  await waitFor("document.querySelector('#practiceWordCount')?.textContent.trim() === '135 词' && document.querySelector('#practiceWordTarget')?.classList.contains('is-ok')", "live word count updates");
  await waitFor("document.querySelector('#practiceSaveIndicator')?.innerText.includes('草稿已保存')", "revised draft autosaved");
  await sleep(760);
  await cdp.evaluate("__e2e.click('.write-submit-btn'); true");
  await waitFor("document.querySelector('.feedback-meta-row')?.innerText.includes('第 2 稿') && document.querySelector('.score-ring strong')?.textContent.trim() === '100'", "second diagnostic report with full score");
  const strongReport = await cdp.evaluate("({score:Number(document.querySelector('.score-ring strong').textContent), text:document.querySelector('#writingFeedback').innerText, passes:document.querySelectorAll('.diag-check-group li.is-pass').length, fails:document.querySelectorAll('.diag-check-group li.is-fail').length, history:document.querySelectorAll('.history-pill').length})");
  assert.equal(strongReport.score, 100);
  assert.ok(strongReport.passes >= 20 && strongReport.fails === 0);
  assert.equal(strongReport.history, 2);
  assert.match(strongReport.text, /所有检查项均已通过|最佳 100 分/);
  assert.match(strongReport.text, /离线规则诊断/);
  writingProgress = (await api("/api/practice/inquiry_quote")).progress;
  assert.equal(writingProgress.submission_count, 2);
  assert.equal(writingProgress.best_score, 100);
  assert.equal(writingProgress.completed, true);
  assert.deepEqual(writingProgress.submissions.map((s) => s.score), [100, weakReport.score]);
  await waitFor("document.querySelector('#navAlertBadge')?.textContent === '5'", "business data untouched by practice");
  await shot("24-mail-lab-feedback-revised.png");

  step("Mail Lab: reveal reference only after submission and show revision progress");
  await cdp.evaluate("__e2e.click('[data-action=\"practice-toggle-reference\"]'); true");
  await waitFor("!!document.querySelector('.reference-email-card') && document.querySelector('.reference-email-card').innerText.includes('Quotation for 6-Piece Bamboo Fiber Storage Box Set')", "reference email revealed after attempts");
  assert.ok(await cdp.evaluate("document.querySelector('[data-action=\"practice-toggle-reference\"]').innerText.includes('收起参考范文')"));
  await sleep(650);
  await shot("25-mail-lab-reference-email.png");
  await cdp.evaluate("__e2e.click('.practice-back'); true");
  await waitFor("!!document.querySelector('.mail-hero') && document.querySelector('.mail-scenario-card.is-completed') !== null", "overview reflects completed scenario");
  const completedCard = await cdp.evaluate("document.querySelector('.mail-scenario-card.is-completed').innerText");
  assert.match(completedCard, /回复德国客户询盘并报价/);
  assert.match(completedCard, /最佳 100 分/);
  assert.match(completedCard, /三步已完成/);
  assert.match(completedCard, /再写一稿/);
  const heroAfter = await cdp.evaluate("document.querySelector('.mail-hero').innerText");
  assert.match(heroAfter, /1\s*\/\s*8/);
  assert.match(heroAfter, /平均最佳诊断分\s*100/);
  let overviewNow = await api("/api/practice");
  assert.equal(overviewNow.stats.completed_scenarios, 1);
  assert.equal(overviewNow.stats.total_submissions, 2);
  assert.equal(overviewNow.stats.average_best_score, 100);
  await shot("26-mail-lab-progress.png", { fullPage: true });

  step("Mail Lab: browser reload restores completed status, draft and latest diagnostic report");
  await cdp.send("Page.reload", { ignoreCache: true });
  await waitFor("document.readyState === 'complete' && document.querySelector('#crumbCurrent')?.textContent === '邮件实训' && !!document.querySelector('.mail-hero')", "Mail Lab overview after reload");
  await cdp.evaluate(PAGE_HELPERS);
  await waitFor("document.querySelector('.mail-scenario-card.is-completed')?.innerText.includes('三步已完成')", "reloaded progress persists");
  await cdp.evaluate("__e2e.click('.mail-scenario-card [data-action=\"practice-open\"][data-key=\"inquiry_quote\"]'); true");
  await waitFor("!!document.querySelector('#practiceSubject') && !!document.querySelector('#writingFeedback')", "completed writing stage restored");
  assert.equal(await cdp.evaluate("document.querySelector('#practiceSubject').value"), practiceDetail.model_subject);
  assert.ok((await cdp.evaluate("document.querySelector('#practiceBody').value")).includes("Thank you for your inquiry"));
  assert.equal(await cdp.evaluate("document.querySelector('.score-ring strong').textContent.trim()"), "100");
  assert.equal(await cdp.evaluate("document.querySelectorAll('.history-pill').length"), 2);
  assert.equal(await cdp.evaluate("document.querySelector('.practice-path-step[data-stage=\"fill\"]').classList.contains('is-done')"), true);
  await cdp.evaluate("__e2e.click('.practice-back'); true");
  await waitFor("!!document.querySelector('.mail-hero')", "back to overview after persistence check");

  // -----------------------------------------------------------------------
  step("Responsive sanity at 390 × 844: every view fits the mobile viewport and navigation works");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true, screenWidth: 390, screenHeight: 844 });
  await cdp.evaluate("window.scrollTo(0, 0); true");
  // Switch the orders view back to a clean active list for mobile review.
  await cdp.evaluate("window.location.hash = '#/orders'; true");
  await waitFor("!!document.querySelector('#ordersList')", "orders page for mobile setup");
  if (await cdp.evaluate("!!document.querySelector('[data-action=\"set-view\"][data-value=\"list\"]')")) {
    await cdp.evaluate("__e2e.click('[data-action=\"set-view\"][data-value=\"list\"]'); true");
  }
  if (await cdp.evaluate("!!document.querySelector('[data-action=\"set-filter\"][data-key=\"ordersStatus\"][data-value=\"active\"]')")) {
    await cdp.evaluate("__e2e.click('[data-action=\"set-filter\"][data-key=\"ordersStatus\"][data-value=\"active\"]'); true");
  }
  const mobileRoutes = [
    ["dashboard", "#/dashboard", ".kpi-grid"],
    ["customers", "#/customers", ".customer-grid"],
    ["orders", "#/orders", ".order-table-card"],
    ["alerts", "#/alerts", ".alert-list-card"],
    ["payments", "#/payments", ".payment-table"],
    ["logistics", "#/logistics", ".logistics-table"],
    ["exceptions", "#/exceptions", ".exceptions-list"],
    ["practice", "#/practice", ".mail-hero"],
  ];
  const mobileReport = [];
  for (const [name, hash, ready] of mobileRoutes) {
    await cdp.evaluate(`window.location.hash = ${js(hash)}; true`);
    await waitFor(`!!document.querySelector(${js(ready)})`, `mobile ${name} view`);
    await sleep(250);
    const metrics = await cdp.evaluate(`(() => {
      const vw = window.innerWidth;
      const offenders = [...document.querySelectorAll('body *')].filter((el) => {
        if (el.closest('.sidebar') || el.closest('.table-wrap') || el.closest('.kanban-wrap') || el.closest('.pipeline-stages') || el.closest('.practice-path')) return false;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return false;
        const style = getComputedStyle(el);
        if (style.position === 'fixed' || style.visibility === 'hidden') return false;
        return r.right > vw + 1 || r.left < -1;
      }).slice(0, 6).map((el) => el.tagName.toLowerCase() + '.' + String(el.className).split(' ').join('.') + ' [' + Math.round(el.getBoundingClientRect().left) + ',' + Math.round(el.getBoundingClientRect().right) + ']');
      return { innerWidth: vw, scrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, offenders };
    })()`);
    mobileReport.push({ name, ...metrics });
    assert.ok(metrics.scrollWidth <= metrics.innerWidth + 1, `${name} page should not overflow horizontally: ${JSON.stringify(metrics)}`);
    if (["dashboard", "orders", "customers", "practice"].includes(name)) await shot(`15-mobile-${name}.png`);
  }
  console.log("   mobile layout:", JSON.stringify(mobileReport.map((m) => ({ view: m.name, scrollWidth: m.scrollWidth, viewport: m.innerWidth, offenders: m.offenders.length }))));
  assert.ok(mobileReport.every((m) => m.offenders.length === 0), `mobile overflow offenders: ${JSON.stringify(mobileReport.filter((m) => m.offenders.length))}`);

  // Mobile Mail Lab workspace: every learning stage and the diagnostic report must fit.
  const measureMobilePractice = async (label) => {
    await sleep(300);
    const metrics = await cdp.evaluate(`(() => {
      const vw = window.innerWidth;
      const offenders = [...document.querySelectorAll('body *')].filter((el) => {
        if (el.closest('.sidebar') || el.closest('.practice-path') || el.closest('.toast-stack')) return false;
        const r = el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0) return false;
        const style = getComputedStyle(el);
        if (style.position === 'fixed' || style.visibility === 'hidden') return false;
        return r.right > vw + 1 || r.left < -1;
      }).slice(0, 8).map((el) => el.tagName.toLowerCase() + '.' + String(el.className).split(' ').join('.') + ' [' + Math.round(el.getBoundingClientRect().left) + ',' + Math.round(el.getBoundingClientRect().right) + ']');
      return { innerWidth: vw, scrollWidth: document.documentElement.scrollWidth, offenders };
    })()`);
    assert.ok(metrics.scrollWidth <= metrics.innerWidth + 1, `mobile practice ${label} overflows horizontally: ${JSON.stringify(metrics)}`);
    assert.deepEqual(metrics.offenders, [], `mobile practice ${label} overflowing elements`);
    return metrics;
  };
  await cdp.evaluate("window.scrollTo(0, 0); __e2e.click('.mail-scenario-card [data-action=\"practice-open\"][data-key=\"inquiry_quote\"]'); true");
  await waitFor("!!document.querySelector('#practiceBody') && !!document.querySelector('#writingFeedback')", "mobile writing workspace restored");
  let mobilePracticeMetrics = await measureMobilePractice("writing");
  console.log("   mobile practice writing:", JSON.stringify(mobilePracticeMetrics));
  await shot("15-mobile-practice-writing.png");
  await cdp.evaluate("window.scrollTo(0, 0); __e2e.click('.practice-path-step[data-stage=\"guide\"]'); true");
  await waitFor("!!document.querySelector('.guide-grid')", "mobile guided stage");
  mobilePracticeMetrics = await measureMobilePractice("guided walkthrough");
  console.log("   mobile practice guide:", JSON.stringify(mobilePracticeMetrics));
  await shot("15-mobile-practice-guide.png");
  await cdp.evaluate("window.scrollTo(0, 0); __e2e.click('.practice-path-step[data-stage=\"fill\"]'); true");
  await waitFor("!!document.querySelector('.fill-grid')", "mobile fill stage");
  mobilePracticeMetrics = await measureMobilePractice("fill blanks");
  console.log("   mobile practice fill:", JSON.stringify(mobilePracticeMetrics));
  await shot("15-mobile-practice-fill.png");
  await cdp.evaluate("__e2e.click('.practice-back'); true");
  await waitFor("!!document.querySelector('.mail-hero')", "mobile practice back to overview");

  await cdp.evaluate("window.location.hash = '#/dashboard'; true");
  await waitFor("!!document.querySelector('.kpi-grid')", "mobile dashboard for navigation check");
  await cdp.evaluate("__e2e.click('#menuBtn'); true");
  await waitFor("document.body.classList.contains('sidebar-open')", "mobile sidebar opens");
  await sleep(420);
  const sidebarVisible = await cdp.evaluate("(() => { const r = document.querySelector('#sidebar').getBoundingClientRect(); return r.left >= -1 && r.right > 100; })()");
  assert.ok(sidebarVisible, "mobile sidebar should slide into view");
  await shot("16-mobile-navigation.png");
  await cdp.evaluate("__e2e.click('#sidebarOverlay'); true");
  await waitFor("!document.body.classList.contains('sidebar-open')", "mobile sidebar closes via overlay");
  await cdp.send("Emulation.setDeviceMetricsOverride", { width: 1440, height: 1050, deviceScaleFactor: 1, mobile: false });
  await sleep(180);

  // -----------------------------------------------------------------------
  step("Final sanity: no uncaught browser errors and no unexpected console errors");
  assert.deepEqual(cdp.pageErrors, [], "uncaught page errors");
  assert.deepEqual(cdp.consoleErrors, [], "console errors");
  assert.ok(await cdp.evaluate("!!document.querySelector('.kpi-grid') && document.querySelectorAll('.nav-item').length === 8"));
  console.log(`\nUI state restored to seeded shape. Artifacts (${artifactCounter}) saved in ${ARTIFACTS}`);
}

// ---------------------------------------------------------------------------
// Entry point & cleanup
// ---------------------------------------------------------------------------
try {
  await run();
  // If the run returns without an assertion about console errors, surface them.
  if (cdp && (cdp.pageErrors.length || cdp.consoleErrors.length)) {
    throw new Error(`Browser errors detected:\n${[...cdp.pageErrors, ...cdp.consoleErrors].join("\n")}`);
  }
  console.log(`\n✅ E2E passed ${steps.length} sections.`);
} catch (err) {
  console.error("\n❌ E2E FAILED");
  console.error(err.stack || String(err));
  if (cdp && (cdp.pageErrors.length || cdp.consoleErrors.length)) {
    console.error("Browser errors:", JSON.stringify({ pageErrors: cdp.pageErrors, consoleErrors: cdp.consoleErrors }, null, 2));
  }
  process.exitCode = 1;
} finally {
  try {
    if (cdp) await Promise.race([cdp.send("Browser.close"), sleep(800)]);
  } catch (_err) { /* ignore */ }
  try { if (cdp) cdp.socket.close(); } catch (_err) { /* ignore */ }
  await sleep(350);
  try { if (edgeProc && !edgeProc.killed) edgeProc.kill(); } catch (_err) { /* ignore */ }
  try { if (serverProc && !serverProc.killed) serverProc.kill(); } catch (_err) { /* ignore */ }
  await sleep(250);
  if (!process.env.E2E_KEEP_TMP) {
    try { fs.rmSync(TMP, { recursive: true, force: true, maxRetries: 3, retryDelay: 120 }); } catch (_err) { /* ignore */ }
  }
}
