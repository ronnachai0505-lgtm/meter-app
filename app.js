(() => {
const C = window.APP_CONFIG, METERS = C.METERS, API = C.API;
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const ls = { get: k => { try { return localStorage.getItem(k) || ""; } catch (e) { return window["__" + k] || ""; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { window["__" + k] = v; } }, del: k => { try { localStorage.removeItem(k); } catch (e) { window["__" + k] = ""; } } };
const IC = {
  camera: '<path d="M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.706.706l3.588 3.588A2.4 2.4 0 0 1 20 8v6"/><path d="M14 2v5a1 1 0 0 0 1 1h5"/><path d="m14 20 2 2 4-4"/>',
  check: '<circle cx="12" cy="12" r="10"/><path d="m16 9-5.5 5.5L8 12"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><path d="M16 3.128a4 4 0 0 1 0 7.744"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><circle cx="9" cy="7" r="4"/>',
  out: '<path d="m16 17 5-5-5-5"/><path d="M21 12H9"/><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>',
  trash: '<path d="M10 11v6"/><path d="M14 11v6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M3 6h18"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  warn: '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  up: '<path d="M12 13v8"/><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="m8 17 4-4 4 4"/>',
  home: '<path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  sheet: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 9v12"/><path d="M15 9v12"/>',
  cr: '<path d="m9 18 6-6-6-6"/>', cl: '<path d="m15 18-6-6 6-6"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  moon: '<path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401"/>',
  clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
  mon: '<rect width="20" height="14" x="2" y="3" rx="2"/><path d="M8 21h8"/><path d="M12 17v4"/>',
  dl: '<path d="M12 15V3"/><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/>',
  cd: '<path d="m6 9 6 6 6-6"/>',
  gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>'
};
const ic = (n, c) => `<svg class="ic ${c || ""}" viewBox="0 0 24 24">${IC[n]}</svg>`;
const THEMES = ["auto", "light", "dark"], TN = { auto: "อัตโนมัติ (ตามเวลา)", light: "สว่าง", dark: "มืด" }, TI = { auto: "clock", light: "sun", dark: "moon" };
let theme = ls.get("mtheme") || "auto";
const isNight = () => { const h = new Date().getHours(); return h >= 18 || h < 6; };
const isDark = () => theme === "dark" || (theme === "auto" && isNight());
function applyTheme() {
  document.documentElement.setAttribute("data-theme", isDark() ? "dark" : "light");
  let m = document.querySelector('meta[name=theme-color]'); if (m) m.content = isDark() ? "#1F2631" : "#F7F9FB";
}
setInterval(() => { if (theme === "auto") applyTheme(); }, 60000);
document.addEventListener("visibilitychange", () => { if (!document.hidden && theme === "auto") applyTheme(); });
const langBtn = () => `<button class="tbtn" id="lng" title="Language" aria-label="Language" aria-haspopup="true">${ic("globe")}</button>`;
const themeBtn = () => `<button class="tbtn" id="thm" title="ธีม: ${TN[theme]}">${ic(TI[theme])}</button>`;
function closeLm() { const m = $("#lm"); if (m) m.remove(); }
function openLm(btn) {
  if ($("#lm")) { closeLm(); return; }
  const r = btn.getBoundingClientRect(), m = document.createElement("div"); m.id = "lm"; m.setAttribute("translate", "no");
  m.style.top = (r.bottom + 8) + "px"; m.style.right = Math.max(10, innerWidth - r.right) + "px";
  m.innerHTML = I18N.LANGS.map(l => `<button data-l="${l.id}" class="${l.id === I18N.lang ? "on" : ""}"><span>${l.name}</span>${l.id === I18N.lang ? ic("check", "s") : ""}</button>`).join("");
  m.onclick = e => { const b = e.target.closest("button"); if (!b) return; I18N.set(b.dataset.l); closeLm(); };
  document.body.appendChild(m);
}
document.addEventListener("click", e => { if (!e.target.closest("#lm") && !e.target.closest("#lng")) closeLm(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeLm(); });
function wireTheme() { const lg = $("#lng"); if (lg) lg.onclick = () => openLm(lg); const b = $("#thm"); if (b) b.onclick = () => { theme = THEMES[(THEMES.indexOf(theme) + 1) % 3]; ls.set("mtheme", theme === "auto" ? "" : theme); applyTheme(); toast("ธีม: " + TN[theme]); const n = $("#thm"); if (n) { n.outerHTML = themeBtn(); wireTheme(); } }; }
applyTheme();
let wk = { online: true }, tok = ls.get("mtok"), me = null, items = [], last = {}, img = {}, tab = "home", pollT = null, saving = false;
const mById = id => METERS.find(m => m.id === id);
const today = () => new Date(Date.now() + 7 * 36e5).toISOString().slice(0, 10);
let tt; const toast = (t, bad) => { const e = $("#toast"); e.textContent = t; e.className = "toast" + (bad ? " bad" : ""); e.hidden = false; clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 3200); };

/* คำขอ "อ่านอย่างเดียว" ที่เหมือนกันและยังไม่ตอบ ใช้คำตอบร่วมกัน (กันยิงซ้ำเมื่อโหลดล่วงหน้า); คำสั่งที่แก้ข้อมูลล้างคิวนี้ */
const READS = ["summary", "month", "last", "tx_list", "tx_s_list", "users"], inflight = new Map();
function api(action, body) {
  if (!READS.includes(action)) { if (action !== "list" && action !== "init") inflight.clear(); return apiRaw(action, body); }
  const k = tok + action + JSON.stringify(body || {});
  if (!inflight.has(k)) { const p = apiRaw(action, body).finally(() => { if (inflight.get(k) === p) inflight.delete(k); }); inflight.set(k, p); }
  return inflight.get(k).then(j => JSON.parse(JSON.stringify(j)));
}
/* โหลดข้อมูลภาษีของเดือนนี้ไว้ล่วงหน้า ครั้งเดียวต่อการเข้าสู่ระบบ → กดเมนูแล้วเห็นทันที */
let prefetched = "";
function prefetch() {
  if (!me || !hasTx() || prefetched === tok) return; prefetched = tok;
  taxMonths(); Promise.all([txLoad(), sxLoad()]).then(badge);
}
addEventListener("beforeunload", e => { if (uploading || txBusy || sxBusy) { e.preventDefault(); e.returnValue = ""; } });   // กันปิด/รีเฟรชระหว่างส่งไฟล์
/* ช่องวันที่/เดือนทุกหน้า: กดตรงไหนของช่องก็เปิดปฏิทิน ไม่ต้องเล็งไอคอน */
addEventListener("click", e => { const i = e.target; if (i.matches && i.matches('input[type="date"],input[type="month"]') && !i.disabled && !i.readOnly && i.showPicker) try { i.showPicker(); } catch (x) {} });
async function apiRaw(action, body) {
  let r;
  try { r = await fetch(C.API, { method: "POST", body: JSON.stringify(Object.assign({ action, token: tok }, body || {})) }); }
  catch (e) { throw new Error("ต่อเน็ตไม่ได้"); }
  if (action === "confirm" || action === "confirmAll" || action === "setReadings") homeCnt.t = 0;
  let j; try { j = await r.json(); } catch (e) { throw new Error("เซิร์ฟเวอร์ตอบผิดรูปแบบ"); }
  if (!j.ok) { if (String(j.error).indexOf("auth:") === 0) logout(); throw new Error(j.error || "ผิดพลาด"); }
  return j;
}
function logout() { tok = ""; listSig = ""; txReset(); ls.del("mtok"); ls.del("msnap"); ls.del("mthumb"); me = null; clearTimeout(pollT); render(); }

/* ---------- เข้าสู่ระบบ ---------- */
function setBg(on) {
  document.body.classList.toggle("authpg", on); const b = $("#bg"); if (!b) return;
  if (!on) { b.innerHTML = ""; b.dataset.on = ""; return; }
  if (b.dataset.on) return; b.dataset.on = "1"; b.innerHTML = SCENE_LOGIN;
}
function loginView(mode) {
  setBg(true);
  $("#app").innerHTML = `<div class="login"><div class="lt">${langBtn()}${themeBtn()}</div><div class="logo"><img src="logo-app.png" alt="ChaCha"></div>
  <h1 class="appname" translate="no"><span>ChaCha <b>APP</b></span><small class="by">by Ronnachai</small></h1><svg class="wave" viewBox="0 0 150 12"><path d="M2 6 Q 14 -2 26 6 T 50 6 T 74 6 T 98 6 T 122 6 T 148 6"/></svg>
  <div class="sub">${mode === "in" ? "เข้าสู่ระบบ" : "สมัครใช้งาน"}</div>
  <form class="lcard" action="#" autocomplete="on" novalidate>
  <label class="f">รหัสพนักงาน</label><input class="in" id="u" name="username" autocapitalize="characters" autocomplete="username" placeholder="เช่น CH-1232 (พิมพ์ขีดกลาง - ได้)">
  ${mode === "up" ? '<label class="f">ชื่อที่แสดง</label><input class="in" id="n" placeholder="ชื่อ-สกุล (แสดงในรายการ)">' : ""}
  <label class="f">รหัสผ่าน</label><div class="pw"><input class="in" id="p" name="password" type="password" autocomplete="${mode === "in" ? "current-password" : "new-password"}" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="อย่างน้อย 6 ตัว"><button type="button" id="sh">แสดง</button></div>
  ${mode === "up" ? '<label class="f">ยืนยันรหัสผ่านอีกครั้ง</label><input class="in" id="p2" type="password" autocomplete="new-password" autocapitalize="none" autocorrect="off" spellcheck="false" placeholder="พิมพ์รหัสผ่านเดิมซ้ำ">' : ""}
  <div class="err" id="e"></div><button type="submit" class="btn" id="go">${mode === "in" ? "เข้าสู่ระบบ" : "สมัคร"}</button></form>
  <button class="link" id="sw">${mode === "in" ? "ยังไม่มีบัญชี? สมัครใช้งาน" : "มีบัญชีแล้ว? เข้าสู่ระบบ"}</button></div>`;
  wireTheme();
  $("#sw").onclick = () => loginView(mode === "in" ? "up" : "in");
  $("#sh").onclick = () => { const p = $("#p"); p.type = p.type === "password" ? "text" : "password"; $("#sh").textContent = p.type === "password" ? "แสดง" : "ซ่อน"; };
  const err = (t, g) => { const e = $("#e"); e.textContent = t; e.className = "err" + (g ? " good" : ""); };
  $("#go").onclick = async () => {
    const b = $("#go"); b.disabled = true; err("");
    try {
      if (mode === "in") { const j = await api("login", { user: nu($("#u").value), pass: $("#p").value.trim() }); tok = j.token; ls.set("mtok", tok); applyInit(j); render(); }
      else {
        const pw = $("#p").value.trim();
        if (pw.length < 6) throw new Error("รหัสผ่านอย่างน้อย 6 ตัว");
        if (pw !== $("#p2").value.trim()) throw new Error("รหัสผ่านสองช่องไม่ตรงกัน พิมพ์ใหม่อีกครั้ง (กดปุ่ม \"แสดง\" เพื่อตรวจ)");
        const id = nu($("#u").value), j = await api("register", { user: id, pass: pw, name: $("#n").value });
        if (j.pending) { $(".lcard").innerHTML = `<div class="okcard"><div class="okic">${ic("users")}</div><h3>สมัครสำเร็จแล้ว</h3><p>รหัสพนักงาน <b>${esc(id)}</b></p><p>ตอนนี้<b>ยังเข้าสู่ระบบไม่ได้</b> จนกว่าหัวหน้าหรือผู้ดูแลจะกดอนุมัติบัญชี</p><p class="hint">แจ้งหัวหน้า/ผู้ดูแลให้อนุมัติ แล้วกลับมาเข้าสู่ระบบด้วยรหัสพนักงานและรหัสผ่านที่ตั้งไว้</p><button class="btn" id="bk">กลับไปหน้าเข้าสู่ระบบ</button></div>`; $("#bk").onclick = () => loginView("in"); return; }
        err("สมัครแล้ว คุณเป็นผู้ดูแล เข้าสู่ระบบได้เลย", true); setTimeout(() => loginView("in"), 900);
      }
    } catch (e) { err(e.message); }
    b.disabled = false;
  };
  $(".lcard").onsubmit = e => e.preventDefault();
}
function snap() { try { ls.set("msnap", JSON.stringify({ me, last, items: items.map(i => ({ id: i.id, sent: i.sent, file: i.file, date: i.date, user: i.user, status: i.status, result: i.result, saved: i.saved })) })); } catch (e) {} }
const isAcc = () => !!me && me.role !== "admin" && me.dept === "acc";   // แผนกบัญชี: ไม่มีเมนูมิเตอร์ (ผู้ดูแลเห็นทุกแผนก)
const DL = d => d === "acc" ? "บัญชี" : d === "all" ? "ทุกแผนก" : "ช่าง";
const hasTx = () => !!me && (me.role === "admin" || me.dept === "all" || me.dept === "acc");
const DOPT = sel => ["tech", "acc", "all"].map(d => `<option value="${d}"${d === sel ? " selected" : ""}>${DL(d)}</option>`).join("");
function applyInit(j) { wk = j.worker || wk; me = { dept: j.dept || "tech", user: j.user, name: j.name, nameReq: j.nameReq || "", role: j.role, pend: j.pend || 0 }; last = j.last || {}; lastAt = Date.now(); setItems(j.items || []); snap(); setTimeout(prefetch, 800); }
async function start() {
  let cached = null; try { cached = JSON.parse(ls.get("msnap") || "null"); } catch (e) {}
  if (cached && cached.me) { me = cached.me; last = cached.last || {}; items = cached.items.map(i => Object.assign(i, { date: nd(i.date) })); render(); schedule(); }
  const j = await api("init"); applyInit(j); render();
}
const nd = d => /^\d{4}-\d\d-\d\d$/.test(d) ? d : (isNaN(new Date(d)) ? today() : new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Bangkok" }));
let flt = "check";
const MANUAL_MS = 120000;
function sentMs(s) { s = String(s || ""); let t = Date.parse(s.replace(" ", "T")); if (isNaN(t)) t = Date.parse(s); return t; }
function stale(i) { const t = sentMs(i.sent); return (i.status === "waiting" || i.status === "reading") && !isNaN(t) && Date.now() - t > MANUAL_MS; }
/* โหลดซ้ำต้องได้ object ตัวเดิม: การ์ดบนจอผูกกับ object นี้อยู่ ถ้าสร้างใหม่โดยไม่วาดจอ ช่องติ๊กจะไม่ตรงกับข้อมูล */
function keepRef(o, n) { if (!o || o === n) return n; Object.keys(o).forEach(k => delete o[k]); return Object.assign(o, n); }
function setItems(list) { const old = {}; items.forEach(i => old[i.id] = i); items = list.map(i => { i.date = nd(i.date); if (!wk.online && stale(i)) { i.status = "done"; i.manual = true; i.result = i.result || {}; } const o = old[i.id]; if (o) i.dsel = o.dsel; if (o && i.status === "done") { i.pick = o.pick; i.val = o.val; i.dup = o.dup; i.sel = o.sel; i.ack = o.ack; } return keepRef(o, i); }); schedule(); }
let listSig = "";
async function refresh() { const j = await api("list", { sig: listSig }); wk = j.worker || wk; if (j.same) { if (!wk.online) setItems(items); else schedule(); return; } listSig = j.sig || ""; setItems(j.items); snap(); }
/* ทุกคนเห็นรูปของทุกคนร่วมกัน: ดึงรายการใหม่เป็นระยะ (5 วิ ถ้ามีรูปกำลังอ่าน, ไม่เช่นนั้น 15 วิ) แล้ววาดใหม่เฉพาะเมื่อมีอะไรเปลี่ยน */
let sig = "", ownF = ls.get("mown") || "all";
const sigOf = () => items.map(i => i.id + i.status).join(",");
let viewDay = today();
const dayItems = () => items.filter(i => i.date === viewDay);
const vis = () => ownF === "me" && me ? dayItems().filter(i => i.user === me.user) : dayItems();
const nu = v => String(v || "").normalize("NFKC").replace(/[\u2010-\u2015\u2212\uFE58\uFE63\uFF0D\u00AD]/g, "-").replace(/\s+/g, "");
const RL = r => r === "admin" ? "ผู้ดูแล" : r === "lead" ? "หัวหน้า" : "พนักงาน";
const canDel = i => !!me && (me.role === "admin" || me.role === "lead" || i.user === me.user);
const canEdit = i => !!me && (me.role === "admin" || me.role === "lead" || i.user === me.user);
/* กล่องสถานะ "กำลังทำงาน" แบบเดียวกันทั้งแอป (อ่าน/ส่ง/นำเข้า/สร้างไฟล์) พร้อมนับเวลา */
function busyCard(title, sub = "", k = 0, total = 0, t0 = Date.now()) {
  return `<div class="upst busy" role="status"><div class="ust-h"><span class="spin"></span><div><b>${title}${total > 1 ? ` <span class="bn">${k}/${total}</span>` : ""}</b><small>${sub}${sub ? " · " : ""}<span data-since="${t0}">0</span> วินาที</small></div></div><div class="pbar run"><i style="width:${total > 1 ? Math.round((k - 1) / total * 100) : 0}%"></i></div></div>`;
}
setInterval(() => document.querySelectorAll("[data-since]").forEach(e => e.textContent = Math.round((Date.now() - e.dataset.since) / 1000)), 1000);
const putHtml = (sel, html) => { const e = $(sel); if (e) e.innerHTML = html; };
let txProg = "", sxProg = "";   // เก็บไว้ให้สถานะยังอยู่เมื่อหน้าวาดใหม่
const pendN = () => items.filter(i => (i.status === "done" || i.status === "error") && canEdit(i)).length;
/* ป้าย ! ที่ปุ่มตรวจไฟล์ = ยังมีงานค้างในเมนูใดเมนูหนึ่ง (กดดูในป๊อปอัพว่าเมนูไหน) */
const unfinished = () => pendN() > 0 || !!(txData && txData.items.some(txOpen)) || !!(sxData && sxData.items.some(sxOpen));
function badge() { const b = document.querySelector('.tabs [data-t="send"]'); if (!b) return; let e = b.querySelector(".bdg"); if (!unfinished()) { if (e) e.remove(); return; } if (!e) { e = document.createElement("i"); e.className = "bdg"; b.appendChild(e); } e.textContent = "!"; }
async function poll() {
  if (!me || isAcc()) return;
  try { await refresh(); } catch (e) { schedule(); return; }
  if (tab === "send") refreshLast();
  const s2 = sigOf();
  if (s2 !== sig) { sig = s2; const a = document.activeElement, typing = a && a.closest && a.closest("#list") && /INPUT|SELECT/.test(a.tagName); if (tab === "send" && !typing) paintItems(); else if (tab === "home") homeView(); badge(); }
}
/* ค่าครั้งก่อนอาจถูกหัวหน้าแก้หลังเปิดแอป: ดึงใหม่เป็นระยะ ไม่งั้นรายการที่ถูกแล้วจะยังบันทึกไม่ได้ */
var lastAt;
async function refreshLast(force) {
  if (!me || isAcc() || (!force && Date.now() - lastAt < 30000)) return; lastAt = Date.now();
  try {
    const j = await api("last"); if (!j.last || JSON.stringify(j.last) === JSON.stringify(last)) return;
    last = j.last; snap();
    const a = document.activeElement, typing = a && a.closest && a.closest("#list") && /INPUT|SELECT/.test(a.tagName); if (tab === "send" && !typing) paintItems();
  } catch (e) { lastAt = 0; }
}
function schedule() { clearTimeout(pollT); if (!me || isAcc()) return; const fast = items.some(i => i.status === "waiting" || i.status === "reading"); pollT = setTimeout(() => { if (document.hidden) schedule(); else poll(); }, fast ? 5000 : 15000); }
document.addEventListener("visibilitychange", () => { if (!document.hidden && me) poll(); });

/* ---------- เฟรมหลัก ---------- */
/* ทะเบียนเมนูของทุกแผนก: เพิ่มแผนกหรือเมนูใหม่ที่นี่ที่เดียว ปุ่ม "ส่งรูป/สรุป" ด้านล่างจะมีให้เลือกเอง
   send/sum = ชื่อหน้า · show = ใครเห็น */
const MENUS = [
  { cls: "tech", dept: "แผนกช่าง · มิเตอร์", send: "send", sendName: "ตรวจมิเตอร์", sum: "sum", sumName: "สรุปเลขมิเตอร์", show: () => !isAcc() },
  { cls: "buy", dept: "แผนกบัญชี · ภาษีซื้อ", send: "tx", sendName: "ตรวจเอกสารภาษีซื้อ", sum: "txsum", sumName: "สรุปภาษีซื้อ", show: () => hasTx() || isAcc() },
  { cls: "sale", dept: "แผนกบัญชี · ภาษีขาย", send: "sx", sendName: "ตรวจเอกสารภาษีขาย", sum: "sxsum", sumName: "สรุปภาษีขาย", show: () => hasTx() || isAcc() }
];
const menus = () => MENUS.filter(m => m.show());
function openPick(kind) {
  if ($("#pickbg")) return;
  const list = menus(), go = t => { tab = t; render(); };
  if (list.length === 1) return go(list[0][kind]);
  const el = document.createElement("div"); el.id = "pickbg"; el.className = "sheet-bg";
  el.innerHTML = `<div class="sheet" role="dialog" aria-modal="true"><div class="grab"></div><h3>${kind === "send" ? "ตรวจไฟล์ของเมนูไหน" : "ดูสรุปของเมนูไหน"}</h3>${list.map(m => `<button class="pick g-${m.cls}${tab === m[kind] ? " on" : ""}" data-go2="${m[kind]}">${ic(kind === "send" ? "camera" : "sheet")}<span><small>${m.dept}</small><b>${m[kind + "Name"]}</b></span>${kind === "send" ? `<span class="pc" data-pc="${m.send}"></span>` : ""}${ic("cr")}</button>`).join("")}<button class="btn sec" data-x2 style="margin-top:12px">ปิด</button></div>`;
  el.onclick = e => { const b = e.target.closest("[data-go2]"); if (b) { el.remove(); return go(b.dataset.go2); } if (e.target === el || e.target.closest("[data-x2]")) el.remove(); };
  document.body.appendChild(el);
  if (kind !== "send") return;
  fillPick();
  if (hasTx()) { taxMonths(); Promise.all([txLoad(), sxLoad()]).then(fillPick); }
}
/* เลขในป๊อปอัพ: แดง = รอยืนยัน, เขียว = พร้อมบันทึก (ภาษีนับตามเดือนที่เลือกล่าสุด) */
function fillPick() {
  const put = (k, list, check, ready, month) => {
    const e = document.querySelector(`#pickbg [data-pc="${k}"]`); if (!e || !list) return;
    const n = list.filter(check).length, g = list.filter(ready).length;
    e.innerHTML = (month ? `<small>${monthName(month)}</small>` : "") + `<i class="r${n ? "" : " z"}" title="รอยืนยัน">${n}</i><i class="g${g ? "" : " z"}" title="พร้อมบันทึก">${g}</i>`;
  };
  put("send", items, FL.check, FL.ready);
  put("tx", txData && txData.items, TXF.check, TXF.ready, txData && txData.month);
  put("sx", sxData && sxData.items, SXF.check, SXF.ready, sxData && sxData.month);
}
/* จำเดือนภาษีที่เลือกล่าสุดไว้ข้ามการเปิดแอป */
function taxMonths() { if (!txMonth) txMonth = ls.get("mtxm") || today().slice(0, 7); if (!sxMonth) sxMonth = ls.get("msxm") || today().slice(0, 7); }
function render() {
  if (!tok || !me) return loginView("in");
  setBg(false);
  if (tab === "adm" && me.role !== "admin") tab = "home";
  const acc = isAcc(), isTx = ["tx", "txsum", "sx", "sxsum"].includes(tab); if (acc ? tab !== "home" && !isTx : isTx && !hasTx()) tab = "home";
  const tb = [["home", "home", "เมนู"], ["send", "camera", "ตรวจไฟล์"], ["sum", "sheet", "สรุป"]].concat(me.role === "admin" ? [["adm", "users", "ผู้ใช้"]] : []);
  const isOn = k => k === "send" || k === "sum" ? menus().some(m => m[k] === tab) : tab === k;
  $("#app").innerHTML = `<div class="top"><div class="brand"><span class="logo"><img src="logo-app.png" alt=""></span><span class="bn" translate="no">ChaCha APP<small class="by">by Ronnachai</small></span></div><div class="rt2"><button class="iconbtn" id="acct" aria-label="บัญชีของฉัน"><span class="av">${esc((me.name || me.user || "?").charAt(0).toUpperCase())}</span><span class="an">${esc(me.name)}</span>${ic("cd", "s")}</button></div></div>
  ${whereCard()}
  <div class="view" id="body"></div><div id="barbox"></div>
  <nav class="tabs">${tb.map(([k, i, l]) => `<button data-t="${k}" class="${isOn(k) ? "on" : ""}">${ic(i)}${l}${k === "send" && unfinished() ? `<i class="bdg">!</i>` : ""}</button>`).join("")}</nav>`;
  wireTheme();
  $("#acct").onclick = openAcct;
  document.querySelectorAll(".tabs button").forEach(b => b.onclick = () => { const k = b.dataset.t; if (k === "send" || k === "sum") return openPick(k); tab = k; render(); });
  ({ home: homeView, send: sendView, sum: sumView, adm: adminView, tx: () => txView("doc"), txsum: () => txView("sum"), sx: () => sxView("doc"), sxsum: () => sxView("sum") })[tab]();
  window.scrollTo(0, 0);
}
let homeCnt = { t: 0, d: "", txt: "" };
const goCard = (k, icon, title, sub) => `<button class="card modcard" data-go="${k}"><span class="qi">${ic(icon)}</span><div><b>${title}</b><small>${sub}</small></div>${ic("cr")}</button>`;
const menuGroup = (cls, title, cards) => `<section class="mgroup g-${cls}"><div class="sec-t">${title}</div>${cards}</section>`;
const subGroup = (cls, title, cards) => `<div class="msub g-${cls}"><div class="msub-t">${title}</div>${cards}</div>`;
const taxCard = () => menuGroup("acc", "แผนกบัญชี",
  subGroup("buy", "ภาษีซื้อ", goCard("tx", "camera", "ตรวจเอกสารภาษีซื้อ", "ถ่าย/เลือกรูป แล้วตรวจและบันทึก") + goCard("txsum", "sheet", "สรุปภาษีซื้อ", "สรุปรายเดือนและส่งออก Excel"))
  + subGroup("sale", "ภาษีขาย", goCard("sx", "camera", "ตรวจเอกสารภาษีขาย", "PDF ชุดส่งออก แล้วตรวจและบันทึก") + goCard("sxsum", "sheet", "สรุปภาษีขาย", "สรุปรายเดือนและส่งออก Excel")));
/* การ์ดบอกว่าตอนนี้อยู่หน้าไหนของแผนกใด */
const WHERE = { home: ["menu", "home", "เมนูหลัก", "เลือกงานที่ต้องการ"], send: ["tech", "camera", "แผนกช่าง · มิเตอร์", "ตรวจมิเตอร์"], sum: ["tech", "sheet", "แผนกช่าง · มิเตอร์", "สรุปเลขมิเตอร์"],
  tx: ["buy", "camera", "แผนกบัญชี · ภาษีซื้อ", "ตรวจเอกสารภาษีซื้อ"], txsum: ["buy", "sheet", "แผนกบัญชี · ภาษีซื้อ", "สรุปภาษีซื้อ"], sx: ["sale", "camera", "แผนกบัญชี · ภาษีขาย", "ตรวจเอกสารภาษีขาย"],
  sxsum: ["sale", "sheet", "แผนกบัญชี · ภาษีขาย", "สรุปภาษีขาย"], adm: ["adm", "users", "ผู้ดูแลระบบ", "จัดการผู้ใช้"] };
const whereCard = () => { const [cls, icon, dept, page] = WHERE[tab] || WHERE.home; return `<div class="where g-${cls}" role="status">${ic(icon)}<div><small>${dept}</small><b>${page}</b></div></div>`; };
const wireGo = () => document.querySelectorAll("[data-go]").forEach(b => b.onclick = () => { tab = b.dataset.go; render(); });
function homeView() {
  $("#barbox").innerHTML = "";
  if (isAcc()) { $("#body").innerHTML = `<div class="hero"><div><div class="eyebrow">แผนกบัญชี</div><h2>สวัสดี ${esc((me.name || "").split(" ")[0])}</h2><div class="chips"><span class="chip">วันที่ ${dmy(today())}</span></div></div></div>${taxCard()}`; wireGo(); return; }
  const w = items.filter(i => i.status === "waiting" || i.status === "reading").length, ck = items.filter(i => i.status === "done").length, ot = items.filter(i => i.status === "done" && i.user !== me.user).length;
  $("#body").innerHTML = `<div class="hero"><div><div class="eyebrow" translate="no">ChaCha APP</div><h2>สวัสดี ${esc((me.name || "").split(" ")[0])}</h2><div class="chips"><span class="chip" id="hchip">วันที่ ${dmy(today())}</span>${ck ? `<span class="chip">รอตรวจ ${ck}</span>` : ""}${ot ? `<span class="chip">ของคนอื่น ${ot}</span>` : ""}${me.pend ? `<span class="chip">รออนุมัติ ${me.pend}</span>` : ""}${w ? `<span class="chip">กำลังอ่าน ${w}</span>` : ""}</div></div><div class="hodo" id="hodo"></div></div>
  ${menuGroup("tech", "แผนกช่าง · มิเตอร์", goCard("send", "camera", "ตรวจมิเตอร์", "ถ่าย/เลือกรูป ตัวอ่านกรอกเลขให้ แล้วตรวจและบันทึกลงชีท") + goCard("sum", "sheet", "สรุปเลขมิเตอร์", "ดูเลขของทุกมิเตอร์ทีละวัน รูปแบบเดียวกับฟอร์ม WeCom"))}
  ${hasTx() ? taxCard() : ""}
  ${me.role === "admin" ? menuGroup("adm", "ผู้ดูแลระบบ", goCard("adm", "users", `จัดการผู้ใช้${me.pend ? ` <span class="pbadge">${me.pend}</span>` : ""}`, me.pend ? `มี ${me.pend} รายการรออนุมัติ` : "อนุมัติรหัสพนักงานที่สมัครใหม่")) : ""}`;
  wireGo();
  const setChip = t => { const e = $("#hodo"), m = /^(\d+)\/(\d+)/.exec(t); if (e && m && tab === "home") e.innerHTML = `${odo(+m[1], +m[2])}<small>/ ${m[2]} มิเตอร์ที่จดวันนี้</small>`; };
  if (homeCnt.txt && homeCnt.d === today() && Date.now() - homeCnt.t < 60000) setChip(homeCnt.txt);   // ไม่ยิงซ้ำทุกครั้งที่รายการเปลี่ยน: อ่านชีททั้งแผ่นต่อครั้ง
  else api("summary", { date: today() }).then(j => { sumCache[j.date] = j; homeCnt = { t: Date.now(), d: today(), txt: `${j.rows.filter(r => r.cur).length}/${j.rows.length} มิเตอร์ที่จดวันนี้` }; setChip(homeCnt.txt); }).catch(() => {});
}
const dmy = d => { const p = String(d).split("-"); return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : d; };
let sumDate = "", sumData = null, sumMiss = false, sumCache = {};
const shiftD = (d, n) => { const x = new Date(d + "T00:00:00Z"); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
async function dayView(fresh) {
  if (!sumDate) sumDate = today();
  $("#sumhost").innerHTML = `<div class="card slim"><div class="drow" style="margin:0"><button class="x" id="dp">${ic("cl", "s")}</button><input class="in" type="date" id="sd" value="${sumDate}" style="height:44px;text-align:center"><button class="x" id="dn">${ic("cr", "s")}</button></div></div><div id="sumbody"><div class="empty">กำลังโหลด…</div></div>`;
  const go = d => { sumDate = d || today(); sumData = null; dayView(); };
  $("#dp").onclick = () => go(shiftD(sumDate, -1)); $("#dn").onclick = () => go(shiftD(sumDate, 1)); $("#sd").onchange = e => go(e.target.value);
  const old = sumCache[sumDate]; if (old) { sumData = old; paintSum(); }   // โชว์ของเดิมก่อน แล้วค่อยดึงใหม่
  try { const j = await api("summary", { date: sumDate }); sumCache[j.date] = j; if (tab !== "sum" || j.date !== sumDate) return; sumData = j; if (!old || JSON.stringify(old) !== JSON.stringify(j)) paintSum(); }
  catch (e) { if (tab === "sum" && !old) $("#sumbody").innerHTML = '<div class="err">' + esc(e.message) + "</div>"; }
}
/* ---------- สรุปรายเดือน / หน่วยงาน ---------- */
const TORD = ["Water", "Gas", "Electricity"];
const DEPTS = {
  Water: [["Workshop", ["Water05"]], ["MTN", ["Water02", "Water03", "Water04", "Water07"]], ["Office", ["Water06"]]],
  Gas: [["Workshop", ["Gas04", "Gas05", "Gas06", "Gas07"]], ["MTN", ["Gas02"]]],
  Electricity: [["Workshop", ["DB-24", "DB-25", "DB-30"]], ["MTN", ["DB-02", "DB-04", "DB-05", "DB-06", "DB-07", "DB-08", "DB-09", "DB-11", "DB-16", "DB-34", "DB-36"]],
    ["Packing in", ["DB-22", "DB-23"]], ["Packing out", ["DB-20", "DB-35"]], ["Office", ["DB-03", "DB-28", "DB-29", "DB-31", "DB-32", "DB-33"]], ["Warehouse", ["DB-10", "DB-26"]]]
};
const UNITS = { Water: "Water(L)", Gas: "Gas(m3)", Electricity: "Electricity(kw/h)" };
let medit = false, mchg = {}, mfull = ls.get("mfull") === "1";
let sumMode = ls.get("msummode") || "day", monthSel = "", monthData = null, monthShow = ls.get("mshow") || "read";
const r3 = v => +v.toFixed(3), fmtN = v => v == null ? "–" : Number.isInteger(v) ? String(v) : String(r3(v));
const shiftM = (m, n) => { const [y, mo] = m.split("-").map(Number), d = new Date(Date.UTC(y, mo - 1 + n, 1)); return d.toISOString().slice(0, 7); };
function monthModel(j) {
  const [y, m] = j.month.split("-").map(Number), nd = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const days = [...Array(nd)].map((_, i) => `${j.month}-${String(i + 1).padStart(2, "0")}`), dates = days.concat(j.nextFirst);
  const rows = TORD.flatMap(t => j.rows.filter(r => r.type === t)), byId = Object.fromEntries(rows.map(r => [r.id, r]));
  const rd = (r, d) => { const x = r.v[d]; return x ? x.v : null; };
  const use = (r, i) => { const a = rd(r, days[i]), b = rd(r, dates[i + 1]); return a != null && b != null ? r3(b - a) : null; };
  const depts = TORD.map(t => {
    const areas = DEPTS[t].map(([nm, ids]) => ({ nm, ids, vals: days.map((_, i) => r3(ids.reduce((s, id) => s + (byId[id] ? use(byId[id], i) || 0 : 0), 0))), has: days.map((_, i) => ids.some(id => byId[id] && use(byId[id], i) != null)) }));
    const mid = { Water: "Water01", Gas: "Gas01" }[t], w = byId[mid], tot = mid ? { vals: days.map((_, i) => w ? use(w, i) || 0 : 0), has: days.map((_, i) => !!w && use(w, i) != null), id: mid }
      : { vals: days.map((_, i) => r3(areas.reduce((s, a) => s + a.vals[i], 0))), has: days.map((_, i) => areas.some(a => a.has[i])) };
    return { t, areas, tot };
  });
  return { j, days, dates, rows, byId, rd, use, depts, nd };
}
function sumView() {
  $("#barbox").innerHTML = "";
  $("#body").innerHTML = `<div class="smode">${[["day", "วัน"], ["month", "เดือน"], ["dept", "หน่วยงาน"]].map(([k, l]) => `<button data-m="${k}" class="${sumMode === k ? "on" : ""}">${l}</button>`).join("")}</div><div id="sumhost"></div>`;
  $("#body").classList.toggle("wide", true);
  document.querySelectorAll(".smode button").forEach(b => b.onclick = () => { sumMode = b.dataset.m; ls.set("msummode", sumMode); sumView(); });
  if (sumMode === "day") dayView(); else monthView();
}
async function monthView() {
  if (!monthSel) monthSel = today().slice(0, 7);
  $("#sumhost").innerHTML = `<div class="card slim"><div class="drow" style="margin:0"><button class="x" id="mp" aria-label="เดือนก่อน">${ic("cl", "s")}</button><input class="in" type="month" id="ms" value="${monthSel}" style="height:44px;text-align:center"><button class="x" id="mn" aria-label="เดือนถัดไป">${ic("cr", "s")}</button></div></div><div id="mbody"><div class="empty">กำลังโหลด…</div></div>`;
  const old = monthData && monthData.month === monthSel ? monthData : null;
  const go = m => { if (!m) return; if (Object.keys(mchg).length && !confirm("มีรายการแก้ไขที่ยังไม่บันทึก ทิ้งหรือไม่?")) { $("#ms").value = monthSel; return; } mchg = {}; medit = false; monthSel = m; monthData = null; monthView(); };
  $("#mp").onclick = () => go(shiftM(monthSel, -1)); $("#mn").onclick = () => go(shiftM(monthSel, 1)); $("#ms").onchange = e => go(e.target.value);
  if (old) paintMonth();
  try { const j = await api("month", { month: monthSel }); if (tab !== "sum" || sumMode === "day" || j.month !== monthSel) return; monthData = j; if (!old || (!medit && JSON.stringify(old) !== JSON.stringify(j))) paintMonth(); }
  catch (e) { if (old) return toast(e.message, 1); if (tab === "sum" && sumMode !== "day") $("#mbody").innerHTML = '<div class="err">' + esc(e.message) + "</div>"; }
}
function paintMonth() {
  const M = monthModel(monthData), td = today(), dept = sumMode === "dept", use = monthShow === "use", canE = (me.role === "admin" || me.role === "lead") && !dept && !use, nch = Object.keys(mchg).length;
  if (!canE) { medit = false; mchg = {}; }
  const editable = d => d <= td && (me.role === "admin" || d >= shiftD(td, -35));
  const hd = `<th class="c0">${dept ? "หน่วยงาน" : `<button class="nmt" id="nmt" title="สลับแสดงรหัส / ชื่อเต็ม">${mfull ? "ชื่อเต็ม" : "รหัส"}<span class="nmi">⇄</span></button>`}</th>${M.days.map(d => `<th class="${d === td ? "td" : ""}">${+d.slice(8)}</th>`).join("")}${dept || use ? '<th class="sm">รวม</th>' : ""}`;
  let rows = "";
  if (dept) {
    M.depts.forEach(g => {
      rows += `<tr class="mg"><td class="c0">${UNITS[g.t]}</td><td colspan="${M.nd + 1}"></td></tr>`;
      const line = (nm, a, bold) => { const sum = r3(a.vals.reduce((s, v) => s + v, 0)); return `<tr class="${bold ? "tot" : ""}"><td class="c0">${esc(nm)}</td>${a.vals.map((v, i) => `<td class="${M.days[i] === td ? "td" : ""}${a.has[i] ? "" : " na"}">${a.has[i] ? fmtN(v) : "–"}</td>`).join("")}<td class="sm">${fmtN(sum)}</td></tr>`; };
      g.areas.forEach(a => rows += line(a.nm, a)); rows += line("Total", g.tot, true);
    });
  } else {
    TORD.forEach(t => {
      const list = M.rows.filter(r => r.type === t); if (!list.length) return; const open = isOpen("m" + t);
      rows += `<tr class="mg" data-g="m${t}"><td class="c0"><span class="gi ${open ? "" : "shut"}">${ic("cd", "s")}</span>${t}</td><td colspan="${M.nd + (use ? 1 : 0)}"></td></tr>`;
      if (!open) return;
      list.forEach(r => {
        let prevV = null, sum = 0, n = 0;
        const cells = M.days.map((d, i) => {
          const v = M.rd(r, d), u = M.use(r, i); let cls = d === td ? "td" : "", txt, attr = "";
          if (use) { txt = fmtN(u); if (u != null) { sum += u; n++; if (u < 0) cls += " neg"; } else cls += " na"; }
          else {
            const k = r.id + "|" + d, ch = mchg[k], ev = ch ? ch.val : v, x0 = r.v[d]; txt = ch ? (ch.val == null ? "ลบ" : fmtN(ch.val)) : fmtN(v);
            if (ev == null && !ch) cls += " na"; else if (ev != null) { if (prevV != null && ev < prevV) cls += " neg"; prevV = ev; }
            if (ch) cls += ch.val == null ? " chg del" : " chg"; else if (x0 && /\(แก้ไข\)$/.test(x0.w || "")) cls += " hand";
            if (medit && editable(d)) cls += " ed"; attr = ` data-k="${esc(k)}"`;
          }
          return `<td class="${cls}"${attr}>${txt}</td>`;
        }).join("");
        const fnm = String(r.name).replace(/\s+/g, " ");
        rows += `<tr><td class="c0" title="${esc(fnm)}">${esc(mfull ? fnm : r.id)}</td>${cells}${use ? `<td class="sm">${n ? fmtN(r3(sum)) : "–"}</td>` : ""}</tr>`;
      });
    });
  }
  const filled = M.rows.filter(r => Object.keys(r.v).length).length;
  $("#mbody").innerHTML = `<div class="mtool">${dept ? "" : `<div class="smode sm2"><button data-s="read" class="${!use ? "on" : ""}">เลขมิเตอร์</button><button data-s="use" class="${use ? "on" : ""}">ใช้ไป</button></div>`}${canE ? `<button class="btn sm sec" id="me">${medit ? "ออกจากโหมดแก้ไข" : "แก้ไข"}</button>` : ""}${["admin", "lead"].includes(me.role) ? `<button class="btn sm sec" id="mtpl">อัปเดตไฟล์ต้นแบบ</button>` : ""}<span class="mcnt">${filled}/${M.rows.length} มิเตอร์มีค่า</span><button class="btn sm sec" id="cm">${ic("copy", "s")}คัดลอก</button><button class="btn sm" id="xm">${ic("dl", "s")}Export Excel</button></div>
  ${medit ? `<div class="mebar"><span>แตะช่องตัวเลขที่ต้องการแก้ไขหรือลบ · ช่องที่แก้แล้วเป็นสีเหลือง</span><button class="btn sm sec" id="mcx"${nch ? "" : " disabled"}>ยกเลิกที่แก้</button><button class="btn sm" id="msv"${nch ? "" : " disabled"}>บันทึก${nch ? " " + nch + " รายการ" : ""}</button></div>` : ""}
  <div class="mgrid"><table class="mt${mfull && !dept ? " full" : ""}"><thead><tr>${hd}</tr></thead><tbody>${rows}</tbody></table></div><div class="mnote">${dept || use ? "ใช้ไปของวัน = เลขวันถัดไป − เลขวันนั้น (เหมือนไฟล์ 每日消耗)" : "แดง = ค่าลดลงจากวันก่อน ตรวจกับรูป"}</div>`;
  document.querySelectorAll(".sm2 button").forEach(b => b.onclick = () => { monthShow = b.dataset.s; ls.set("mshow", monthShow); paintMonth(); });
  if ($("#nmt")) $("#nmt").onclick = () => { mfull = !mfull; ls.set("mfull", mfull ? "1" : "0"); paintMonth(); };
  if ($("#me")) $("#me").onclick = () => { if (medit && nch && !confirm("มีรายการแก้ไขที่ยังไม่บันทึก ทิ้งหรือไม่?")) return; if (medit) mchg = {}; medit = !medit; paintMonth(); };
  if ($("#mcx")) $("#mcx").onclick = () => { mchg = {}; paintMonth(); };
  if ($("#msv")) $("#msv").onclick = () => confirmEdits(M);
  $("#mbody").onclick = medit ? e => { const t = e.target.closest("td.ed"); if (t) editCell(M, t.dataset.k); } : null;
  document.querySelectorAll("tr.mg[data-g]").forEach(b => b.onclick = () => { sumOpen[b.dataset.g] = !isOpen(b.dataset.g); ls.set("msumopen", JSON.stringify(sumOpen)); paintMonth(); });
  if ($("#mtpl")) $("#mtpl").onclick = meterTplPick;
  $("#cm").onclick = async () => {
    const hd = M.days.map(dmy), L = [];
    if (dept) {
      L.push(["หน่วยงาน"].concat(hd, "รวม").join("\t"));
      M.depts.forEach(g => { L.push(UNITS[g.t]); g.areas.concat([Object.assign({ nm: "Total" }, g.tot)]).forEach(a => L.push([a.nm].concat(a.vals.map((v, i) => a.has[i] ? v : ""), r3(a.vals.reduce((s, v) => s + v, 0))).join("\t"))); });
    } else {
      L.push(["ประเภทมิเตอร์", "ชื่อมิเตอร์"].concat(hd, use ? "รวม" : []).join("\t"));
      M.rows.forEach(r => { const vs = M.days.map((d, i) => { const x = use ? M.use(r, i) : M.rd(r, d); return x == null ? "" : x; }); L.push([r.type, String(r.name)].concat(vs, use ? r3(vs.reduce((s, v) => s + (v || 0), 0)) : []).join("\t")); });
    }
    try { await navigator.clipboard.writeText(L.join("\n")); toast("คัดลอกแล้ว " + (L.length - 1) + " แถว"); } catch (e) { toast("คัดลอกไม่ได้", 1); }
  };
  $("#xm").onclick = () => { if (!filled) return toast("ยังไม่มีค่าให้ส่งออก", 1); meterTemplate().then(T => exportMonth(M, T)).catch(e => toast("ส่งออกไม่ได้: " + e.message, 1)); };
  const cur = document.querySelector("th.td"); if (cur) { const g = document.querySelector(".mgrid"); g.scrollLeft = Math.max(0, cur.offsetLeft - g.clientWidth / 2); }
}
function effRd(M, r, d) { const c = mchg[r.id + "|" + d]; return c ? c.val : M.rd(r, d); }
function sheetBox(html) { let el = $("#esheet"); if (!el) { el = document.createElement("div"); el.id = "esheet"; document.body.appendChild(el); } el.innerHTML = `<div class="sheet-bg"><div class="sheet">${html}</div></div>`; return { el, close: () => { el.innerHTML = ""; } }; }
function editCell(M, k) {
  const [id, d] = k.split("|"), r = M.byId[id]; if (!r) return;
  const old = M.rd(r, d), cur = mchg[k] ? mchg[k].val : old, near = dir => { for (let n = 1; n <= 10; n++) { const dd = shiftD(d, dir * n), v = effRd(M, r, dd); if (v != null) return { d: dd, v }; } return null; };
  const pv = near(-1), nx = near(1), nm = String(r.name).replace(/\s+/g, " ");
  const b = sheetBox(`<h3>${esc(nm)}</h3><div class="sub" style="color:var(--mute);margin-bottom:8px">วันที่ ${dmy(d)} · ค่าเดิม ${old == null ? "ว่าง" : fmtN(old)}</div>
  <div class="hint" style="margin-bottom:6px">${pv ? `ก่อนหน้า ${dmy(pv.d)}: <b>${fmtN(pv.v)}</b>` : "ไม่มีค่าก่อนหน้า"} · ${nx ? `ถัดไป ${dmy(nx.d)}: <b>${fmtN(nx.v)}</b>` : "ไม่มีค่าถัดไป"}</div>
  <label class="f">เลขมิเตอร์ใหม่</label><input class="in" id="ev" inputmode="decimal" autocomplete="off" value="${cur == null ? "" : cur}"><div class="err" id="ee"></div>
  <div class="brow"><button class="btn sec" id="ec">ยกเลิก</button>${cur != null ? '<button class="btn sec" id="ed" style="color:var(--bad)">ลบค่า</button>' : ""}<button class="btn" id="eo">ตกลง</button></div>`);
  const set = val => { if ((val == null && old == null) || (val != null && old != null && Math.abs(val - old) < 1e-9)) delete mchg[k]; else mchg[k] = { id, d, old, val }; b.close(); paintMonth(); };
  $("#ec").onclick = b.close; if ($("#ed")) $("#ed").onclick = () => set(null);
  $("#eo").onclick = () => { const t = $("#ev").value.trim().replace(/,/g, ""); if (t === "") return set(null); const v = Number(t); if (!isFinite(v) || v < 0) return $("#ee").textContent = "เลขมิเตอร์ไม่ถูก"; if (pv && v < pv.v && !confirm(`เลขน้อยกว่าวันก่อนหน้า (${fmtN(pv.v)}) แน่ใจหรือไม่?`)) return; if (nx && v > nx.v && !confirm(`เลขมากกว่าวันถัดไป (${fmtN(nx.v)}) แน่ใจหรือไม่?`)) return; set(v); };
  $("#ev").onkeydown = e => { if (e.key === "Enter") $("#eo").click(); }; setTimeout(() => $("#ev").focus(), 50);
}
function confirmEdits(M) {
  const L = Object.values(mchg).sort((a, c) => a.id.localeCompare(c.id) || a.d.localeCompare(c.d)), warn = [];
  L.forEach(c => { const r = M.byId[c.id]; if (c.val == null) return; const pv = (() => { for (let n = 1; n <= 10; n++) { const v = effRd(M, r, shiftD(c.d, -n)); if (v != null) return v; } return null; })(), nx = (() => { for (let n = 1; n <= 10; n++) { const v = effRd(M, r, shiftD(c.d, n)); if (v != null) return v; } return null; })(); if (pv != null && c.val < pv) warn.push(`${c.id} ${dmy(c.d)}: น้อยกว่าวันก่อนหน้า (${fmtN(pv)})`); if (nx != null && c.val > nx) warn.push(`${c.id} ${dmy(c.d)}: มากกว่าวันถัดไป (${fmtN(nx)})`); });
  const row = c => `<div class="crow"><span>${esc(c.id)} · ${dmy(c.d)}</span><span>${c.old == null ? "ว่าง" : fmtN(c.old)} → <b class="${c.val == null ? "bad" : ""}">${c.val == null ? "ลบ" : fmtN(c.val)}</b></span></div>`;
  const b = sheetBox(`<h3>ยืนยันการแก้ไข ${L.length} รายการ</h3><div class="clist">${L.map(row).join("")}</div>${warn.length ? `<div class="msg warn">⚠ ตรวจอีกครั้ง<br>${warn.map(esc).join("<br>")}</div>` : ""}<div class="hint">ระบบจะบันทึกประวัติผู้แก้ไว้ในแท็บ "ประวัติแก้ไข" ของชีท</div><div class="err" id="ee"></div><div class="brow"><button class="btn sec" id="ec">กลับไปแก้</button><button class="btn" id="eo">ยืนยันบันทึก</button></div>`);
  $("#ec").onclick = b.close;
  $("#eo").onclick = async () => { const o = $("#eo"); o.disabled = true; try { await api("setReadings", { changes: L.map(c => ({ meter: c.id, date: c.d, old: c.old, value: c.val })) }); b.close(); mchg = {}; medit = false; monthData = null; toast("บันทึกการแก้ไข " + L.length + " รายการแล้ว"); refreshLast(true); monthView(); } catch (e) { $("#ee").textContent = e.message; o.disabled = false; } };
}
function loadTpl() {
  if (window.METER_TPL) return Promise.resolve(window.METER_TPL);
  return new Promise((ok, no) => { const s = document.createElement("script"); s.src = "tpl.js?v=43"; s.onload = () => window.METER_TPL ? ok(window.METER_TPL) : no(new Error("ไม่พบแม่แบบไฟล์")); s.onerror = () => no(new Error("โหลดแม่แบบไฟล์ไม่ได้ (ต้องต่อเน็ตครั้งแรก)")); document.head.appendChild(s); });
}
/* ต้นแบบมิเตอร์ที่หัวหน้าอัปโหลด (เก็บใน Drive): เอาสไตล์ ความกว้างคอลัมน์ เงื่อนไขสี ลำดับมิเตอร์ และกราฟ ข้อมูล/สูตรยังสร้างใหม่ตามเดือน */
async function parseMeterTpl(buf, base) {
  const files = await txUnzip(buf), get = async n => files[n] ? await files[n]() : "";
  const dom = async n => new DOMParser().parseFromString(await get(n), "application/xml"), all = (d, t) => [...d.getElementsByTagName(t)];
  if (!files["xl/workbook.xml"] || !files["xl/styles.xml"]) throw new Error("ไฟล์ไม่ใช่ Excel (.xlsx)");
  const rels = {}; all(await dom("xl/_rels/workbook.xml.rels"), "Relationship").forEach(r => rels[r.getAttribute("Id")] = r.getAttribute("Target").replace(/^\/?(xl\/)?/, "xl/"));
  const list = all(await dom("xl/workbook.xml"), "sheet").map(s => ({ name: s.getAttribute("name"), path: rels[s.getAttribute("r:id")] }));
  if (list.length < 3 || list[1].name !== "每日消耗" || list[2].name !== "部门汇总") throw new Error("ต้องเป็นไฟล์ Meter รายเดือนที่มีชีท Table, 每日消耗, 部门汇总");
  const strs = all(await dom("xl/sharedStrings.xml"), "si").map(si => all(si, "t").filter(t => t.parentNode.nodeName !== "rPh").map(t => t.textContent).join(""));
  const sheets = {}, order = [], drawing = base.sheets[3].tail.match(/<drawing [^>]*\/>/)[0];
  for (const n of [1, 2, 3]) {
    const xml = await get(list[n - 1].path), m = /<sheetData\s*\/>|<sheetData>[\s\S]*<\/sheetData>/.exec(xml);
    if (!m) throw new Error("อ่านชีท " + list[n - 1].name + " ไม่ได้");
    const rows = [];
    for (const [, ra, , body] of m[0].matchAll(/<row ([^>]*?)(\/>|>([\s\S]*?)<\/row>)/g)) {
      const r = Number((/\br="(\d+)"/.exec(ra) || [])[1]); if (!r || r > 200) continue;
      const st = [];
      for (const [, ca, inner] of (body || "").matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const [, L] = /\br="([A-Z]+)/.exec(ca) || [, ""], c = [...L].reduce((s, ch) => s * 26 + ch.charCodeAt(0) - 64, 0); if (!c || c > 80) continue;
        st[c - 1] = Number((/\bs="(\d+)"/.exec(ca) || [])[1] || 0);
        if (n === 1 && c === 2 && r > 1) {
          const v = (/<(?:v|t)[^>]*>([\s\S]*?)<\/(?:v|t)>/.exec(inner || "") || [])[1];
          if (v != null) order.push(/\bt="s"/.test(ca) ? strs[+v] : new DOMParser().parseFromString(v, "text/html").documentElement.textContent);
        }
      }
      const runs = []; for (let i = 0; i < st.length; i++) { const s = st[i] || 0, last = runs[runs.length - 1]; if (last && last[0] === s) last[1]++; else runs.push([s, 1]); }
      rows.push([r, ra.replace(/\b(r|spans)="[^"]*"/g, "").replace(/\s+/g, " ").trim(), runs]);
    }
    let tail = xml.slice(m.index + m[0].length)
      .replace(/<(drawing|legacyDrawing|legacyDrawingHF|picture)\b[^>]*\/>/g, "").replace(/<(tableParts|hyperlinks|oleObjects|controls)\b[\s\S]*?<\/\1>/g, "").replace(/ r:id="[^"]*"/g, "");
    if (n === 3) tail = tail.replace(/<extLst>|<\/worksheet>/, x => drawing + x);
    sheets[n] = { head: xml.slice(0, m.index).replace(/<dimension ref="[^"]*"\/>/, '<dimension ref="@DIM@"/>'), tail, rows };
  }
  const out = Object.assign({}, base.files);
  for (const p of ["xl/styles.xml", "xl/theme/theme1.xml"]) if (files[p]) out[p] = await get(p);
  const isArt = p => /^xl\/(charts|drawings)\/.*[^\/]$/.test(p), want = Object.keys(base.files).filter(isArt).sort(), have = Object.keys(files).filter(isArt).sort();
  const chartsKept = want.join() !== have.join();
  if (!chartsKept) for (const p of want) out[p] = (await get(p)).replace(/\$M\$(\d+):\$[A-Z]+\$(\d+)/g, "$$M$$$1:$$U$$$2");
  return { sheets, files: out, order: order.length ? order : base.order, chartsKept };
}
async function meterTemplate() {
  const base = await loadTpl();
  try { const j = await api("meter_tpl"); if (j.b64) return await parseMeterTpl(Uint8Array.from(atob(j.b64), c => c.charCodeAt(0)).buffer, base); }
  catch (e) { toast("ใช้ต้นแบบเดิม: " + e.message, 1); }
  return base;
}
function meterTplPick() {
  const f = document.createElement("input"); f.type = "file"; f.accept = ".xlsx";
  f.onchange = async () => {
    const file = f.files[0], btn = $("#mtpl"); if (!file) return;
    if (btn) { btn.disabled = true; btn.textContent = "กำลังบันทึก…"; }
    try {
      const T = await parseMeterTpl(await file.arrayBuffer(), await loadTpl());
      const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
      await api("meter_tpl_set", { b64: url.split(",")[1] });
      toast("บันทึกไฟล์ต้นแบบแล้ว" + (T.chartsKept ? " (กราฟใช้แบบเดิม)" : ""));
    } catch (e) { toast(e.message, 1); }
    if (btn) { btn.disabled = false; btn.textContent = "อัปเดตไฟล์ต้นแบบ"; }
  };
  f.click();
}
/* ส่งออกเป็นไฟล์เดียวกับต้นแบบ: ฟอนต์ สี ขนาดคอลัมน์ กราฟ เงื่อนไขสี มาจากแม่แบบ (tpl.js) ส่วนข้อมูลและสูตรสร้างใหม่ตามเดือน */
function exportMonth(M, T) {
  const X = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const col = n => { let s = ""; for (; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + (n - 1) % 26) + s; return s; };
  const ser = d => Math.round((Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5);
  const mo = Number(M.j.month.slice(5)), T1 = `Table ${mo}`, T1q = `'${T1}'`, D2 = "每日消耗", D3 = "部门汇总", nd = M.nd, typ = t => t === "Gas" ? "GAS" : t;
  const sc = r => /^MDB-\d+$/.test(r.id) ? 1000 : 1; // MDB-01..03 ในไฟล์จริงเก็บเป็น kWh (ชีทแอปเก็บหาร 1000)
  const byId = M.byId, listed = [...new Set(T.order.map(k => byId[k] || byId[String(k).split(/\s+/)[0]] || M.rows.find(r => r.name === k)).filter(Boolean))], RW = listed.concat(M.rows.filter(r => !listed.includes(r)));
  const NUM = (v, f) => +(v * f).toFixed(3);
  // cells[sheet][row][col] = {k:"s"|"n"|"f", v, f, a}
  const C = { 1: {}, 2: {}, 3: {} };
  const put = (n, ref, o) => { const m = /^([A-Z]+)(\d+)$/.exec(ref), c = m[1].split("").reduce((s, ch) => s * 26 + ch.charCodeAt(0) - 64, 0), r = +m[2]; ((C[n][r] = C[n][r] || {})[c] = o); };
  const S = (n, ref, v) => put(n, ref, { k: "s", v }), N = (n, ref, v) => put(n, ref, { k: "n", v }), F = (n, ref, f, v, arr) => put(n, ref, { k: "f", f, v, a: arr });
  // ชีท 1: เลขมิเตอร์สะสม
  S(1, "A1", "损耗物"); S(1, "B1", "编号"); M.dates.forEach((d, i) => N(1, col(3 + i) + "1", ser(d)));
  RW.forEach((r, k) => { const rr = k + 2; S(1, "A" + rr, typ(r.type)); S(1, "B" + rr, r.name); M.dates.forEach((d, i) => { const v = M.rd(r, d); if (v != null) N(1, col(3 + i) + rr, NUM(v, sc(r))); }); });
  // ชีท 2: ใช้ไปรายวัน (สูตร)
  S(2, "A1", "损耗物"); S(2, "B1", "编号"); M.days.forEach((d, i) => F(2, col(3 + i) + "1", `${T1q}!${col(3 + i)}1`, ser(d)));
  RW.forEach((r, k) => { const rr = k + 2; S(2, "A" + rr, typ(r.type)); S(2, "B" + rr, r.name); M.days.forEach((d, i) => { const a = `${T1q}!${col(3 + i)}${rr}`, b = `${T1q}!${col(4 + i)}${rr}`, u = M.use(r, i); F(2, col(3 + i) + rr, `IF(OR(${a}="",${b}=""),"",${b}-${a})`, u == null ? "" : NUM(u, sc(r))); }); });
  // ชีท 3: สรุปหน่วยงาน
  const rowOf = id => RW.findIndex(r => r.id === id) + 2;
  S(3, "A1", "水、电、气日消耗汇总表"); S(3, "A2", "             日期\n区域"); M.days.forEach((d, i) => F(3, col(13 + i) + "2", `${D2}!${col(3 + i)}1`, ser(d)));
  let rr = 3;
  M.depts.forEach(g => {
    S(3, "A" + rr, UNITS[g.t]); rr++; const first = rr;
    g.areas.forEach(a => {
      S(3, "A" + rr, a.nm); a.ids.map(id => byId[id] && byId[id].name).filter(Boolean).forEach((n, k) => S(3, col(2 + k) + rr, n));
      M.days.forEach((d, i) => { const c = col(3 + i), inner = `SUM(SUMIF(${D2}!$B:$B,${D3}!$B${rr}:$L${rr},${D2}!${c}:${c}))`, v = a.vals[i]; g.t === "Water" ? F(3, col(13 + i) + rr, `IF(${inner}=0,"",${inner})`, v === 0 ? "" : v, true) : F(3, col(13 + i) + rr, inner, v, true); });
      rr++;
    });
    const last = rr - 1; S(3, "A" + rr, "Total");
    M.days.forEach((d, i) => { const c = col(3 + i), ref = col(13 + i) + rr, v = g.tot.vals[i]; g.t === "Water" ? F(3, ref, `IF(${D2}!${c}${rowOf("Water01")}=0,"",${D2}!${c}${rowOf("Water01")})`, v === 0 ? "" : v) : g.t === "Gas" ? F(3, ref, `${D2}!${c}${rowOf("Gas01")}`, v) : F(3, ref, `SUM(${col(13 + i)}${first}:${col(13 + i)}${last})`, v); });
    rr++;
  });
  // ประกอบชีท: สไตล์/ความสูงแถว/ความกว้างคอลัมน์ จากแม่แบบ
  const limit = { 1: 3 + nd, 2: 2 + nd, 3: 12 + nd };
  const cellX = (n, r, c, o, st) => {
    const ref = col(c) + r, a = st ? ` s="${st}"` : "";
    if (!o) return st ? `<c r="${ref}"${a}/>` : "";
    if (o.k === "s") return `<c r="${ref}"${a} t="inlineStr"><is><t xml:space="preserve">${X(o.v)}</t></is></c>`;
    if (o.k === "n") return `<c r="${ref}"${a}><v>${o.v}</v></c>`;
    const ft = `<f${o.a ? ` t="array" ref="${ref}"` : ""}>${X(o.f)}</f>`;
    return typeof o.v === "number" ? `<c r="${ref}"${a}>${ft}<v>${o.v}</v></c>` : `<c r="${ref}"${a} t="str">${ft}<v>${X(o.v || "")}</v></c>`;
  };
  const sheet = n => {
    const sh = T.sheets[n], defs = {}; sh.rows.forEach(x => defs[x[0]] = x);
    const maxr = Math.max(...sh.rows.map(x => x[0]), ...Object.keys(C[n]).map(Number)), maxc = Math.max(...Object.values(C[n]).flatMap(o => Object.keys(o).map(Number)));
    let sd = "";
    for (let r = 1; r <= maxr; r++) {
      const d = defs[r], cs = C[n][r] || {}, st = []; if (d) d[2].forEach(([s, k]) => { for (let i = 0; i < k; i++) st.push(s); });
      let cells = ""; const top = Math.max(st.length, ...Object.keys(cs).map(Number), 0);
      for (let c = 1; c <= top; c++) { const o = cs[c]; if (!o && c > limit[n]) continue; cells += cellX(n, r, c, o, st[c - 1] || 0); }
      if (cells || d) sd += `<row r="${r}"${d && d[1] ? " " + d[1] : ""}>${cells}</row>`;
    }
    return sh.head.replace("@DIM@", `A1:${col(Math.max(maxc, limit[n]))}${maxr}`) + "<sheetData>" + sd + "</sheetData>" + sh.tail;
  };
  const lastCol = col(12 + nd);
  const chart = x => x.replace(/<c:numCache>[\s\S]*?<\/c:numCache>/g, "").replace(/<c:strCache>[\s\S]*?<\/c:strCache>/g, "").replace(/\$U\$/g, "$" + lastCol + "$");
  const HD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  const files = [];
  Object.keys(T.files).forEach(p => files.push({ name: p, data: /^xl\/charts\/chart\d\.xml$/.test(p) ? chart(T.files[p]) : T.files[p] }));
  files.push({ name: "xl/workbook.xml", data: `${HD}<workbook ${NS}><bookViews><workbookView xWindow="-108" yWindow="-108" windowWidth="23256" windowHeight="12456" activeTab="2"/></bookViews><sheets><sheet name="${X(T1)}" sheetId="2" r:id="rId1"/><sheet name="${D2}" sheetId="7" r:id="rId2"/><sheet name="${D3}" sheetId="8" r:id="rId3"/></sheets><definedNames><definedName name="_xlnm.Print_Area" localSheetId="2">${D3}!$A$1:$Q$18</definedName></definedNames><calcPr calcId="191029" fullCalcOnLoad="1"/></workbook>` });
  [1, 2, 3].forEach(n => files.push({ name: `xl/worksheets/sheet${n}.xml`, data: sheet(n) }));
  const mn = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"][mo - 1];
  const url = URL.createObjectURL(zipStore(files)), el = document.createElement("a");
  el.href = url; el.download = `Meter ${mn} ${M.j.month.slice(0, 4)}.xlsx`; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast("ส่งออก Excel แล้ว 3 ชีท พร้อมกราฟ");
}
let sumOpen = {}; try { sumOpen = JSON.parse(ls.get("msumopen") || "{}"); } catch (e) {}
const isOpen = t => sumOpen[t] !== false;
function crc32(b) { let c, crc = -1; if (!crc32.t) { crc32.t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; crc32.t[n] = c >>> 0; } } for (let i = 0; i < b.length; i++) crc = crc32.t[(crc ^ b[i]) & 255] ^ (crc >>> 8); return (crc ^ -1) >>> 0; }
function zipStore(files) {
  const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
  const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  const d = new Date(), dd = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate(), tt = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
  files.forEach(f => {
    const nm = enc.encode(f.name), data = enc.encode(f.data), crc = crc32(data);
    const lh = Uint8Array.from([0x50, 0x4b, 3, 4, 20, 0, 0, 8, 0, 0, ...u16(tt), ...u16(dd), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nm.length), 0, 0]);
    parts.push(lh, nm, data);
    cd.push(Uint8Array.from([0x50, 0x4b, 1, 2, 20, 0, 20, 0, 0, 8, 0, 0, ...u16(tt), ...u16(dd), ...u32(crc), ...u32(data.length), ...u32(data.length), ...u16(nm.length), 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(off)]), nm);
    off += lh.length + nm.length + data.length;
  });
  const cdLen = cd.reduce((s, x) => s + x.length, 0);
  return new Blob([...parts, ...cd, Uint8Array.from([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(cdLen), ...u32(off), 0, 0])], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
function exportXlsx(j) {
  const rows = j.rows.filter(r => r.cur), X = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const str = (v, st) => `<c t="inlineStr"${st ? ` s="${st}"` : ""}><is><t xml:space="preserve">${X(v)}</t></is></c>`;
  let sd = `<row r="1">${["ประเภทมิเตอร์", "ชื่อมิเตอร์", "วันที่", "เลขมิเตอร์", "Picture", "Filler"].map(h => str(h, 1)).join("")}</row>`;
  rows.forEach((r, i) => { sd += `<row r="${i + 2}">${str(r.type)}${str(r.name)}${str(dmy(j.date))}<c><v>${r.cur.value}</v></c>${str("")}${str(r.cur.who)}</row>`; });
  const files = [
    { name: "[Content_Types].xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>' },
    { name: "_rels/.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
    { name: "xl/workbook.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Form collection results" sheetId="1" r:id="rId1"/></sheets></workbook>' },
    { name: "xl/_rels/workbook.xml.rels", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: "xl/styles.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs></styleSheet>' },
    { name: "xl/worksheets/sheet1.xml", data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><cols><col min="1" max="1" width="16" customWidth="1"/><col min="2" max="2" width="42" customWidth="1"/><col min="3" max="3" width="13" customWidth="1"/><col min="4" max="4" width="16" customWidth="1"/><col min="5" max="6" width="18" customWidth="1"/></cols><sheetData>' + sd + "</sheetData></worksheet>" }
  ];
  const url = URL.createObjectURL(zipStore(files)), el = document.createElement("a");
  el.href = url; el.download = `Meter_form_${j.date}.xlsx`; document.body.appendChild(el); el.click(); el.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast("ส่งออก Excel แล้ว " + rows.length + " แถว");
}
function paintSum() {
  const j = sumData, n = j.rows.filter(r => r.cur).length, grp = {};
  j.rows.forEach(r => (grp[r.type] = grp[r.type] || []).push(r));
  const miss = j.rows.length - n, types = ["Electricity", "Water", "Gas"].filter(t => grp[t]);
  let h = `<div class="hero sumhero"><div style="position:relative;z-index:1"><div class="eyebrow">สรุปเลขมิเตอร์ วันที่</div><h2 style="margin:2px 0 8px">${dmy(j.date)}</h2><div class="chips"><span class="chip">บันทึกแล้ว ${n}/${j.rows.length}</span>${miss ? `<button class="chip" id="fm" style="${sumMiss ? "background:#fff;color:#b45309" : ""}">${sumMiss ? "แสดงทั้งหมด" : "ดูเฉพาะที่ยังไม่มี " + miss}</button>` : ""}</div></div>
  <div class="hb-row"><button class="hb" id="cp">${ic("copy", "s")}คัดลอก</button><button class="hb" id="xl">${ic("dl", "s")}Export Excel</button></div></div>
  <div class="mnote" style="margin:0 0 8px">ใช้ไปของวัน = เลขวันถัดไป − เลขวันนี้ (สูตรเดียวกับไฟล์ 每日消耗)</div><div class="tools"><button id="tg">${types.every(isOpen) ? "ย่อทั้งหมด" : "ขยายทั้งหมด"}</button></div>`;
  types.forEach(t => { const open = isOpen(t); h += `<button class="gh${open ? "" : " shut"}" data-g="${t}"><span class="l">${ic("cd", "s")}${t}</span><span class="cnt">${grp[t].filter(r => r.cur).length}/${grp[t].length}</span></button>` + (open ? `<div class="card" style="padding:4px 12px;margin-top:0">` +
    `<div class="sgrid">` + grp[t].filter(r => !sumMiss || !r.cur).map(r => { const nx = r.next && r.next.date === shiftD(j.date, 1) ? r.next : null, used = r.cur && nx ? +(nx.value - r.cur.value).toFixed(3) : null, nm = String(r.name).replace(/\s+/g, " "), rest = nm.startsWith(r.id) ? nm.slice(r.id.length).trim() : nm;
      const sub = r.cur ? (used != null ? `<span class="${used < 0 ? "bad" : "use"}">ใช้ไป ${used}${used < 0 ? " ⚠ ตรวจเลข" : ""}</span>` : '<span class="wt">รอเลขวันถัดไป</span>') + ` · ${esc(r.cur.who)}` : "ยังไม่มีค่า";
      return `<div class="srow${r.cur ? "" : " miss"}" title="${esc(nm)}"><div class="sn"><div class="sl"><span class="sid">${esc(r.id)}</span><span class="snm">${esc(rest)}</span></div><small>${sub}</small></div><b>${r.cur ? r.cur.value : "—"}</b></div>`; }).join("") + "</div></div>" : ""); });
  $("#sumbody").innerHTML = h;
  const save = () => ls.set("msumopen", JSON.stringify(sumOpen));
  document.querySelectorAll(".gh").forEach(b => b.onclick = () => { sumOpen[b.dataset.g] = !isOpen(b.dataset.g); save(); paintSum(); });
  if ($("#fm")) $("#fm").onclick = () => { sumMiss = !sumMiss; paintSum(); };
  $("#tg").onclick = () => { const o = !types.every(isOpen); types.forEach(t => sumOpen[t] = o); save(); paintSum(); };
  $("#xl").onclick = () => { if (!n) return toast("ยังไม่มีค่าให้ส่งออก", 1); try { exportXlsx(j); } catch (e) { toast("ส่งออกไม่ได้: " + e.message, 1); } };
  $("#cp").onclick = async () => { const tsv = ["ประเภทมิเตอร์\tชื่อมิเตอร์\tวันที่\tเลขมิเตอร์"].concat(j.rows.filter(r => r.cur).map(r => [r.type, r.name, dmy(j.date), r.cur.value].join("\t"))).join("\n"); try { await navigator.clipboard.writeText(tsv); toast("คัดลอกแล้ว " + n + " แถว"); } catch (e) { toast("คัดลอกไม่ได้", 1); } };
}
function sendView() {
  refreshLast();
  $("#body").innerHTML = `<div id="hero"></div>
  <div class="card"><div class="drow"><span>วันที่ในรูป</span><input class="in" type="date" id="dt" value="${viewDay}" style="height:44px"></div>
  <div class="up" id="drop">${ic("up", "big")}<b>ถ่ายรูป / เลือกรูปมิเตอร์</b><div class="hint">เลือกได้หลายรูปพร้อมกัน หรือลากมาวางที่นี่</div>
  <input type="file" id="f" accept="image/&#42;" multiple hidden><button class="btn sm" id="pick" style="margin:0 auto">${ic("camera", "s")}เลือกรูป</button></div>
  <div class="err" id="ue"></div><div class="hint" id="prog" style="color:var(--mute);font-size:.85rem"></div><div id="okb" aria-live="polite"></div></div>
  <div class="smode" id="own"></div><div class="flt" id="flt"></div><div id="list"></div>`;
  $("#dt").onchange = e => { viewDay = e.target.value || today(); paintItems(); };
  $("#pick").onclick = () => $("#f").click(); $("#f").onchange = e => upload([...e.target.files]);
  const d = $("#drop"); d.ondragover = e => { e.preventDefault(); d.classList.add("on"); }; d.ondragleave = () => d.classList.remove("on");
  d.ondrop = e => { e.preventDefault(); d.classList.remove("on"); upload([...e.dataTransfer.files]); };
  paintItems();
}
function shrink(file) {
  return new Promise(async (res, rej) => {
    try { const bmp = await createImageBitmap(file); const s = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)); const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); const url = c.toDataURL("image/jpeg", .88); res({ url, b64: url.split(",")[1] }); }
    catch (e) { rej(new Error("เปิดรูปไม่ได้: " + file.name)); }
  });
}
let uploading = false;
const kick = () => { apiRaw("kick").catch(() => {}); };   // สั่งคลาวด์เริ่มอ่านทันที ไม่รอตัวตั้งเวลา
const sentMap = () => { try { return JSON.parse(ls.get("msent") || "{}"); } catch (e) { return {}; } };
async function fhash(f) { try { const d = await crypto.subtle.digest("SHA-256", await f.arrayBuffer()); return [...new Uint8Array(d)].slice(0, 12).map(x => x.toString(16).padStart(2, "0")).join(""); } catch (e) { return ""; } }
async function upload(files) {
  files = files.filter(f => /^image\//.test(f.type)); if (!files.length || uploading) return;
  uploading = true; const pk = $("#pick"); if (pk) pk.disabled = true;
  const box = h => { const e = $("#okb"); if (e) e.innerHTML = h; };
  const total = files.length, date = ($("#dt") && $("#dt").value) || today(), errs = [], sm = sentMap(), seen = new Set(), t0 = Date.now(); let n = 0, sent = 0, dup = 0;
  const busy = k => box(busyCard("กำลังส่งรูป", "อย่าปิดหน้านี้ จนกว่าจะขึ้นว่าส่งสำเร็จ", k, total, t0));
  try {
    for (const f of files) {
      busy(++n);
      try {
        const h = await fhash(f), old = h && sm[h];
        if (h && (seen.has(h) || (old && items.some(i => i.id === old.id)))) { dup++; continue; }   // รูปเดิมที่ส่งแล้วและยังอยู่ในรายการ
        if (h) seen.add(h);
        const s = await shrink(f), j = await api("upload", { filename: f.name.replace(/\.\w+$/, "") + ".jpg", mime: "image/jpeg", b64: s.b64, date, h });
        img[j.id] = s.url; if (j.dup) dup++; else if (++sent === 1) kick(); if (h) sm[h] = { id: j.id, t: t0 };
      } catch (e) { errs.push(f.name + ": " + e.message); }
    }
    Object.keys(sm).forEach(k => { if (t0 - sm[k].t > 3 * 864e5) delete sm[k]; }); ls.set("msent", JSON.stringify(sm));
  } finally { uploading = false; if ($("#pick")) $("#pick").disabled = false; if (sent) kick(); }
  const f2 = errs.length ? `<div class="ust-e"><b>ส่งไม่สำเร็จ <span class="bn">${errs.length}</span></b>${errs.slice(0, 3).map(x => `<small>${esc(x)}</small>`).join("")}<small>ลองเลือกรูปที่ส่งไม่สำเร็จใหม่อีกครั้ง</small></div>` : "";
  const foot = `<div class="ust-f"><button class="btn sm" id="seel">ดูรายการ</button><button class="x" id="clr">ปิด</button></div>`;
  if (sent) box(`<div class="upst ok"><div class="ust-h"><span class="ckc">${ic("check", "big")}</span><div><b>ส่งรูปสำเร็จแล้ว <span class="bn">${sent}</span></b><small>ไม่ต้องส่งซ้ำ ระบบกำลังอ่านรูปให้ ดูผลในรายการด้านล่าง</small></div></div>${dup ? `<div class="ust-n">ข้ามรูปที่เคยส่งแล้ว <span class="bn">${dup}</span></div>` : ""}${f2}${foot}</div>`);
  else if (dup && !errs.length) box(`<div class="upst info"><div class="ust-h"><span class="ckc">${ic("check", "big")}</span><div><b>รูปนี้ส่งไปแล้ว ไม่ต้องส่งซ้ำ</b><small>ดูในรายการด้านล่าง</small></div></div>${foot}</div>`);
  else if (errs.length) box(`<div class="upst bad"><div class="ust-h"><span class="ckc">${ic("warn", "big")}</span><div><b>ส่งไม่สำเร็จ <span class="bn">${errs.length}/${total}</span></b></div></div>${f2.replace(/<b>.*?<\/b>/, "")}</div>`);
  else box("");
  const sl = $("#seel"); if (sl) sl.onclick = () => { const l = $("#list"); if (l) l.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const cl = $("#clr"); if (cl) cl.onclick = () => box("");
  if (sent) { toast("✓ ส่งรูปสำเร็จแล้ว: " + sent); try { navigator.vibrate && navigator.vibrate(60); } catch (e) {} flt = "all"; }   // เปิดแท็บ "ทั้งหมด" ให้เห็นรูปที่เพิ่งส่ง (สถานะรออ่าน)
  else if (dup && !errs.length) toast("รูปนี้ส่งไปแล้ว ไม่ต้องส่งซ้ำ");
  else if (errs.length) toast("ส่งไม่สำเร็จ " + errs.length + " รูป", 1);
  const fi = $("#f"); if (fi) fi.value = ""; await refresh(); paintItems();
}

/* ---------- การ์ดรูป ---------- */
const SN = { waiting: "รออ่าน", reading: "กำลังอ่าน", done: "รอตรวจ", saved: "บันทึกแล้ว", error: "อ่านไม่สำเร็จ" };
function guess(it) { const r = it.result || {}; return it.pick != null ? it.pick : (r.label && mById(r.label) ? r.label : ""); }
function rawOf(it) { const r = it.result || {}; return it.val != null ? it.val : (r.value != null ? r.value : (r.suggest != null ? r.suggest : "")); }
/* ตัวอ่านใส่เลขที่ผิดรูปแบบ (หลักเกิน/จุดทศนิยมผิดที่) → แอปแก้ให้ตามรูปแบบเดิมของมิเตอร์ แล้วให้คนยืนยันกับรูปอีกครั้ง */
/* ค่าที่กรอก/บันทึกเป็นจำนวนเต็ม (ตัดทศนิยม ไม่ปัดขึ้น) ยกเว้น MDB-01..03 ที่เก็บหาร 1000; ตัดหลังแก้ตำแหน่งจุด ไม่ให้หลักหาย */
const DEC_KEEP = ["MDB-01", "MDB-02", "MDB-03"];
const whole = (id, x) => DEC_KEEP.includes(id) || x === "" || x == null || !isFinite(Number(x)) ? x : String(Math.floor(Number(x) + 1e-6));
/* ข้อความ "อ่านได้" ตัดทศนิยมทิ้งเหมือนค่าที่กรอก (ยกเว้นมิเตอร์ MDB-01..03 ตามป้ายที่ AI อ่านได้) */
function shownText(it) { const r = it.result || {}, t = String(r.suggest_text || r.text || ""); return DEC_KEEP.includes(guess(it)) || DEC_KEEP.includes(r.label) ? t : t.replace(/^(\D*\d+)\.\d*/, "$1"); }
function autoFix(it) { if (it.val != null || it.ack) return null; const raw = rawOf(it), mid = guess(it); if (raw === "" || !mid || !last[mid]) return null; const f = fmtCheck(last[mid].value, String(raw)); return f.fix ? { from: String(whole(mid, raw)), to: String(whole(mid, f.fix)), why: f.warns[0] } : null; }
function valOf(it) { const a = autoFix(it); return whole(guess(it), a ? a.to : rawOf(it)); }
/* ตรวจรูปแบบเลขเทียบค่าครั้งก่อนของมิเตอร์เดียวกัน: จำนวนหลักหน้าจุด, หลักหน้าสุด, ทศนิยม; ถ้าจำนวนหลักรวมเท่าเดิมให้เสนอย้ายจุดทศนิยมให้ */
function fmtCheck(prev, str) {
  const pm = /^(\d+)(?:\.(\d+))?$/.exec(String(prev)), sm = /^(\d+)(?:\.(\d*))?$/.exec(String(str).trim());
  if (!pm || !sm) return { warns: [], fix: null };
  const ints = pm[1].length, dec = (pm[2] || "").length, pn = Number(prev), pre = pm[1].slice(0, Math.max(1, ints - 5));
  const ip = sm[1].replace(/^0+(?=\d)/, ""), fp = sm[2] || "", warns = [], val = Number(ip + "." + (fp || "0"));
  const plausible = x => x >= pn && x <= pn * 1.15 + 5;   // เพิ่มขึ้นตามปกติ (รวมกรณีเลขขึ้นหลักใหม่ เช่น 999739 → 1000404)
  if (plausible(val)) return { warns: [], fix: null };
  if (ints >= 4 && ip.length !== ints) warns.push(`ปกติ ${ints} หลักหน้าจุดทศนิยม แต่ได้ ${ip.length} หลัก`);
  else if (ints >= 4 && !ip.startsWith(pre)) warns.push(`หลักหน้าไม่เหมือนครั้งก่อน (ครั้งก่อนขึ้นต้น ${pre})`);
  if (dec > 0 && (fp.length > dec + 1 || (ints >= 4 && fp.length <= dec - 2))) warns.push(`ปกติ ทศนิยม ${dec} ตำแหน่ง แต่ได้ ${fp.length}`);
  let fix = null;
  if (warns.length) {
    const D = (ip + fp).replace(/^0+(?=\d)/, "");
    for (const d of dec ? [dec] : [0, 1]) {   // ค่าเดิมเป็นจำนวนเต็ม (ยังไม่รู้ทศนิยม): ลองไม่มีทศนิยม หรือ 1 ตำแหน่ง (หลักแดงของมิเตอร์น้ำ)
      if (D.length !== ints + d) continue;
      const c = D.slice(0, ints) + (d ? "." + D.slice(ints) : "");
      if (plausible(Number(c)) && c !== String(str).trim()) { fix = c; break; }
    }
  }
  return { warns, fix };
}
let evMemo = null;   // จำผลตรวจเฉพาะระหว่างวาดรายการรอบเดียว (paintItems เรียกซ้ำหลายจุดต่อรูป)
function evalItem(it) {
  if (!evMemo) return evalRaw(it);
  let x = evMemo.get(it); if (!x) evMemo.set(it, x = evalRaw(it)); return x;
}
function evalRaw(it) {
  const r = it.result || {}, mid = guess(it), val = valOf(it), v = Number(val);
  let html = "", bad = false, rngBad = false;
  const msg = (k, ico, t) => html += `<div class="msg ${k}">${ic(ico, "s")}<span>${t}</span></div>`;
  if (!mid) msg("warn", "warn", r.rawLabel ? `ป้ายในรูปเขียนว่า ${esc(r.rawLabel)} ซึ่งไม่มีในรายการมิเตอร์ กรุณาเลือกเอง` : "ไม่เห็นป้ายมิเตอร์ในรูป กรุณาเลือกเอง");
  if (r.maxed) msg("warn", "warn", "อ่านซ้ำครบ 3 ครั้งแล้ว ตรวจรูปและกรอกเลขเอง");
  const neg = !!(mid && last[mid] && last[mid].date < it.date && val !== "" && isFinite(v) && v < Number(whole(mid, last[mid].value)));   // มิเตอร์สะสม: ค่าลดลงบันทึกไม่ได้
  if (neg) { bad = true; msg("bad", "warn", "ค่าน้อยกว่าครั้งก่อน บันทึกไม่ได้ ถ้าค่าครั้งก่อนผิดให้หัวหน้าแก้ที่หน้าสรุปเดือน"); }
  if (r.how === "cloud") msg("warn", "warn", "อ่านโดย AI บนคลาวด์ ตรวจเลข/ทศนิยมกับรูป");
  if (r.how === "disagree") msg("warn", "warn", "การอ่านสองวิธีไม่ตรงกัน ดูรูปแล้วเลือกค่าที่ถูก");
  else if (r.value == null && r.suggest != null) msg("warn", "warn", "ข้อเสนอจากตัวอ่าน ตรวจเลข/ทศนิยมกับรูป");
  else if (r.value == null) msg("bad", "warn", "อ่านเลขไม่ได้ กรอกเอง");
  if (val === "" || !isFinite(v) || v < 0) bad = true;
  else if (mid && last[mid]) { const p = { ...last[mid], value: Number(whole(mid, last[mid].value)) };
    if (v < p.value) { msg("bad", "warn", `น้อยกว่าครั้งก่อน (${p.value} ณ ${p.date})`); }
    else if (v === p.value) msg("warn", "warn", `เท่ากับครั้งก่อน (${p.date}) มิเตอร์หยุดหรืออ่านซ้ำ?`);
    else msg("ok", "check", `ครั้งก่อน ${p.value} (${p.date}) เพิ่ม ${+(v - p.value).toFixed(3)}${p.d != null ? ` · ปกติวันละ ${p.d}` : ""}`);
    if (p.d != null && v > p.value) { const gap = Math.max(1, Math.round((Date.parse(it.date) - Date.parse(p.date)) / 864e5) || 1), per = Math.max(p.d * 4, (p.p || 0) * 1.5, p.value * 0.005, 5);
      if (v - p.value > per * gap) { rngBad = true; msg("warn", "warn", `เพิ่มขึ้น ${+(v - p.value).toFixed(2)} เกินปกติ (ปกติราว ${p.d} ต่อวัน) ตรวจกับรูป`); } } }
  if (val !== "" && isFinite(v) && mid && last[mid]) { const f = fmtCheck(Number(whole(mid, last[mid].value)), String(val));
    f.warns.forEach(w => msg("warn", "warn", w));
    const fx = f.fix && String(whole(mid, f.fix)); if (fx && fx !== String(val)) html += `<button class="fixb" data-v="${esc(fx)}">ใช้ค่า ${esc(fx)}</button>`; }
  if (r.quota) msg("warn", "warn", "โควตา AI คลาวด์เต็ม จะอ่านใหม่เองหลังรีเซ็ต หรือกรอกเลขเองได้");
  if (r.fixedFrom != null) msg("warn", "warn", `AI แก้เลขจาก ${esc(String(r.fixedFrom))} ตามประวัติของมิเตอร์ ตรวจกับรูป`);
  const holdCk = it.val == null && !it.ack && r.check;
  if (r.check && it.val == null) { msg("warn", "warn", esc(r.check)); if (holdCk && r.value != null && !neg) html += `<button class="fixb" data-v="${esc(String(whole(mid, r.value)))}" data-ack="1">ยืนยันค่า ${esc(String(whole(mid, r.value)))}</button>`; }
  const af = autoFix(it);
  const hold = (holdCk || (rngBad && !it.ack && !af));
  if (rngBad && !it.ack && !af && !(holdCk && r.value != null)) html += `<button class="fixb" data-v="${esc(String(val))}" data-ack="1">ยืนยันค่า ${esc(String(val))}</button>`;
  if (af) html = `<div class="msg warn">${ic("warn", "s")}<span>AI แก้เลขให้ตามรูปแบบเดิมของมิเตอร์: ${esc(af.from)} → ${esc(af.to)} ตรวจกับรูป</span></div><button class="fixb alt" data-v="${esc(af.from)}" data-ack="1">ใช้ค่าเดิม ${esc(af.from)}</button>` + html;
  if (it.dup) msg("warn", "warn", it.dup);
  if (it.inSheet != null && mid && mid === r.label) { bad = true; msg("bad", "warn", `ในชีทมีค่า ${it.inSheet} ของมิเตอร์นี้วันที่นี้แล้ว จึงไม่บันทึกซ้ำ (รูปนี้อ่านได้ ${esc(String(val))}) ถ้าค่าในชีทผิดให้แก้ที่หน้าสรุปเดือน หรือลบรูปนี้`); }   // ชีทมีค่าอยู่แล้วแต่ไม่ตรงกับรูป: ให้คนตัดสิน ไม่นับเป็นพร้อมบันทึก
  return { html, need: bad || !mid, can: !!mid && !bad && !hold };
}
function card(it) {
  const r = it.result || {};
  const dx = it.status === "done" && canEdit(it) ? evalItem(it) : null, rdy = dx && dx.can;
  const th = `<img class="th${img[it.id] ? "" : " ld"}" data-img="${it.id}" src="${img[it.id] || "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"}" alt="">`;
  const meta = `${rdy ? `<input type="checkbox" class="sel" ${it.sel ? "checked" : ""}>` : ""}<span class="st ${rdy ? "ready" : it.status === "done" ? "chk" : it.status}">${rdy ? "พร้อมบันทึก" : it.status === "done" ? "รอยืนยัน" : (SN[it.status] || it.status)}</span><span class="fn"><b class="by${it.user === me.user ? " me" : ""}">${it.user === me.user ? "คุณ" : esc(it.user)}</b> · ${esc(dmy(it.date).slice(0, 5))} · ${esc(it.file)}</span>`;
  const dck = flt === "check" && canDel(it) && it.status !== "saved" ? `<input type="checkbox" class="dsel" ${it.dsel ? "checked" : ""} title="เลือกเพื่อลบ">` : "";
  const rmb = dck + (canDel(it) ? `<button class="x rm" title="ลบรูป">${ic("trash", "s")}</button>` : "");
  if (it.status === "saved") {
    const sv = it.saved || { meter: r.label || "", value: it.val }, m = mById(sv.meter);
    return `<div class="card r sv" data-id="${it.id}">${th}<div class="rb"><div class="rt">${meta}</div><div class="saved-row"><span>${ic("check", "s")} ${esc(sv.meter)}${m ? " · " + esc(m.name) : ""}${sv.by ? `<small class="sby"> · บันทึกโดย ${esc(sv.by)}</small>` : ""}</span><b>${esc(sv.value != null ? sv.value : "")}</b></div></div></div>`;
  }
  if (it.status === "done" && !canEdit(it)) {
    return `<div class="card r" data-id="${it.id}">${th}<div class="rb"><div class="rt">${meta}${rmb}</div><div class="raw">อ่านได้: ${esc(shownText(it) || "—")}</div><div class="msg warn">รอ ${esc(it.user)} หรือหัวหน้า/ผู้ดูแลตรวจและบันทึก</div></div></div>`;
  }
  if (it.status === "done") {
    const x = dx, mid = guess(it);
    return `<div class="card r" data-id="${it.id}">${th}<div class="rb"><div class="rt">${meta}${rmb}</div>
    <div class="ctl"><select class="in m">${'<option value="">— เลือกมิเตอร์ —</option>' + ["Electricity", "Water", "GAS"].map(t => `<optgroup label="${t}">` + METERS.filter(m => m.type === t).map(m => `<option value="${m.id}"${m.id === mid ? " selected" : ""}>${m.id} · ${esc(m.name)}</option>`).join("") + "</optgroup>").join("")}</select>
    <input class="in v" inputmode="decimal" value="${esc(valOf(it))}" placeholder="เลขมิเตอร์"></div>
    <div class="raw">อ่านได้: ${esc(shownText(it) || "—")}${r.how ? " · " + esc(r.how) : ""}</div>
    <div class="ca">${x.html}</div></div></div>`;
  }
  return `<div class="card r" data-id="${it.id}">${th}<div class="rb"><div class="rt">${meta}${rmb}</div>${it.status === "error" ? `<div class="msg bad">${esc(r.error || "")}</div>` : ""}</div></div>`;
}
const isReady = i => i.status === "done" && canEdit(i) && evalItem(i).can;
const FL = { check: i => (i.status === "done" && !isReady(i)) || i.status === "error", ready: isReady, saved: i => i.status === "saved", all: () => true };
const FT = [["check", "รอยืนยัน"], ["ready", "พร้อมบันทึก"], ["saved", "บันทึกแล้ว"], ["all", "ทั้งหมด"]];
function paintFlt() {
  const mineN = dayItems().filter(i => i.user === me.user).length;
  $("#own").innerHTML = `<button data-o="all" class="${ownF === "all" ? "on" : ""}">ทุกคน ${dayItems().length}</button><button data-o="me" class="${ownF === "me" ? "on" : ""}">ของฉัน ${mineN}</button>`;
  document.querySelectorAll("#own button").forEach(b => b.onclick = () => { ownF = b.dataset.o; ls.set("mown", ownF); paintItems(); });
  $("#flt").innerHTML = FT.map(([k, t]) => `<button class="${flt === k ? "on" : ""}" data-k="${k}">${t} ${vis().filter(FL[k]).length}</button>`).join("");
  document.querySelectorAll("#flt button").forEach(b => b.onclick = () => { flt = b.dataset.k; paintItems(); });
}
/* ลำดับเดียวกับหน้าสรุป: น้ำ → ก๊าซ → ไฟฟ้า แต่ละชนิดตามทะเบียนมิเตอร์; รูปที่บันทึกแล้วใช้รหัสมิเตอร์ที่บันทึกจริง */
let rankMap = null;
function sumRank(id) { if (!rankMap) { rankMap = new Map(); [...METERS].sort((a, b) => TORD.indexOf(a.type === "GAS" ? "Gas" : a.type) - TORD.indexOf(b.type === "GAS" ? "Gas" : b.type)).forEach((m, k) => rankMap.set(m.id, k)); } return rankMap.get(id); }
function paintItems() {
  const L = $("#list"); if (!L) return;
  if (!window.__fltSet) { window.__fltSet = 1; if (!items.some(FL.check) && items.some(FL.ready)) flt = "ready"; }
  const mi = it => { const k = sumRank(it.status === "saved" && it.saved ? it.saved.meter : guess(it)); return k === undefined ? (flt === "check" ? -1 : 9999) : k; };   // เรียงตามลำดับมิเตอร์ในแบบฟอร์ม; ยังไม่รู้มิเตอร์ → ขึ้นบนในแท็บรอยืนยัน (ให้เห็นก่อน) ไม่งั้นไว้ท้าย
  const list = vis().filter(i => FL[flt](i) || (lbEl && lbIds.includes(i.id))).sort((a, b) => (mi(a) - mi(b)) || String(a.sent || "").localeCompare(String(b.sent || "")) || (a.id > b.id ? 1 : -1));
  evMemo = new Map();
  paintFlt();
  const oth = items.filter(i => i.date !== viewDay && i.status !== "saved").length;
  const dl = flt === "check" || flt === "ready" ? list.filter(canDel) : [];
  const dtool = dl.length ? `<div class="brow" id="dtool" style="margin-bottom:10px"><button class="btn sec" id="dall"></button><button class="btn" id="ddel" style="background:var(--bad)"></button></div>` : "";
  const rd = vis().filter(i => (i.status === "waiting" || i.status === "reading") && !stale(i));
  const reading = rd.length ? busyCard(`AI กำลังอ่านรูป ${rd.length} รูป`, "ผลจะขึ้นในรายการเอง ไม่ต้องส่งซ้ำ", 0, 0, Math.min(...rd.map(i => sentMs(i.sent) || Date.now()))) : "";
  L.innerHTML = reading + dtool + (list.length ? list.map(card).join("") : '<div class="empty">ไม่มีรายการของวันที่ ' + dmy(viewDay) + '</div>') + (oth ? `<div class="hint" style="text-align:center;margin:10px 0">มีรายการค้างของวันอื่น ${oth} รูป (เปลี่ยนวันที่ด้านบนเพื่อดู)</div>` : "");
  list.forEach(wire); paintHero(); paintBar(); wireDel(dl);
  evMemo = null; lbSync();
}
let deleting = false, updDel = null;
/* ลบหลายรูป: แท็บรอยืนยันใช้ช่องติ๊กของการลบ (dsel); แท็บพร้อมบันทึกใช้ช่องติ๊กเดียวกับการบันทึก (sel) → ติ๊กแล้วเลือกได้ว่าจะบันทึกหรือลบ */
function wireDel(dl) {
  updDel = null;
  const A = $("#dall"), D = $("#ddel"); if (!A) return;
  const ready = flt === "ready", key = ready ? "sel" : "dsel", box = "#list ." + key, picked = () => dl.filter(i => i[key] && (!ready || isReady(i)));
  const upd = () => { const n = picked().length; A.textContent = n && n === dl.length ? "ไม่เลือกเลย" : "เลือกทั้งหมด (" + dl.length + ")"; D.textContent = deleting ? "กำลังลบ…" : "ลบที่เลือก (" + n + ")"; D.disabled = !n || deleting; D.style.opacity = D.disabled ? .5 : 1; };
  const ticks = () => document.querySelectorAll(box).forEach(c => { const it = items.find(x => x.id === c.closest(".card").dataset.id); c.checked = !!(it && it[key]); });
  if (ready) updDel = upd; else document.querySelectorAll(box).forEach(c => c.onchange = () => { const it = items.find(x => x.id === c.closest(".card").dataset.id); if (it) it.dsel = c.checked; upd(); });
  A.onclick = () => { const v = picked().length !== dl.length; dl.forEach(i => i[key] = v); ticks(); upd(); if (ready) paintBar(); };
  D.onclick = async () => {
    const sel = picked(); if (!sel.length || deleting || saving) return;
    if (!confirm("ลบรูปที่เลือก " + sel.length + " รูป? (ลบแล้วเอากลับไม่ได้)")) return;
    deleting = true; upd(); let ok = 0, bad = 0;
    try { const r = await api("remove", { ids: sel.map(i => i.id) }); ok = r.n; bad = r.bad; } catch (e) { bad = sel.length; }
    deleting = false; try { await refresh(); } catch (e) {} paintItems(); toast("ลบแล้ว " + ok + " รูป" + (bad ? " · ลบไม่ได้ " + bad : ""), bad ? 1 : 0);
  };
  upd();
}
/* หน้าตรวจทุกหน้า (มิเตอร์ ภาษีซื้อ ภาษีขาย) ใช้แถบสถานะและกล่องวางไฟล์แบบเดียวกัน */
/* เลขแบบหน้าปัดมิเตอร์ (หลักสุดท้ายพื้นขาวเลขแดงเหมือนมิเตอร์จริง) */
const odo = (n, total) => `<span class="odo" translate="no" role="img" aria-label="${n}">${String(n).padStart(Math.max(2, String(total).length), "0").split("").map(d => `<i aria-hidden="true">${d}</i>`).join("")}</span>`;
function stageHero(label, saved, total, chips) {
  const pct = total ? saved / total : 0, circ = 2 * Math.PI * 38;
  return `<div class="hero"><div><div class="eyebrow">${label}</div><h2 class="odoh">${odo(saved, total)}<small>/ ${total} บันทึกแล้ว</small></h2><div class="chips">${chips.map(([t, n]) => `<span class="chip">${t} ${n}</span>`).join("")}</div></div>
  <svg class="ring" viewBox="0 0 92 92"><circle class="rb" cx="46" cy="46" r="38"/><circle class="rf" cx="46" cy="46" r="38" stroke-dasharray="${circ}" stroke-dashoffset="${circ * (1 - pct)}"/><text x="46" y="52" text-anchor="middle">${Math.round(pct * 100)}%</text></svg></div>`;
}
const dropZone = (id, title, hint, file, accept, pick, btn) => `<div class="up" id="${id}">${ic("up", "big")}<b>${title}</b><div class="hint">${hint}</div><input type="file" id="${file}" accept="${accept}" multiple hidden><button class="btn sm" id="${pick}" style="margin:0 auto">${ic("camera", "s")}${btn}</button></div>`;
const monthName = m => `${m.slice(5)}/${m.slice(0, 4)}`;
function taxHero(sel, month, list, groups, waiting) {
  const n = k => list.filter(groups[k]).length;
  putHtml(sel, stageHero(`เดือน ${monthName(month)}`, n("saved"), list.length, [["รออ่าน", waiting], ["รอยืนยัน", n("check")], ["พร้อมบันทึก", n("ready")]]));
}
const txHero = () => { badge(); if (txData) taxHero("#txhero", txData.month, txData.items, TXF, txQueue); };
const sxHero = () => { badge(); if (sxData) taxHero("#sxhero", sxData.month, sxData.items, SXF, sxQueue); };
let txQueue = 0, sxQueue = 0;   // ไฟล์ที่ยังรอ AI อ่าน
function paintHero() {
  const H = $("#hero"); if (!H) return;
  const day = dayItems(), n = day.length, s = day.filter(i => i.status === "saved").length, w = day.filter(i => i.status === "waiting" || i.status === "reading").length, oth = day.filter(i => i.status === "done" && i.user !== me.user).length;
  H.innerHTML = (wk.online || !items.some(i => i.manual) ? "" : `<div class="msg warn offl">${ic("warn", "s")}<span>ระบบอ่านรูปอัตโนมัติยังไม่ตอบ รูปที่รอเกิน 2 นาทีให้กรอกเลขเองจากรูป</span></div>`) + stageHero(`วันที่ ${dmy(viewDay)}`, s, n, [["รออ่าน", w], ["รอยืนยัน", day.filter(FL.check).length], ["พร้อมบันทึก", day.filter(FL.ready).length]].concat(oth ? [["ของคนอื่น", oth]] : []));
}
function bulk() { const rd = items.filter(isReady); rd.forEach(i => { if (!i.sel) i.sel = false; }); return { rd, sel: rd.filter(i => i.sel), wait: items.filter(i => i.status === "done" && canEdit(i)).length - rd.length, busy: items.filter(i => i.status === "waiting" || i.status === "reading").length }; }
function paintBar() {
  const B = $("#barbox"); if (!B) return;
  if (tab !== "send") { B.innerHTML = ""; return; }
  const b = bulk();
  if (updDel) updDel();
  if (!b.rd.length && !b.wait && !b.busy) { B.innerHTML = ""; return; }
  const can = b.sel.length && !saving, allSel = b.rd.length && b.sel.length === b.rd.length;
  const hint = saving ? "กำลังบันทึก…" : !b.rd.length ? `ยังไม่มีรูปพร้อมบันทึก (รอยืนยัน ${b.wait}${b.busy ? " · รออ่าน " + b.busy : ""})` : !b.sel.length ? `ติ๊กเลือกรูปที่พร้อม แล้วกดบันทึก (พร้อม ${b.rd.length} · รอยืนยัน ${b.wait}${b.busy ? " · รออ่าน " + b.busy : ""})` : `เลือก ${b.sel.length} จากพร้อม ${b.rd.length} · รอยืนยัน ${b.wait}${b.busy ? " · รออ่าน " + b.busy : ""}`;
  B.innerHTML = `<div class="bar"><div><div class="brow"><button class="btn sec" id="selall" ${b.rd.length ? "" : "disabled"}>${allSel ? "ไม่เลือกเลย" : "เลือกที่พร้อมทั้งหมด (" + b.rd.length + ")"}</button><button class="btn ${can ? "ok" : ""}" id="all" ${can ? "" : "disabled"}>${ic("check")}บันทึก<span class="cn"> (${b.sel.length})</span></button></div><div class="hint">${hint}</div></div></div>`;
  $("#all").onclick = saveAll;
  $("#selall").onclick = () => { const v = !allSel; b.rd.forEach(i => i.sel = v); document.querySelectorAll(".card .sel").forEach(c => { const it = items.find(x => x.id === c.closest(".card").dataset.id); c.checked = !!(it && it.sel); }); paintBar(); };
}
async function saveAll() {
  if (saving) return; const b = bulk(); if (!b.sel.length) return;
  saving = true; paintBar();
  try {
    const j = await api("confirmAll", { items: b.sel.map(i => ({ id: i.id, meter: guess(i), value: Number(valOf(i)), date: i.date, how: (i.result || {}).how || "manual" })) });
    let ok = 0, already = 0, dup = 0, err = 0, cut = 0;
    j.results.forEach(r => {
      const it = items.find(x => x.id === r.id); if (!it) return; it.sel = false;
      if (r.status === "saved") { ok++; it.status = "saved"; it.saved = r.saved; const mm = r.saved.meter; if (!last[mm] || last[mm].date <= r.saved.date) last[mm] = { date: r.saved.date, value: r.saved.value }; }
      else if (r.status === "already") { already++; it.status = "saved"; it.saved = r.saved; }
      else if (r.status === "dup" && r.same) { cut++; const k = items.indexOf(it); if (k >= 0) items.splice(k, 1); }   // ค่าเท่าที่มีในชีทแล้ว: หลังบ้านตัดรูปออกให้
      else if (r.status === "dup") { dup++; it.dup = `มีค่าของมิเตอร์นี้วันที่นี้อยู่ในชีทแล้ว (${r.value}) จึงไม่บันทึกซ้ำ ลบรูปนี้หรือเปลี่ยนวันที่`; }
      else { err++; it.dup = "บันทึกไม่ได้: " + (r.msg || ""); }
    });
    const parts = []; if (ok) parts.push(`บันทึกแล้ว ${ok} รายการ`); if (already) parts.push(`เคยบันทึกแล้ว ${already} (ไม่บันทึกซ้ำ)`); if (cut) parts.push(`ตัดรูปซ้ำที่บันทึกแล้ว ${cut}`); if (dup) parts.push(`ซ้ำกับในชีท ${dup}`); if (err) parts.push(`ผิดพลาด ${err}`);
    toast((ok || already ? "✓ " : "") + parts.join(" · "), dup || err ? 1 : 0);
  } catch (e) { toast(e.message, 1); }
  saving = false; paintItems();
}
/* ดูรูปเต็มจอ: ปิดได้ด้วยปุ่ม X, แตะพื้นหลัง, ปุ่มย้อนกลับของมือถือ หรือ Esc
   เลื่อนไปรายการก่อนหน้า/ถัดไปได้โดยไม่ต้องปิด (ปุ่ม, ลูกศรซ้ายขวา, Enter ในช่องเลข, ปัดรูป) ตามลำดับรายการที่เห็นตอนเปิด */
let lbEl = null, lbId = "", lbIds = [], lbMoved = false;
function closeLb(fromPop) {
  if (!lbEl) return; const id = lbId, moved = lbMoved;
  lbEl.remove(); lbEl = null; lbId = ""; lbIds = []; lbMoved = false; document.body.classList.remove("lbo");
  if (!fromPop && history.state && history.state.lb) history.back();
  paintItems();   // ระหว่างเปิดดู การ์ดที่ย้ายแท็บแล้วถูกค้างไว้ จัดรายการใหม่ตอนปิด
  if (moved) setTimeout(() => { const c = document.querySelector(`.card[data-id="${id}"]`); if (c && !lbEl) c.scrollIntoView({ block: "center" }); }, 80);
}
const fullImg = {}, fullReq = {};
const redoFns = {};
function loadFull(id) { if (fullImg[id]) return Promise.resolve(fullImg[id]); return fullReq[id] || (fullReq[id] = api("img", { id, full: 1 }).then(j => fullImg[id] = `data:${j.mime};base64,${j.b64}`).finally(() => { delete fullReq[id]; })); }
function edCtx(id) { const c = document.querySelector(`.card[data-id="${id}"]`); return c && c.querySelector(".v") ? { c, v: c.querySelector(".v"), m: c.querySelector(".m"), ca: c.querySelector(".ca") } : null; }
function lbStep(n) {   // ข้ามรูปที่ถูกลบไปแล้วระหว่างดู
  let k = lbIds.indexOf(lbId) + n; while (lbIds[k] && !items.some(i => i.id === lbIds[k])) k += n;
  return lbIds[k] || "";
}
function lbGo(n) { const id = lbEl && lbStep(n); if (id) { lbMoved = true; lbShow(id); } }
function lbShow(id) {
  lbId = id;
  const im = lbEl.querySelector("img"), box = lbEl.querySelector(".lbi"), have = fullImg[id] || img[id];
  im.style.visibility = have ? "" : "hidden"; if (have) im.src = have; box.classList.toggle("ld", !have); box.scrollTop = box.scrollLeft = 0;
  if (!fullImg[id]) loadFull(id).then(u => { if (lbEl && lbId === id) { im.src = u; im.style.visibility = ""; box.classList.remove("ld"); } }).catch(() => { if (lbEl && lbId === id) { box.classList.remove("ld"); if (!have) toast("เปิดรูปไม่ได้", 1); } });
  const nx = lbStep(1); if (nx) loadFull(nx).catch(() => {});   // โหลดรูปถัดไปรอไว้
  lbSync(true);
}
function lbSync(force) {   // ช่องในแถบล่างผูกกับช่องในการ์ด (เหตุการณ์เดียวกัน ตรวจเงื่อนไขชุดเดียวกัน)
  if (!lbEl) return; const it = items.find(i => i.id === lbId), q = s => lbEl.querySelector(s), x = edCtx(lbId);
  const live = lbIds.filter(i => items.some(z => z.id === i));
  q(".lbn").hidden = live.length < 2; q(".lbc").textContent = `${live.indexOf(lbId) + 1} / ${live.length}`;
  q(".lbp").disabled = !lbStep(-1); q(".lbf").disabled = !lbStep(1);
  const pm = q(".m2"), pv = q(".v2"), pg = q(".lbm"), st = q(".lbst"), ck = q(".lbk"), rdy = !!(it && x && isReady(it));
  pm.hidden = pv.hidden = !x; ck.hidden = !rdy; ck.querySelector("input").checked = !!(rdy && it.sel);
  st.hidden = rdy; st.textContent = !it ? "" : it.status === "done" ? "รอยืนยัน" : (SN[it.status] || it.status); st.className = "lbst st " + (it && it.status === "done" ? "chk" : it ? it.status : "");
  if (x) { if (pm.innerHTML !== x.m.innerHTML) pm.innerHTML = x.m.innerHTML; pm.value = x.m.value; if (force || document.activeElement !== pv) pv.value = x.v.value; if (pg.innerHTML !== x.ca.innerHTML) pg.innerHTML = x.ca.innerHTML; if (force) pg.scrollTop = 0; return; }
  const sv = it && it.status === "saved" && it.saved;
  pg.innerHTML = !it ? '<div class="msg warn">รูปนี้ถูกลบแล้ว</div>' : sv ? `<div class="msg ok">${ic("check", "s")}<span>${esc(sv.meter)} · ${esc(sv.value != null ? sv.value : "")}</span></div>` : it.status === "error" ? `<div class="msg bad">${esc((it.result || {}).error || "")}</div>` : it.status === "done" ? `<div class="msg warn">รอ ${esc(it.user)} หรือหัวหน้า/ผู้ดูแลตรวจและบันทึก</div>` : "";
}
function openLb(id) {
  if (!id || lbEl) return;
  lbIds = [...document.querySelectorAll("#list .card[data-id]")].map(c => c.dataset.id);
  lbEl = document.createElement("div"); lbEl.id = "lb";
  lbEl.innerHTML = `<button class="lbx" aria-label="ปิด">${ic("x")}</button><div class="lbi"><img alt=""></div><div class="lbe"><div class="lbn"><button class="lbp">${ic("cl")}<span>ก่อนหน้า</span></button><div class="lbc"></div><button class="lbf"><span>ถัดไป</span>${ic("cr")}</button></div><div class="lbr"><select class="in m2"></select><input class="in v2" inputmode="decimal" enterkeyhint="next" placeholder="เลขมิเตอร์"><span class="lbst st"></span><label class="lbk"><input type="checkbox"><span>เลือกบันทึก</span></label><button class="lbd">เสร็จ</button></div><div class="lbm"></div></div>`;
  document.body.appendChild(lbEl); document.body.classList.add("lbo");
  try { history.pushState({ lb: 1 }, ""); } catch (e) {}
  const q = s => lbEl.querySelector(s), pm = q(".m2"), pv = q(".v2"), pg = q(".lbm"), box = q(".lbi");
  lbEl.onclick = e => { if (!e.target.closest("img") && !e.target.closest(".lbe")) closeLb(); };
  q(".lbp").onclick = () => lbGo(-1); q(".lbf").onclick = () => lbGo(1); q(".lbd").onclick = () => closeLb();
  pv.oninput = () => { const x = edCtx(lbId); if (!x) return; x.v.value = pv.value; x.v.dispatchEvent(new Event("input")); lbSync(); };
  pv.onkeydown = e => { if (e.key === "Enter" && !e.isComposing) { e.preventDefault(); lbGo(1); } };
  pm.onchange = () => { const x = edCtx(lbId); if (!x) return; x.m.value = pm.value; x.m.dispatchEvent(new Event("change")); lbSync(); };
  pg.onclick = e => { const b = e.target.closest(".fixb"); if (!b) return; const x = edCtx(lbId); if (!x) return; const i = [...pg.querySelectorAll(".fixb")].indexOf(b), t = x.ca.querySelectorAll(".fixb")[i]; if (t) t.click(); lbSync(); };
  q(".lbk input").onchange = e => { const it = items.find(i => i.id === lbId); if (!it) return; it.sel = e.target.checked; const x = edCtx(lbId), s = x && x.c.querySelector(".sel"); if (s) s.checked = it.sel; paintBar(); };
  let tx = null, ty = 0;   // ปัดซ้าย/ขวาเมื่อไม่ได้ซูม; เว้นขอบจอไว้ให้ท่าย้อนกลับของมือถือ
  box.addEventListener("touchstart", e => { const t = e.touches[0]; tx = e.touches.length === 1 && t.clientX > 30 && t.clientX < innerWidth - 30 && !(window.visualViewport && visualViewport.scale > 1.05) ? t.clientX : null; ty = t.clientY; }, { passive: true });
  box.addEventListener("touchend", e => { if (tx == null || e.touches.length) return; const t = e.changedTouches[0], dx = t.clientX - tx; tx = null; if (Math.abs(dx) > 60 && Math.abs(t.clientY - ty) < 50) lbGo(dx < 0 ? 1 : -1); }, { passive: true });
  lbShow(id);
}
window.addEventListener("popstate", () => closeLb(true));
document.addEventListener("keydown", e => {
  if (e.key === "Escape") return closeLb();
  if (lbEl && (e.key === "ArrowRight" || e.key === "ArrowLeft") && !/^(INPUT|SELECT)$/.test((document.activeElement || {}).tagName)) lbGo(e.key === "ArrowRight" ? 1 : -1);
});
/* ภาพย่อ: เก็บในเครื่อง (localStorage) ครั้งต่อไปไม่ต้องโหลดใหม่ */
let thumbSave = 0; const thumbIds = [];
try { const o = JSON.parse(ls.get("mthumb") || "{}"); Object.keys(o).forEach(k => { img[k] = o[k]; thumbIds.push(k); }); } catch (e) {}
function keepThumb(id) { if (thumbIds.indexOf(id) < 0) thumbIds.push(id); clearTimeout(thumbSave); thumbSave = setTimeout(() => { const keep = thumbIds.slice(-160), o = {}; let tot = 0; keep.reverse().forEach(k => { if (img[k] && img[k].length < 60000 && tot + img[k].length < 1.8e6) { o[k] = img[k]; tot += img[k].length; } }); try { ls.set("mthumb", JSON.stringify(o)); } catch (e) { ls.del("mthumb"); } }, 1500); }
const imgQ = [], imgTry = {}; let imgBusy = 0;
const setImg = (id, mime, b64, t) => { img[id] = `data:${mime};base64,${b64}`; if (t) keepThumb(id); document.querySelectorAll(`img[data-img="${id}"]`).forEach(e => { e.src = img[id]; e.classList.remove("ld"); }); };
function pumpImg() {   // ขอภาพย่อทีละ 4 รูปต่อคำขอ (อ่านคิวและเปิดชีทครั้งเดียว) ขนาน 3 คำขอ; รูปที่ชุดไม่ได้คืนมาขอทีละรูป; พลาด → ลองใหม่ได้ 2 ครั้ง
  while (imgBusy < 3 && imgQ.length) {
    const ids = []; while (imgQ.length && ids.length < 4) { const id = imgQ.shift(); if (!img[id] && ids.indexOf(id) < 0) ids.push(id); }
    if (!ids.length) continue; imgBusy++;
    const one = id => api("img", { id }).then(j => setImg(id, j.mime, j.b64, j.t));
    const fail = id => { imgTry[id] = (imgTry[id] || 0) + 1; if (imgTry[id] <= 2) setTimeout(() => { if (!img[id] && imgQ.indexOf(id) < 0) { imgQ.push(id); pumpImg(); } }, 1500 * imgTry[id]); };
    (ids.length === 1 ? one(ids[0]).catch(() => fail(ids[0])) : api("imgs", { ids }).then(j => Promise.all(ids.map(id => { const o = j.imgs && j.imgs[id]; if (o) { setImg(id, o.mime, o.b64, true); return null; } return one(id).catch(() => fail(id)); }))).catch(() => ids.forEach(fail)))
      .then(() => { imgBusy--; pumpImg(); });
  }
}
const io = "IntersectionObserver" in window ? new IntersectionObserver(es => { es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); const id = e.target.dataset.img; if (!img[id] && imgQ.indexOf(id) < 0) imgQ.push(id); } }); pumpImg(); }, { rootMargin: "300px" }) : null;
function lazyImg(id, el) { if (io) io.observe(el); else { imgQ.push(id); pumpImg(); } }
function wire(it) {
  const c = document.querySelector(`.card[data-id="${it.id}"]`); if (!c) return;
  const im = c.querySelector("img.th");
  if (!img[it.id]) lazyImg(it.id, im);
  im.onclick = () => openLb(it.id);
  const doRm = async () => { if (!confirm("ลบรูปนี้?")) return; try { await api("remove", { id: it.id }); await refresh(); paintItems(); } catch (e) { toast(e.message, 1); } };
  const rm = c.querySelector(".rm"); if (rm) rm.onclick = doRm;
  if (it.status !== "done" || !canEdit(it)) return;
  const m = c.querySelector(".m"), v = c.querySelector(".v"), ca = c.querySelector(".ca");
  const sync = () => { const ok = evalItem(it).can; if (!ok) it.sel = false; const st = c.querySelector(".st"); st.className = "st " + (ok ? "ready" : "chk"); st.textContent = ok ? "พร้อมบันทึก" : "รอยืนยัน"; let sl = c.querySelector(".sel"); if (ok && !sl) { sl = document.createElement("input"); sl.type = "checkbox"; sl.className = "sel"; sl.onchange = () => { it.sel = sl.checked; paintBar(); }; st.parentNode.insertBefore(sl, st); } if (!ok && sl) sl.remove(); };
  const redo = typing => { const before = String(valOf(it)); it.pick = m.value; if (typing === true || v.value !== before) it.val = v.value; if (typing !== true) v.value = valOf(it);   // ระหว่างพิมพ์ห้ามเขียนทับช่อง (ไม่งั้นจุดหายแล้วเลขติดกัน)
    it.dup = ""; const x = evalItem(it); ca.innerHTML = x.html; sync(); paintBar(); paintFlt(); };
  ca.onclick = e => { const b = e.target.closest(".fixb"); if (b) { v.value = b.dataset.v; if (b.dataset.ack) it.ack = 1; redo(); } };
  const sl0 = c.querySelector(".sel"); if (sl0) sl0.onchange = () => { it.sel = sl0.checked; paintBar(); };
  redoFns[it.id] = redo;
  m.onchange = () => redo(); v.oninput = () => { it.ack = 0; redo(true); }; v.onchange = () => { v.value = valOf(it); };
}

/* ---------- บัญชีของฉัน ---------- */
function openAcct() {
  if ($("#acctbg")) return;
  const el = document.createElement("div"); el.id = "acctbg"; el.className = "sheet-bg";
  const ini = esc((me.name || me.user || "?").charAt(0).toUpperCase()), adm = me.role === "admin";
  el.innerHTML = `<div class="sheet"><div class="grab"></div><div class="ah"><span class="avatar big">${ini}</span><div><h3>${esc(me.name)}</h3><div class="sub" style="color:var(--mute)">${esc(me.user)} · ${RL(me.role)}${adm ? "" : " · แผนก" + DL(me.dept)}</div></div></div>
  <div class="sec-t" style="margin:18px 2px 6px"><span>ธีม</span></div>
  <div class="seg" id="sgt">${THEMES.map(t => `<button data-v="${t}" class="${theme === t ? "on" : ""}">${TN[t]}</button>`).join("")}</div>
  <div class="sec-t" style="margin:16px 2px 6px"><span>ภาษา</span></div>
  <div class="seg wrap" id="sgl" translate="no">${I18N.LANGS.map(l => `<button data-v="${l.id}" class="${I18N.lang === l.id ? "on" : ""}">${l.name}</button>`).join("")}</div>
  <div class="sec-t" style="margin:16px 2px 6px"><span>ชื่อที่แสดง</span></div>
  <div id="nmbox"></div>
  <div class="sec-t" style="margin:16px 2px 6px"><span>ความปลอดภัย</span></div>
  <div class="brow wrapb"><button class="btn sm sec2" id="tpw">${ic("users", "s")}เปลี่ยนรหัสผ่าน</button>${adm ? `<button class="btn sm sec2" id="tum">${ic("users", "s")}จัดการผู้ใช้</button>` : ""}</div>
  <div id="pwf" hidden>
    <label class="f">รหัสผ่านปัจจุบัน</label><input class="in" id="op" type="password" autocomplete="current-password">
    <label class="f">รหัสผ่านใหม่</label><input class="in" id="n1" type="password" autocomplete="new-password" placeholder="อย่างน้อย 6 ตัว">
    <label class="f">ยืนยันรหัสผ่านใหม่</label><input class="in" id="n2" type="password" autocomplete="new-password">
    <div class="err" id="ae"></div><button class="btn" id="apw">เปลี่ยนรหัสผ่าน</button>
  </div>
  <div class="hint2">ล็อกอินจะรีเซ็ตทุกวันเวลา 06:00 น. ต้องเข้าสู่ระบบใหม่</div>
  <button class="btn out" id="alo" style="margin-top:14px">${ic("out")}ออกจากระบบ</button>
  <button class="btn sec" id="ac" style="margin-top:8px">ปิด</button></div>`;
  document.body.appendChild(el);
  const close = () => el.remove(), err = (t, g) => { const e = $("#ae"); e.textContent = t; e.className = "err" + (g ? " good" : ""); };
  el.onclick = e => { if (e.target === el) close(); };
  $("#ac").onclick = close;
  $("#sgt").onclick = e => { const b = e.target.closest("button"); if (!b) return; theme = b.dataset.v; ls.set("mtheme", theme === "auto" ? "" : theme); applyTheme(); $("#sgt").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); };
  $("#sgl").onclick = e => { const b = e.target.closest("button"); if (!b) return; I18N.set(b.dataset.v); $("#sgl").querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b)); };
  const paintName = (note, good) => {
    const B = $("#nmbox"); if (!B) return;
    const req = me.nameReq || "";
    B.innerHTML = `<input class="in" id="dn" maxlength="40" autocomplete="name" value="${esc(req || me.name || "")}">
    ${req ? `<div class="msg warn">${ic("warn", "s")}<span>รอผู้ดูแลอนุมัติชื่อใหม่: <b translate="no">${esc(req)}</b></span></div>` : ""}
    <div class="err${good ? " good" : ""}" id="ne">${esc(note || "")}</div>
    <div class="brow wrapb"><button class="btn sm" id="nsave">${adm ? "บันทึกชื่อ" : "ส่งคำขอเปลี่ยนชื่อ"}</button>${req ? '<button class="btn sm sec" id="ncancel">ยกเลิกคำขอ</button>' : ""}</div>`;
    const send = async name => {
      B.querySelectorAll("button").forEach(x => x.disabled = true);
      try {
        const r = await api("reqName", { name }); me.name = r.name; me.nameReq = r.nameReq; snap(); paintHead();
        paintName(r.nameReq ? "ส่งคำขอแล้ว" : name ? "เปลี่ยนชื่อแล้ว" : "ยกเลิกคำขอแล้ว", true);
      } catch (e) { const x = $("#ne"); if (x) { x.textContent = e.message; x.className = "err"; } B.querySelectorAll("button").forEach(x => x.disabled = false); }
    };
    $("#nsave").onclick = () => { const v = $("#dn").value.trim(); if (v.length < 2) { $("#ne").textContent = "ชื่อต้องยาว 2-40 ตัวอักษร"; return; } send(v); };
    if ($("#ncancel")) $("#ncancel").onclick = () => send("");
  };
  const paintHead = () => {
    const h = el.querySelector(".ah h3"); if (h) h.textContent = me.name;
    const n = document.querySelector("#acct .an"), a = document.querySelector("#acct .av"), ini1 = (me.name || me.user || "?").charAt(0).toUpperCase();
    if (n) n.textContent = me.name; if (a) a.textContent = ini1; el.querySelector(".avatar.big").textContent = ini1;
  };
  paintName();
  api("me").then(j => { if (!el.isConnected || !me) return; const typing = document.activeElement === $("#dn"); me.name = j.name; me.nameReq = j.nameReq || ""; if (j.dept && j.dept !== me.dept) { el.remove(); start().catch(() => {}); return; } snap(); paintHead(); if (!typing) paintName(); }).catch(() => {});
  $("#tpw").onclick = () => { const f = $("#pwf"); f.hidden = !f.hidden; if (!f.hidden) $("#op").focus(); };
  if ($("#tum")) $("#tum").onclick = () => { close(); tab = "adm"; render(); };
  $("#alo").onclick = () => { if (confirm("ออกจากระบบ?")) { close(); logout(); } };
  $("#apw").onclick = async () => {
    const o = $("#op").value, a = $("#n1").value, b = $("#n2").value; err("");
    if (a.length < 6) return err("รหัสผ่านอย่างน้อย 6 ตัว");
    if (a !== b) return err("รหัสผ่านใหม่ไม่ตรงกัน");
    const btn = $("#apw"); btn.disabled = true;
    try { await api("changePw", { oldPass: o, newPass: a }); err("เปลี่ยนรหัสผ่านแล้ว", true); $("#op").value = $("#n1").value = $("#n2").value = ""; setTimeout(() => { const f = $("#pwf"); if (f) f.hidden = true; }, 1200); }
    catch (e) { err(e.message); }
    btn.disabled = false;
  };
}
function tokExpired() { try { const p = atob(tok.split(".")[0].replace(/-/g, "+").replace(/_/g, "/")).split("|"); return Number(p[1]) < Date.now(); } catch (e) { return false; } }
function checkExp() { if (tok && me && tokExpired()) { const b = $("#acctbg"); if (b) b.remove(); logout(); } }
setInterval(checkExp, 30000); document.addEventListener("visibilitychange", () => { if (!document.hidden) checkExp(); });

/* ---------- แผนกบัญชี: ใบกำกับภาษีซื้อ — ส่งรูป ตรวจ บันทึก สรุปรายเดือน ส่งออก Excel ตามแบบรายงานภาษีซื้อ ---------- */
let txMonth = "", txData = null, txSeg = "doc", txVendors = [], txBusy = false;
const TXM_TH = ["มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน", "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"];
const TXM_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const txFmt = n => n == null || n === "" || isNaN(n) ? "–" : Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const txN = v => { const s = String(v == null ? "" : v).replace(/[,\s]/g, ""); return /^-?\d+(\.\d+)?$/.test(s) ? Math.round(Number(s) * 100) / 100 : null; };
const txSorted = () => (txData ? txData.items.slice() : []).sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999") || a.sent.localeCompare(b.sent));
let txTpl = null;
function txReset() { sumCache = {}; sxProg = ""; txProg = ""; sxData = null; sxTpl = null; txData = null; txVendors = []; txTpl = null; txFlt = ""; }

function txView(seg) {
  txSeg = seg; taxMonths(); ls.set("mtxm", txMonth);
  $("#barbox").innerHTML = "";
  $("#body").innerHTML = `${isAcc() ? "" : `<div class="smode">${[["tx", "ใบกำกับ"], ["txsum", "สรุป"]].map(([k, l]) => `<button data-x="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>`}
  <div class="card slim" id="txmc"><div class="drow mrow" style="margin:0 0 4px"><span>เดือนที่รายงาน</span><input class="in" type="month" id="txm" value="${txMonth}" style="height:44px"></div></div><div id="txbody"><div class="empty">กำลังโหลด…</div></div>`;
  document.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { tab = b.dataset.x; render(); });
  $("#txm").onchange = e => { txMonth = e.target.value || today().slice(0, 7); txData = null; txView(txSeg); };
  txLoad();
}
async function txLoad() {
  if (txData && txData.month === txMonth) txPaint();   // โชว์ของเดิมก่อน แล้วค่อยดึงใหม่
  const m = txMonth;
  try {
    const j = await api("tx_list", { month: m, vendors: !txVendors.length });
    if (j.vendors) txVendors = j.vendors;
    const old = {}; if (txData && txData.month === m) txData.items.forEach(i => old[i.id] = i);
    const same = txData && txData.month === m && txData.items.length === j.items.length && j.items.every(i => old[i.id] && old[i.id].status === i.status);
    txData = { month: m, ai: j.ai, company: j.company, items: j.items.map(i => Object.assign(i, old[i.id] ? { _f: old[i.id]._f, _edit: old[i.id]._edit, _url: old[i.id]._url, _ack: old[i.id]._ack, sel: old[i.id].sel, dsel: old[i.id].dsel } : {})).map(i => keepRef(old[i.id], i)) };
    const a = document.activeElement, typing = a && a.closest && a.closest("#txlist");
    if (m === txMonth && $("#txbody") && !(same && typing)) txPaint();
  } catch (e) { if (m === txMonth && $("#txbody") && !(txData && txData.month === m)) $("#txbody").innerHTML = '<div class="err">' + esc(e.message) + "</div>"; }
}
function txPaint() { if ((tab !== "tx" && tab !== "txsum") || !$("#txbody")) return; $("#barbox").innerHTML = ""; if (txSeg === "sum") txPaintSum(); else txPaintDocs(); }

/* ---------- ส่งรูปและตรวจ ---------- */
const txOpen = i => i.status !== "saved" || i._edit;
// เลือกบันทึก/ลบหลายใบ แบบเดียวกับหน้ามิเตอร์: รอยืนยัน → พร้อมบันทึก → บันทึกแล้ว
let txFlt = "", txWorking = false;
function txReady(i) {
  if (!txOpen(i)) return false;
  const f = txFields(i), br = String(f.branch || "").trim();
  return !!(f.date && String(f.inv || "").trim() && String(f.seller || "").trim() && /^\d{13}$/.test(String(f.taxId || "").replace(/[\s-]/g, "")) && txN(f.amount) != null && txN(f.vat) != null && (!br || /^\d{1,5}$/.test(br)) && (!txWarn(i).length || i._ack));
}
const TXF = { check: i => txOpen(i) && !txReady(i), ready: txReady, saved: i => !txOpen(i), all: () => true };
const txCanDel = i => me.role === "admin" || me.role === "lead" || i.user === me.name;
const txShown = () => txSorted().filter(TXF[txFlt]).sort((a, b) => a.sent.localeCompare(b.sent) || (a.page || 0) - (b.page || 0));
// ช่องติ๊ก: แท็บรอยืนยันใช้ติ๊กเพื่อลบเสมอ แท็บอื่นใบที่พร้อมใช้ติ๊กเดียวกับการบันทึก
const txCls = i => txFlt !== "check" && txReady(i) ? "sel" : "dsel";
const txStatus = i => !txOpen(i) ? ["saved", "บันทึกแล้ว"] : txReady(i) ? ["ready", "พร้อมบันทึก"] : ["done", "รอยืนยัน"];
function txPaintList() {
  const L = $("#txlist"); if (!L) return;
  if (!txFlt) txFlt = txData.items.some(TXF.check) ? "check" : txData.items.some(txReady) ? "ready" : "all";
  const list = txShown();
  $("#txflt").innerHTML = FT.map(([k, t]) => `<button class="${txFlt === k ? "on" : ""}" data-k="${k}">${t} <span data-n="${k}"></span></button>`).join("");
  document.querySelectorAll("#txflt button").forEach(b => b.onclick = () => { txFlt = b.dataset.k; txPaintList(); });
  L.innerHTML = list.length ? "" : '<div class="empty">ไม่มีรายการในแท็บนี้</div>';
  list.forEach(txAddCard);
  txTick();
}
/* ตัวเลขบนแท็บ ปุ่มเลือกลบ และแถบบันทึกด้านล่าง (ไม่วาดการ์ดใหม่ จึงไม่ขัดตอนพิมพ์) */
function txTick() {
  const bar = $("#barbox"), tool = $("#txtool"); if (!tool || !bar || txSeg !== "doc" || !txData) return;
  txHero();
  const items = txData.items; document.querySelectorAll("#txflt [data-n]").forEach(e => e.textContent = items.filter(TXF[e.dataset.n]).length);
  const shown = new Set([...document.querySelectorAll("#txlist .txc")].map(e => e.dataset.id)), dl = items.filter(i => shown.has(i.id) && txCanDel(i)), key = txFlt === "ready" ? "sel" : "dsel", picked = dl.filter(i => i[key]);
  tool.innerHTML = dl.length && txFlt !== "saved" && txFlt !== "all" ? `<div class="brow" style="margin:6px 0 10px"><button class="btn sec" id="txdall">${picked.length === dl.length ? "ไม่เลือกเลย" : "เลือกทั้งหมด (" + dl.length + ")"}</button><button class="btn" id="txddel" style="background:var(--bad);opacity:${picked.length && !txWorking ? 1 : .5}" ${picked.length && !txWorking ? "" : "disabled"}>ลบที่เลือก (${picked.length})</button></div>` : "";
  const ticks = () => document.querySelectorAll("#txlist .txc").forEach(el => { const it = items.find(x => x.id === el.dataset.id), b = el.querySelector("[data-sel]"); if (b && it) b.checked = !!it[b.className === "sel" ? "sel" : "dsel"]; });
  if ($("#txdall")) $("#txdall").onclick = () => { const v = picked.length !== dl.length; dl.forEach(i => i[key] = v); ticks(); txTick(); };
  if ($("#txddel")) $("#txddel").onclick = () => txDelMany(picked);
  const rd = items.filter(txReady), sel = rd.filter(i => i.sel), allSel = rd.length && sel.length === rd.length, can = sel.length && !txWorking;
  bar.innerHTML = !items.some(txOpen) ? "" : `<div class="bar"><div><div class="brow"><button class="btn sec" id="selall" ${rd.length && !txWorking ? "" : "disabled"}>${allSel ? "ไม่เลือกเลย" : "เลือกที่พร้อมทั้งหมด (" + rd.length + ")"}</button><button class="btn ${can ? "ok" : ""}" id="all" ${can ? "" : "disabled"}>${ic("check")}บันทึก<span class="cn"> (${sel.length})</span></button></div><div class="hint">${txWorking ? "กำลังบันทึก…" : "พร้อม " + rd.length + " · รอยืนยัน " + items.filter(TXF.check).length}</div></div></div>`;
  if ($("#selall")) $("#selall").onclick = () => { const v = !allSel; rd.forEach(i => i.sel = v); ticks(); txTick(); };
  if ($("#all")) $("#all").onclick = () => txSaveMany(sel);
}
async function txSaveMany(sel) {
  if (txWorking || !sel.length) return; txWorking = true; txTick();
  const month = txData.month; let ok = 0; const bad = [];
  try {
    for (let k = 0; k < sel.length; k += 40) {
      const part = sel.slice(k, k + 40);
      const j = await api("tx_saveAll", { items: part.map(i => ({ id: i.id, ack: !!i._ack, f: Object.assign({ month }, txFields(i)) })) });
      j.results.forEach(r => {
        const it = part.find(i => i.id === r.id); if (!it) return; it.sel = false;
        if (!r.ok) { bad.push((txFields(it).inv || r.id) + ": " + r.error); return; }
        ok++; Object.assign(it, r.item, { _f: null, _edit: false, _ack: false });
        if (!txVendors.some(v => v[1] === it.taxId && v[2] === it.branch)) txVendors.push([it.seller, it.taxId, it.branch]);
      });
    }
  } catch (e) { bad.push(e.message); }
  txWorking = false; txPaintList();
  const e = $("#txe"); if (e) e.textContent = bad.join(" · ");
  toast("บันทึกแล้ว " + ok + (bad.length ? " · บันทึกไม่ได้ " + bad.length : ""), bad.length ? 1 : 0);
}
async function txDelMany(sel) {
  if (txWorking || !sel.length || !confirm("ลบรูปที่เลือก " + sel.length + " รูป? (ลบแล้วเอากลับไม่ได้)")) return;
  txWorking = true; txTick(); let ok = 0, bad = 0;
  try {
    for (let k = 0; k < sel.length; k += 40) {
      const j = await api("tx_removeAll", { ids: sel.slice(k, k + 40).map(i => i.id) });
      j.results.forEach(r => { if (r.ok) { ok++; txData.items = txData.items.filter(x => x.id !== r.id); } else bad++; });
    }
  } catch (e) { bad = sel.length - ok; }
  txWorking = false; txPaintList(); toast("ลบแล้ว " + ok + " รูป" + (bad ? " · ลบไม่ได้ " + bad : ""), bad ? 1 : 0);
}
function txPaintDocs() {
  const adm = me.role === "admin";
  const mrow = $("#body .mrow");
  $("#txbody").innerHTML = `<div id="txhero"></div><div class="card">${dropZone("txdrop", "ถ่ายรูป / เลือกรูปหรือ PDF ใบกำกับภาษี", "รูปละหนึ่งใบ · PDF สแกนรวมหลายใบได้ (ไม่เกิน 10 MB) · หรือลากมาวางที่นี่", "txf", "image/&#42;,application/pdf", "txpick", "เลือกรูป / PDF")}
  <div id="txprog" aria-live="polite">${txProg}</div><div class="err" id="txe"></div>
  <div class="msg${txData.ai ? " ok" : " warn"}">${ic(txData.ai ? "sheet" : "warn", "s")}<span>${txData.ai ? "เปิดอ่านด้วย AI อยู่ ตรวจทุกช่องกับรูปก่อนบันทึก" : "ยังไม่เปิดอ่านด้วย AI ส่งรูปแล้วกรอกเองได้"}</span></div>
  <details class="more"><summary>ตั้งค่าและรายชื่อผู้ขาย (${txVendors.length} ราย)</summary><div class="brow wrapb">${adm ? `<button class="btn sm sec" id="txai">${txData.ai ? "ปิดการอ่านด้วย AI" : "เปิดอ่านด้วย AI"}</button>` : ""}<button class="btn sm sec" id="tximp">นำเข้ารายชื่อผู้ขายจาก Excel</button><input type="file" id="tximpf" accept=".xlsx" hidden></div></details></div>
  <datalist id="txvl">${[...new Set(txVendors.map(v => v[0]))].map(n => `<option value="${esc(n)}"></option>`).join("")}</datalist>
  <div class="flt" id="txflt"></div><div id="txtool"></div><div id="txlist"></div>`;
  if (mrow) { $("#txdrop").before(mrow); const c = $("#txmc"); if (c) c.remove(); }
  txHero();
  $("#txpick").onclick = () => $("#txf").click(); $("#txf").onchange = e => txUpload([...e.target.files]);
  const d = $("#txdrop"); d.ondragover = e => { e.preventDefault(); d.classList.add("on"); }; d.ondragleave = () => d.classList.remove("on");
  d.ondrop = e => { e.preventDefault(); d.classList.remove("on"); txUpload([...e.dataTransfer.files]); };
  if ($("#txai")) $("#txai").onclick = async () => {
    const on = !txData.ai;
    if (on && !confirm("เปิดอ่านด้วย AI? รูปใบกำกับภาษีจะถูกส่งไปให้ Google Gemini (แบบฟรีอาจนำข้อมูลไปใช้ปรับปรุงบริการ)")) return;
    try { const r = await api("tx_ai", { on }); txData.ai = r.ai; txPaint(); } catch (e) { toast(e.message, 1); }
  };
  $("#tximp").onclick = () => $("#tximpf").click(); $("#tximpf").onchange = e => e.target.files[0] && txImport(e.target.files[0]);
  txPaintList();
}
function txFields(it) {
  if (!it._f) it._f = { date: it.date, inv: it.inv, doc: it.doc, taxId: it.taxId, branch: it.branch, seller: it.seller, amount: it.amount == null ? "" : String(it.amount), vat: it.vat == null ? "" : String(it.vat) };
  return it._f;
}
// เลขผู้เสียภาษีไทย 13 หลัก หลักสุดท้ายเป็นเลขตรวจสอบ
function txTaxOk(t) { let s = 0; for (let i = 0; i < 12; i++) s += t[i] * (13 - i); return t.length === 13 && (11 - s % 11) % 10 === +t[12]; }
function txWarn(it) {
  const f = txFields(it), a = txN(f.amount), v = txN(f.vat), w = [];
  if (a != null && v != null) {
    if (Math.abs(a * 0.07 - v) > 1) w.push("VAT ไม่เท่ากับ 7% ของยอด");
    if (it.total != null && Math.abs(a + v - it.total) > 0.05) w.push("ยอดบวก VAT ไม่ตรงกับยอดรวมในใบ");
  }
  const t = String(f.taxId || "").replace(/\D/g, ""), doc = String(f.doc || "").replace(/\D/g, "");
  if (t && !txTaxOk(t)) w.push("เลขผู้เสียภาษีน่าจะผิด ตรวจกับใบ");
  if (doc && doc.length < 9) w.push("Doc. No. ไม่ครบ 9 หลัก ตรวจกับใบ");
  return w;
}
function txAddCard(it) {
  const f = txFields(it), el = document.createElement("div"); el.className = "card txc"; el.dataset.id = it.id;
  const inp = (k, label, span, extra) => `<div style="grid-column:span ${span}"><label class="f">${label}</label><input class="in" data-k="${k}" value="${esc(f[k])}" ${extra || ""}></div>`;
  el.innerHTML = `<div class="sec-t" style="margin:0"><span class="txhd">${txOpen(it) ? `<input type="checkbox" data-sel class="${txCls(it)}" ${it[txCls(it)] ? "checked" : ""} aria-label="เลือกใบนี้">` : ""}<span class="st ${txStatus(it)[0]}">${txStatus(it)[1]}</span> <span translate="no">${esc(it.user)}</span>${it.page ? ` · PDF หน้า ${it.page}` : ""}</span><span class="acts">${txOpen(it) ? "" : `<span class="hint">บันทึกโดย ${esc(it.by)}</span>`}<button class="btn sm sec" data-act="img">ดูรูป</button></span></div>
  ${it.note ? `<div class="msg warn">${ic("warn", "s")}<span>${esc(it.note)}</span></div>` : ""}
  <div class="txw"><div class="txpv">${it._url ? txView_(it) : `<button class="btn sec" data-act="img">ดูรูปใบกำกับ</button>`}</div>
  <div><div class="txg">${inp("date", "วันที่ในใบ", 3, 'type="date"')}${inp("inv", "เลขที่ใบกำกับ", 3)}
  ${inp("doc", "Doc. No. (เขียนมือ)", 3, 'inputmode="numeric"')}${inp("taxId", "เลขผู้เสียภาษีผู้ขาย", 3, 'inputmode="numeric" maxlength="17"')}
  ${inp("seller", "ผู้ขาย", 6, 'list="txvl"')}
  ${inp("amount", "ยอดก่อน VAT", 2, 'inputmode="decimal"')}${inp("vat", "VAT", 2, 'inputmode="decimal"')}${inp("branch", "สาขา", 2, 'inputmode="numeric" placeholder="สนญ."')}<div class="txsumrow"><span>รวม</span><b class="txtot" data-tot></b></div></div>
  <div data-warn></div><div class="err" data-err></div>
  <div class="brow"><button class="btn sec" data-act="del">ลบ</button><button class="btn" data-act="save">บันทึก</button></div></div></div>`;
  $("#txlist").appendChild(el);
  if (!it._url && txSee && matchMedia("(min-width:900px)").matches) txSee.observe(el);
  const q = s => el.querySelector(s);
  const txMark = () => {   // ป้ายสถานะและช่องติ๊กตามค่าที่พิมพ์ล่าสุด
    const st = txStatus(it), chip = q(".st"), box = q("[data-sel]"), rd = st[0] === "ready";
    chip.className = "st " + st[0]; chip.textContent = st[1];
    if (!rd) it.sel = false;
    if (box) { box.className = txCls(it); box.checked = !!it[txCls(it)]; }
  };
  const refresh = () => {
    const a = txN(f.amount), v = txN(f.vat), w = txWarn(it);
    txMark();
    q("[data-tot]").textContent = a != null && v != null ? txFmt(a + v) + (it.total != null ? "" : "") : "–";
    const had = it._ack;
    q("[data-warn]").innerHTML = w.length ? w.map(t => `<div class="msg warn">${ic("warn", "s")}<span>${t}</span></div>`).join("") + `<label class="chk" style="display:flex;gap:8px;margin-top:8px"><input type="checkbox" data-ack ${had ? "checked" : ""}><span>ตรวจกับใบแล้ว ยอดถูกต้อง</span></label>` : "";
  };
  el.onchange = e => {
    if (e.target.matches("[data-sel]")) { it[e.target.className === "sel" ? "sel" : "dsel"] = e.target.checked; txTick(); }
    else if (e.target.matches("[data-ack]")) { it._ack = e.target.checked; txMark(); txTick(); }
  };
  el.oninput = e => {
    const k = e.target.dataset.k; if (!k) return; it._ack = false; f[k] = e.target.value;
    if (k === "taxId") {
      const tax = f.taxId.replace(/\D/g, ""), hit = txVendors.filter(v => v[1] === tax);
      if (tax.length === 13 && hit.length) { const h = hit.find(v => v[2] === f.branch) || hit[0]; f.seller = h[0]; q('[data-k="seller"]').value = h[0]; }
    }
    refresh(); txTick();
  };
  el.onclick = async e => {
    const act = e.target.closest("[data-act]"); if (!act) return;
    const a = act.dataset.act;
    if (a === "img") return txShowImg(it);
    if (a === "del") {
      if (!confirm("ลบใบนี้และรูป?")) return;
      act.disabled = true;
      try { await api("tx_remove", { id: it.id }); txData.items = txData.items.filter(x => x !== it); el.remove(); txTick(); toast("ลบแล้ว"); } catch (x) { q("[data-err]").textContent = x.message; act.disabled = false; }
      return;
    }
    act.disabled = true; q("[data-err]").textContent = "";
    try {
      const j = await api("tx_save", { id: it.id, ack: !!(q("[data-ack]") && q("[data-ack]").checked), f: Object.assign({ month: txData.month }, f) });
      Object.assign(it, j.item, { _f: null, _edit: false });
      const br = it.branch; if (!txVendors.some(v => v[1] === it.taxId && v[2] === br)) txVendors.push([it.seller, it.taxId, br]);
      txPaintList(); toast("บันทึกแล้ว");
    } catch (x) { q("[data-err]").textContent = x.message; act.disabled = false; }
  };
  refresh();
}
const txFiles = new Map();   // PDF ไฟล์เดียวมีหลายใบ: โหลดครั้งเดียวใช้ร่วมกัน
function txLoadImg(it) {
  if (it._url) return Promise.resolve(it._url);
  const key = it.src || it.id;
  if (!txFiles.has(key)) txFiles.set(key, api("tx_img", { id: it.id }).then(j => j.mime === "application/pdf" ? URL.createObjectURL(new Blob([Uint8Array.from(atob(j.b64), c => c.charCodeAt(0))], { type: j.mime })) : `data:${j.mime};base64,${j.b64}`).catch(e => { txFiles.delete(key); throw e; }));
  return txFiles.get(key).then(url => (it._url = url));
}
const txView_ = it => it.page ? `<iframe src="${it._url}#page=${it.page}&view=FitH&toolbar=0&navpanes=0" title="PDF หน้า ${it.page}"></iframe>` : `<img src="${it._url}" alt="" data-act="img">`;
async function txShowImg(it) {
  const el = document.createElement("div"); el.className = "sheet-bg";
  el.innerHTML = '<div class="sheet txshow"><div class="empty">กำลังโหลด…</div><button class="btn sec" style="margin-top:10px">ปิด</button></div>';
  el.onclick = e => { if (e.target === el || e.target.tagName === "BUTTON") el.remove(); };
  document.body.appendChild(el);
  try {
    await txLoadImg(it);
    el.querySelector(".empty").outerHTML = it.page ? `<div class="hint" style="margin-bottom:6px">ใบนี้อยู่หน้า ${it.page} ของ PDF · </div><a class="btn sec" style="display:block;text-align:center;text-decoration:none;margin-bottom:8px" href="${it._url}#page=${it.page}" target="_blank" rel="noopener">เปิดไฟล์ PDF</a>${txView_(it)}` : `<img src="${it._url}" alt="" style="width:100%">`;
  } catch (e) { const x = el.querySelector(".empty"); if (x) x.textContent = e.message; }
}
// จอกว้าง: แสดงรูปข้างช่องกรอกเองเมื่อการ์ดเลื่อนมาถึง จะได้ไม่ต้องกดดูทีละใบ
const txSee = window.IntersectionObserver && new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return; txSee.unobserve(e.target);
  const it = txData && txData.items.find(x => x.id === e.target.dataset.id); if (it) txLoadImg(it).then(() => { const p = e.target.querySelector(".txpv"); if (p) p.innerHTML = txView_(it); }).catch(() => {});
}), { rootMargin: "200px" });
function txShrink(file) {   // ใบกำกับตัวอักษรเล็ก ใช้ความละเอียดสูงกว่ารูปมิเตอร์
  return new Promise(async (res, rej) => {
    try { const bmp = await createImageBitmap(file); const s = Math.min(1, 2200 / Math.max(bmp.width, bmp.height)); const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s); c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height); const url = c.toDataURL("image/jpeg", .88); res({ url, b64: url.split(",")[1] }); }
    catch (e) { rej(new Error("เปิดรูปไม่ได้: " + file.name)); }
  });
}
const txDataUrl = file => new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res({ b64: r.result.split(",")[1] }); r.onerror = () => rej(new Error("เปิดไฟล์ไม่ได้: " + file.name)); r.readAsDataURL(file); });
async function txUpload(files) {
  files = files.filter(f => /^image\//.test(f.type) || f.type === "application/pdf"); if (!files.length || txBusy) return;
  txBusy = true; const month = txMonth, fails = [], read = [];
  txFlt = "all"; txPaintList();
  const t0 = Date.now(), prog = h => { txProg = h; putHtml("#txprog", h); };
  for (let i = 0; i < files.length; i++) {
    txQueue = files.length - i; txHero(); prog(busyCard("กำลังส่งไฟล์", "อย่าปิดหน้านี้", i + 1, files.length, t0));
    try {
      const pdf = files[i].type === "application/pdf";
      if (pdf) { if (files[i].size > 10 * 1024 * 1024) throw new Error("ไฟล์ PDF เกิน 10 MB แบ่งสแกนเป็นหลายไฟล์"); prog(busyCard("AI กำลังอ่านไฟล์", "อาจใช้เวลาเป็นนาที อย่าปิดหน้านี้", i + 1, files.length, t0)); }
      const s = pdf ? await txDataUrl(files[i]) : await txShrink(files[i]), j = await api("tx_upload", { month, mime: pdf ? "application/pdf" : "image/jpeg", b64: s.b64 });
      const got = j.items || [j.item];
      if (pdf) { const url = URL.createObjectURL(files[i]); txFiles.set(got[0].src, Promise.resolve(url)); got.forEach(x => x._url = url); read.push(`${files[i].name}: อ่านได้ ${got.length} ใบ ตรวจว่าครบตามที่สแกน`); } else got[0]._url = s.url;
      if (txData && txData.month === month) got.forEach(x => {
        txData.items.push(x);
        if ($("#txlist")) { const em = $("#txlist .empty"); if (em) em.remove(); txAddCard(x); txTick(); }
      });
    } catch (e) { fails.push(files[i].name + ": " + e.message); }
  }
  txBusy = false; txQueue = 0; txTick(); prog(read.length ? `<div class="upst ok"><small>${read.map(esc).join("<br>")}</small></div>` : "");
  const e = $("#txe"); if (e) e.textContent = fails.join(" · ");
  const f = $("#txf"); if (f) f.value = "";
}

/* ---------- สรุป ---------- */
function txPaintSum() {
  const S = txSorted().filter(i => i.status === "saved"), wait = txData.items.length - S.length;
  const sum = k => S.reduce((s, i) => s + Math.round((i[k] || 0) * 100), 0) / 100, A = sum("amount"), V = sum("vat");
  $("#txbody").innerHTML = `${wait ? `<div class="msg warn">${ic("warn", "s")}<span>ยังมี ${wait} ใบรอตรวจ ยังไม่รวมในสรุปนี้</span></div>` : ""}
  <div class="card"><div class="drow"><span>จำนวนใบ</span><b>${S.length}</b></div><div class="drow"><span>ยอดก่อน VAT</span><b>${txFmt(A)}</b></div><div class="drow"><span>VAT</span><b>${txFmt(V)}</b></div><div class="drow" style="margin:0"><span>รวม</span><b>${txFmt(A + V)}</b></div>
  <button class="btn" id="txx" style="margin-top:12px" ${S.length ? "" : "disabled"}>${ic("sheet", "s")}ส่งออก Excel</button><button class="btn sm sec" id="txtpl" style="margin:10px auto 0">อัปเดตไฟล์ต้นแบบ</button><input type="file" id="txtplf" accept=".xlsx" hidden><div class="err" id="txxe" aria-live="polite"></div></div>
  <div id="txlist">${S.length ? S.map((i, n) => `<button class="card txr" data-id="${esc(i.id)}" style="display:block;width:100%;text-align:left" translate="no"><div style="display:flex;justify-content:space-between;gap:10px"><b>${n + 1}. ${esc(i.seller)}</b><b>${txFmt(i.amount + i.vat)}</b></div><small style="color:var(--mute)">${dmy(i.date)} · ${esc(i.inv)}${i.doc ? " · " + esc(i.doc) : ""} · ${txFmt(i.amount)} + ${txFmt(i.vat)}</small></button>`).join("") : '<div class="empty">ยังไม่มีใบที่บันทึกในเดือนนี้</div>'}</div>`;
  $("#txx").onclick = e => txExport(S, e.currentTarget);
  $("#txtpl").onclick = () => $("#txtplf").click(); $("#txtplf").onchange = e => e.target.files[0] && txSetTemplate(e.target.files[0]);
  document.querySelectorAll(".txr").forEach(b => b.onclick = () => { const it = txData.items.find(x => x.id === b.dataset.id); if (!it) return; it._edit = true; it._f = null; it._ack = false; txFlt = "all"; tab = "tx"; render(); });
}

/* ส่งออกจาก "ไฟล์ต้นแบบ" ของฝ่ายบัญชี (เก็บใน Drive ไม่ใส่ในเว็บ): เปลี่ยนเฉพาะรายการและเดือนในแท็บ Input Tax
   ส่วนอื่นทั้งหมด (สไตล์ คอลัมน์ตรวจ กราฟ แท็บ Master/ไว้ดู การตั้งค่าพิมพ์) คัดลอกจากต้นฉบับตามเดิม */
function txZipRead(buf) {
  const b = new Uint8Array(buf), v = new DataView(b.buffer, b.byteOffset, b.byteLength), dec = new TextDecoder(), out = [];
  let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("ไฟล์ต้นแบบไม่ใช่ Excel (.xlsx)");
  for (let p = v.getUint32(e + 16, true), i = 0; i < v.getUint16(e + 10, true); i++) {
    const method = v.getUint16(p + 10, true), crc = v.getUint32(p + 16, true), csize = v.getUint32(p + 20, true), usize = v.getUint32(p + 24, true), nl = v.getUint16(p + 28, true), lo = v.getUint32(p + 42, true);
    const name = dec.decode(b.subarray(p + 46, p + 46 + nl)), start = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true);
    out.push({ name, method, crc, usize, data: b.subarray(start, start + csize) });
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  return out;
}
const txPipe = (bytes, T) => new Response(new Blob([bytes]).stream().pipeThrough(new T("deflate-raw")));
const txText = async f => f.method === 0 ? new TextDecoder().decode(f.data) : txPipe(f.data, DecompressionStream).text();
async function txSetText(f, s) {
  const raw = new TextEncoder().encode(s);
  Object.assign(f, { method: 8, crc: crc32(raw) >>> 0, usize: raw.length, data: new Uint8Array(await txPipe(raw, CompressionStream).arrayBuffer()) });
}
function txZipWrite(files) {
  const enc = new TextEncoder(), parts = [], cd = []; let off = 0;
  const u16 = n => [n & 255, (n >> 8) & 255], u32 = n => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
  files.forEach(f => {
    const nm = enc.encode(f.name), mid = [...u16(f.method), 0, 0, 0x21, 0, ...u32(f.crc), ...u32(f.data.length), ...u32(f.usize), ...u16(nm.length), 0, 0];
    parts.push(Uint8Array.from([0x50, 0x4b, 3, 4, 20, 0, 0, 8, ...mid]), nm, f.data);
    cd.push(Uint8Array.from([0x50, 0x4b, 1, 2, 20, 0, 20, 0, 0, 8, ...mid, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...u32(off)]), nm);
    off += 30 + nm.length + f.data.length;
  });
  const size = cd.reduce((s, x) => s + x.length, 0);
  parts.push(...cd, Uint8Array.from([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(files.length), ...u16(files.length), ...u32(size), ...u32(off), 0, 0]));
  return new Blob(parts, { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
async function txFill(buf, rows, month) {
  const files = txZipRead(buf), get = n => files.find(f => f.name === n);
  const X = s => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const attr = (tag, k) => (tag.match(new RegExp("\\s" + k + '="([^"]*)"')) || [])[1];
  let wb = await txText(get("xl/workbook.xml"));
  const sheets = wb.match(/<sheet [^>]*\/>/g) || [], idx = sheets.findIndex(s => /name="Input Tax(?![^"]*ไว้ดู)/.test(s));
  if (idx < 0) throw new Error("ไฟล์ต้นแบบไม่มีแท็บ Input Tax");
  const sname = attr(sheets[idx], "name"), rid = attr(sheets[idx], "r:id");
  const rel = (await txText(get("xl/_rels/workbook.xml.rels"))).match(/<Relationship [^>]*\/>/g).find(r => attr(r, "Id") === rid);
  const path = "xl/" + attr(rel, "Target").replace(/^\/?(xl\/)?/, "");
  const xml = await txText(get(path));
  const a = xml.indexOf("<sheetData>") + 11, b = xml.indexOf("</sheetData>");
  const all = xml.slice(a, b).match(/<row [^>]*?\/>|<row [^>]*?>[\s\S]*?<\/row>/g) || [];
  const R = all.map(x => ({ n: +attr(x.slice(0, x.indexOf(">") + 1), "r"), x }));
  const total = R.find(r => r.n >= 10 && /<f[^>]*>SUM\(J/.test(r.x));
  if (!total) throw new Error("ไฟล์ต้นแบบไม่มีแถวยอดรวม");
  // สไตล์ของแถวรายการ = แบบที่ใช้บ่อยที่สุดในแต่ละคอลัมน์ของต้นฉบับ
  const count = {};
  R.filter(r => r.n >= 10 && r.n < total.n).forEach(r => (r.x.match(/<c r="[A-Z]+\d+"(?: s="\d+")?/g) || []).forEach(c => {
    const m = c.match(/r="([A-Z]+)\d+"(?: s="(\d+)")?/); if (m[2]) { (count[m[1]] = count[m[1]] || {})[m[2]] = (count[m[1]][m[2]] || 0) + 1; }
  }));
  const st = c => count[c] ? ` s="${Object.keys(count[c]).sort((p, q) => count[c][q] - count[c][p])[0]}"` : "";
  const T = (c, r, v) => v === "" || v == null ? `<c r="${c}${r}"${st(c)}/>` : `<c r="${c}${r}"${st(c)} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`;
  const N = (c, r, v) => `<c r="${c}${r}"${st(c)}><v>${v}</v></c>`;
  const F = (c, r, f, v) => `<c r="${c}${r}"${st(c)}${typeof v === "boolean" ? ' t="b"' : ""}><f>${f}</f><v>${typeof v === "boolean" ? +v : v}</v></c>`;
  const round = n => Math.round(n * 1e4) / 1e4;
  const n = Math.max(rows.length, 1), first = 10, last = first + n - 1, tr = last + 1, shift = tr - total.n;
  let sa = 0, sv = 0;
  const data = [], rowAttr = {};   // ความสูงแถวตามตำแหน่งเดิมของต้นฉบับ
  R.filter(r => r.n >= 10 && r.n < total.n).forEach(r => { rowAttr[r.n] = r.x.slice(0, r.x.indexOf(">")).replace(/^<row r="\d+"|\s*\/$/g, ""); });
  for (let k = 0; k < n; k++) {
    const x = rows[k], r = first + k;
    if (!x) { data.push(`<row r="${r}" spans="2:16">${["B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L"].map(c => T(c, r, "")).join("")}</row>`); continue; }
    const serial = Math.round((Date.UTC(+x.date.slice(0, 4), +x.date.slice(5, 7) - 1, +x.date.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5);
    const tot = round(x.amount + x.vat); sa += x.amount; sv += x.vat;
    // กรมศุลกากร: ต้นฉบับคำนวณยอดก่อน VAT กลับจาก VAT เป็นสูตร
    const J = /กรมศุลกากร/.test(x.seller) && Math.abs(Math.round(x.vat * 100 / 7 * 100) / 100 - x.amount) < 0.005 ? F("J", r, `ROUND(K${r}*100/7,2)`, x.amount) : N("J", r, x.amount);
    data.push(`<row r="${r}"${rowAttr[r] || ' spans="2:16"'}>${T("B", r, String(k + 1))}${N("C", r, serial)}${T("D", r, x.inv)}${T("E", r, x.doc)}${T("F", r, x.seller)}${T("G", r, x.taxId)}${T("H", r, x.branch ? "" : "X")}${T("I", r, x.branch)}${J}${N("K", r, x.vat)}${F("L", r, `J${r}+K${r}`, tot)}${F("N", r, `J${r}*0.07-K${r}`, round(x.amount * 0.07 - x.vat))}${F("O", r, `J${r}+K${r}`, tot)}${F("P", r, `L${r}=O${r}`, true)}</row>`);
  }
  sa = round(sa); sv = round(sv);
  const sum = { J: [`SUM(J${first}:J${last})`, sa], K: [`SUM(K${first}:K${last})`, sv], L: [`SUM(L${first}:L${last})`, round(sa + sv)], M: [`SUM(M${first}:M${last})`, 0], N: [`J${tr}*0.07-K${tr}`, round(sa * 0.07 - sv)], O: [`J${tr}+K${tr}`, round(sa + sv)], P: [`L${tr}=O${tr}`, true] };
  const move = (row, to) => row.replace(/(<row\b[^>]*?\br=")\d+"/, `$1${to}"`).replace(/(<c r="[A-Z]+)\d+"/g, `$1${to}"`);
  // เขียนสูตร/ค่าของเซลล์เดิมใหม่ โดยคงสไตล์ของเซลล์นั้นไว้
  const setCell = (row, ref, body, type) => row.replace(new RegExp(`<c r="${ref}"([^>]*?)(?:/>|>[\\s\\S]*?</c>)`), (m, at) => `<c r="${ref}"${at.replace(/\st="[^"]*"/, "")}${type ? ` t="${type}"` : ""}>${body}</c>`);
  let totalRow = move(total.x, tr);
  Object.entries(sum).forEach(([c, [f, v]]) => { totalRow = setCell(totalRow, c + tr, `<f>${f}</f><v>${typeof v === "boolean" ? +v : v}</v>`, typeof v === "boolean" ? "b" : ""); });
  const y = +month.slice(0, 4), m = +month.slice(5, 7);
  const head = R.filter(r => r.n < 10).map(r => {
    if (r.n === 4) return setCell(r.x, "B4", `<is><t xml:space="preserve">${X(`ประจำเดือน${TXM_TH[m - 1]}  ${y + 543} /${TXM_EN[m - 1]} ${y}`)}</t></is>`, "inlineStr");
    if (r.n === 7) return setCell(r.x, "K7", `<f>+SUM(K${first}:K${last})</f><v>${sv}</v>`, "");
    return r.x;
  });
  const tail = R.filter(r => r.n > total.n).map(r => move(r.x, r.n + shift));
  const old = total.n, renum = s => s.replace(new RegExp(`([A-Z$])(${old - 1}|${old}|${old + 1})(?!\\d)`, "g"), (q, c, num) => c + (+num + shift));
  let sheet = xml.slice(0, a) + head.join("") + data.join("") + totalRow + tail.join("") + xml.slice(b);
  sheet = sheet.replace(/(<dimension ref="[A-Z]+\d+:[A-Z]+)(\d+)"/, (q, p, n2) => `${p}${+n2 + shift}"`)
    .replace(/(<pane [^>]*topLeftCell=")[A-Z]+\d+"/, `$1A10"`).replace(/<selection pane="bottomLeft"[^>]*\/>/, '<selection pane="bottomLeft" activeCell="B10" sqref="B10"/>')
    .replace(/(<autoFilter ref="A9:[A-Z]+)\d+"/, `$1${tr}"`).replace(/(<sortState ref="A10:[A-Z]+)\d+"/, `$1${last}"`).replace(/(<sortCondition ref="C9:C)\d+"/, `$1${last}"`)
    .replace(/<conditionalFormatting sqref="[^"]*"/g, q => renum(q));
  await txSetText(get(path), sheet);
  const q = sname.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  wb = wb.replace(new RegExp(`(<definedName name="_xlnm\\.(?:_FilterDatabase|Print_Area)"[^>]*>'${q}'!\\$A\\$\\d+:\\$[A-Z]+\\$)\\d+`, "g"), `$1${tr}`)
    .replace(/<calcPr ([^>]*?)\/>/, (s, at) => `<calcPr ${at.replace(/\s*fullCalcOnLoad="[^"]*"/, "")} fullCalcOnLoad="1"/>`);
  await txSetText(get("xl/workbook.xml"), wb);
  // กราฟเดิมอ้างแถวยอดรวม ให้เลื่อนตาม
  for (const f of files.filter(f => /^xl\/charts\/chart\d+\.xml$/.test(f.name))) {
    const c = await txText(f), c2 = c.replace(new RegExp(`('${q}'!\\$[A-Z]+\\$)${old}:(\\$[A-Z]+\\$)${old}(?!\\d)`, "g"), `$1${tr}:$2${tr}`);
    if (c2 !== c) await txSetText(f, c2);
  }
  // calcChain ชี้เซลล์ชุดเก่า ตัดออกให้ Excel สร้างใหม่เอง
  for (const [name, re] of [["[Content_Types].xml", /<Override [^>]*calcChain[^>]*\/>/], ["xl/_rels/workbook.xml.rels", /<Relationship [^>]*calcChain[^>]*\/>/]]) await txSetText(get(name), (await txText(get(name))).replace(re, ""));
  return txZipWrite(files.filter(f => f.name !== "xl/calcChain.xml"));
}
async function txExport(rows, btn) {
  const month = txData.month, say = t => { const e = $("#txxe"); if (e) e.textContent = t; };
  btn.disabled = true; putHtml("#txxe", busyCard("กำลังสร้างไฟล์", "รอสักครู่"));
  try {
    if (!txTpl) { const j = await api("tx_tpl"); txTpl = Uint8Array.from(atob(j.b64), c => c.charCodeAt(0)); }
    const blob = await txFill(txTpl, rows, month), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `Tax Invoice '${TXM_EN[+month.slice(5) - 1].slice(0, 3)} ${month.slice(2, 4)}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    say("");
  } catch (e) { say(e.message); }
  btn.disabled = false;
}
async function txSetTemplate(file) {
  const say = t => { const e = $("#txxe"); if (e) e.textContent = t; };
  putHtml("#txxe", busyCard("กำลังบันทึกไฟล์ต้นแบบ", "รอสักครู่"));
  try {
    const buf = await file.arrayBuffer();
    await txFill(buf, [], txData.month);   // ตรวจว่าใช้เป็นต้นแบบได้
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    await api("tx_tpl_set", { b64: url.split(",")[1] });
    txTpl = null;
    say(""); toast("บันทึกไฟล์ต้นแบบแล้ว");
  } catch (e) { say(e.message); }
}

/* ---------- แผนกบัญชี: ภาษีขาย (ส่งออก) — ข้อมูลและหน้าสรุปแยกจากภาษีซื้อ ---------- */
let sxMonth = "", sxData = null, sxSeg = "doc", sxTpl = null, sxBusy = false;
const sxOpen = i => i.status !== "saved" || i._edit;
const sxRound = n => Math.round(n * 1e6) / 1e6;
/* ขายในประเทศ (ตามต้นแบบ): เงินบาท อัตรา 1 ไม่มีใบขน/B/L บวก VAT 7% จากยอดตามใบกำกับ */
const sxDom = v => { const c = String(v.currency || "").toUpperCase(); return c === "THB" || (!c && !v.declNo && /[\u0E00-\u0E7F]/.test(String(v.buyer || ""))); };
const sxNumOf = x => Number(String(x == null ? "" : x).replace(/,/g, "")) || 0;
const sxVat = a => Math.round((sxNumOf(a) * 0.07 + 1e-9) * 100) / 100;
const sxBaht = i => sxDom(i) ? sxRound(sxNumOf(i.amount) + sxVat(i.amount)) : sxRound((i.amount || 0) * (i.rate || 0));
function sxView(seg) {
  sxSeg = seg; taxMonths(); ls.set("msxm", sxMonth);
  $("#barbox").innerHTML = "";
  $("#body").innerHTML = `${isAcc() ? "" : `<div class="smode">${[["sx", "เอกสาร"], ["sxsum", "สรุป"]].map(([k, l]) => `<button data-x="${k}" class="${tab === k ? "on" : ""}">${l}</button>`).join("")}</div>`}
  <div class="card slim" id="sxmc"><div class="drow mrow" style="margin:0 0 4px"><span>เดือนที่รายงาน</span><input class="in" type="month" id="sxm" value="${sxMonth}" style="height:44px"></div></div><div id="sxbody"><div class="empty">กำลังโหลด…</div></div>`;
  $("#body").classList.toggle("wide", false);
  document.querySelectorAll("[data-x]").forEach(b => b.onclick = () => { tab = b.dataset.x; render(); });
  $("#sxm").onchange = e => { sxMonth = e.target.value || today().slice(0, 7); sxData = null; sxView(sxSeg); };
  sxLoad();
}
async function sxLoad() {
  const m = sxMonth;
  if (sxData && sxData.month === m) sxPaint();
  try {
    const j = await api("tx_s_list", { month: m });
    const old = {}; if (sxData && sxData.month === m) sxData.items.forEach(i => old[i.id] = i);
    /* เทียบทุกค่าจากเซิร์ฟเวอร์ ไม่ใช่แค่สถานะ: เครื่องอื่นแก้ยอด/วันที่ของรายการที่บันทึกแล้ว จอนี้ต้องเปลี่ยนตาม */
    const eq = i => { const o = old[i.id]; return !!o && Object.keys(i).every(k => o[k] === i[k]); };
    const listed = sxData && sxData.month === m && sxData.items.length === j.items.length && j.items.every(i => old[i.id] && old[i.id].status === i.status);
    const same = listed && sxData.ai === j.ai && sxData.tpl === j.tpl && j.items.every(eq);
    j.items.forEach(i => { const o = old[i.id]; if (o && !eq(i) && !o._edit && i.status === "saved") { o._f = null; o._ack = false; } });
    sxData = { month: m, ai: j.ai, tpl: j.tpl, items: j.items.map(i => Object.assign(i, old[i.id] ? { _f: old[i.id]._f, _edit: old[i.id]._edit, _ack: old[i.id]._ack, _url: old[i.id]._url, _sel: old[i.id]._sel, _open: old[i.id]._open } : {})).map(i => keepRef(old[i.id], i)) };
    const a = document.activeElement, typing = sxSeg !== "sum" && a && a.closest && a.closest("#sxlist") && /INPUT|SELECT/.test(a.tagName) && a.type !== "checkbox";
    if (m === sxMonth && !same && !(listed && typing)) sxPaint();
  } catch (e) { if (m === sxMonth && $("#sxbody") && !(sxData && sxData.month === m)) $("#sxbody").innerHTML = '<div class="err">' + esc(e.message) + "</div>"; }
}
function sxPaint() { if ((tab !== "sx" && tab !== "sxsum") || !$("#sxbody")) return; if (sxSeg === "sum") sxPaintSum(); else sxPaintDocs(); }
const sxFill0 = v => { if (sxDom(v)) { v.currency = "THB"; v.rate = 1; } return v; };
const sxFields = it => it._f || (it._f = sxFill0({ month: it.month, blDate: it.blDate, cDate: it.cDate, declNo: it.declNo, invDate: it.invDate, invNo: it.invNo, buyer: it.buyer, currency: it.currency, amount: it.amount == null ? "" : String(it.amount), rate: it.rate == null ? "" : String(it.rate), rateDate: it.rateDate || "", ref: it.ref , taxId: it.taxId || "", branch: it.branch || "" }));
/* กันกรอกอัตราผิดสกุล (เคยเอาอัตรา USD ไปใส่บิล CNY) */
function sxOdd(cur, rate) {
  const r = Number(rate), c = String(cur || "").toUpperCase();
  return r > 0 && ((c === "CNY" && (r < 3 || r > 8)) || (c === "USD" && (r < 25 || r > 45))) ? `อัตรา ${r} ไม่ใช่อัตราของสกุล ${c} ตรวจอีกครั้ง` : "";
}
function sxWarn(it) {
  const f = sxFields(it), w = [], a = Number(String(f.amount).replace(/,/g, "")), m = /^A(\d{3})\d(\d\d)(\d\d)\d+$/.exec(f.declNo || "");
  const cur = String(f.currency || "").toUpperCase(), gap = f.blDate && f.cDate ? (Date.parse(f.blDate) - Date.parse(f.cDate)) / 864e5 : 0;
  const no = String(f.invNo || "").trim();
  if (no && sxData.items.some(o => o.id !== it.id && String((sxOpen(o) ? sxFields(o) : o).invNo || "").trim() === no)) w.push("เลขใบกำกับ " + no + " ซ้ำกับอีกรายการ");
  if (sxDom(f)) {
    const t = /^TQ(\d\d)(\d\d)\d{5}$/.exec(no), d = f.invDate || "";
    if (/^TQ/.test(no) && !t) w.push("เลขใบกำกับไม่ครบหลัก (TQ ตามด้วยเลข 9 ตัว)");
    if (t && d && (1957 + +t[1] !== +d.slice(0, 4) || t[2] !== d.slice(5, 7))) w.push("ปี/เดือนของวันที่ใบกำกับไม่ตรงกับเลขใบกำกับ");
    if (!String(f.ref || "").trim()) w.push("ไม่มีเลขอ้างอิง");
    if (it.note) w.push("มีโน้ตบนเอกสาร: " + it.note); if (f.taxId && !/^\d{13}$/.test(f.taxId)) w.push("เลขผู้เสียภาษีต้องมี 13 หลัก"); return w;
  }
  if (it.fob && a && Math.abs(it.fob - a) > 0.05) w.push("ยอด " + txFmt(a) + " ไม่ตรงกับยอด FOB บนใบกำกับ " + txFmt(it.fob));
  if (gap < -7 || gap > 45) w.push("วันที่ B/L ห่างจากวันที่ใบขนผิดปกติ ตรวจว่าไม่ได้สลับวันกับเดือน");
  if (sxOdd(cur, f.rate)) w.push(sxOdd(cur, f.rate));
  if (it.note) w.push("มีโน้ตบนเอกสาร: " + it.note);
  if (f.declNo && f.declNo.length !== 14) w.push("เลขใบขนไม่ครบ 14 ตัว");
  if (m && f.cDate && (Number(m[1]) !== +f.cDate.slice(8) || m[3] !== f.cDate.slice(5, 7))) w.push("วันที่ใบขนไม่ตรงกับเลขใบขน");
  if (it.declStatus && it.declStatus !== "0409") w.push("สถานะใบขนเป็น " + it.declStatus + " ยังไม่ใช่ 0409");
  if (it.declCurrency && cur && it.declCurrency !== cur) w.push("สกุลเงินบนใบขน " + it.declCurrency + " ไม่ตรงกับใบกำกับ " + cur);
  if (it.declAmount && a && Math.abs(it.declAmount - a) > 0.05) w.push("ยอดบนใบขน " + txFmt(it.declAmount) + " ไม่ตรงกับใบกำกับ " + txFmt(a));
  return w;
}
function sxReady(it) {
  const f = sxFields(it);
  if (sxDom(f)) return !!(f.invDate && f.invNo && f.buyer && sxNumOf(f.amount) > 0 && (!sxWarn(it).length || it._ack));
  return !!(f.blDate && f.cDate && f.invDate && f.declNo && f.invNo && f.buyer && /^[A-Za-z]{3}$/.test(f.currency) && f.currency.toUpperCase() !== "THB" && Number(String(f.amount).replace(/,/g, "")) > 0 && Number(f.rate) > 0 && (!sxWarn(it).length || it._ack));
}
/* ช่องที่ยังว่าง: บอกตรง ๆ ว่าทำไมปุ่มบันทึกยังกดไม่ได้ */
function sxMissing(it) {
  const f = sxFields(it), dom = sxDom(f), need = [["invNo", "เลขที่ใบกำกับ"], ["invDate", "วันที่ใบกำกับ"], ["buyer", "ผู้ซื้อ"]].concat(dom ? [] : [["declNo", "เลขใบขน"], ["cDate", "วันที่ใบขน"], ["blDate", "วันที่ออก B/L (ดูท้ายใบ)"], ["currency", "สกุลเงิน"]]);
  const w = need.filter(([k]) => !f[k]).map(x => x[1]); if (!(sxNumOf(f.amount) > 0)) w.push("ยอดเงิน"); if (!dom && !(Number(f.rate) > 0)) w.push("อัตราแลกเปลี่ยน");
  return w;
}
/* โครงหน้าเดียวกับตรวจเอกสารภาษีซื้อ: การ์ดอัปโหลด → ปุ่มกรอง → รายการ */
const SXF = { check: i => sxOpen(i) && !sxReady(i), ready: i => sxOpen(i) && sxReady(i), saved: i => !sxOpen(i), all: () => true };
const SXFT = [["check", "รอยืนยัน"], ["ready", "พร้อมบันทึก"], ["saved", "บันทึกแล้ว"], ["all", "ทั้งหมด"]];
let sxFlt = "";
const sxShown = () => sxData.items.filter(SXF[sxFlt]).sort((a, b) => Number(!sxOpen(a)) - Number(!sxOpen(b)) || (a.cDate || a.invDate || "9999").localeCompare(b.cDate || b.invDate || "9999"));
function sxPaintDocs() {
  if (!sxFlt) sxFlt = sxData.items.some(SXF.check) ? "check" : sxData.items.some(SXF.ready) ? "ready" : "all";
  const mrow = $("#body .mrow");
  $("#sxbody").innerHTML = `<div class="sxc"><div id="sxhero"></div><div class="card">${dropZone("sxdrop", "เลือก PDF ชุดเอกสารส่งออก", "ไฟล์เดียวมีหลายชุดได้ (ไม่เกิน 10 MB) · เลือกหลายไฟล์พร้อมกัน · หรือลากมาวางที่นี่", "sxf", "application/pdf", "sxpick", "เลือก PDF")}
  <div id="sxprog" aria-live="polite">${sxProg}</div><div class="err" id="sxe" aria-live="polite"></div>
  <div class="msg${sxData.ai ? " ok" : " warn"}">${ic(sxData.ai ? "sheet" : "warn", "s")}<span>${sxData.ai ? "เปิดอ่านด้วย AI อยู่ ตรวจทุกช่องกับ PDF ก่อนบันทึก" : "ยังไม่ได้เปิดการอ่านด้วย AI (ให้ผู้ดูแลเปิด)"}</span></div></div>
  <div class="flt" id="sxflt">${SXFT.map(([k, t]) => `<button class="${sxFlt === k ? "on" : ""}" data-k="${k}">${t} <span data-n="${k}"></span></button>`).join("")}</div>
  <div class="sxbar"><label><input type="checkbox" id="sxall"> เลือกทั้งหมด</label><span></span><button class="btn sm" id="sxsave" disabled>บันทึกที่เลือก</button><button class="btn sm sec" id="sxdel" disabled>ลบที่เลือก</button></div>
  <div id="sxlist"></div></div>`;
  if (mrow) { $("#sxdrop").before(mrow); const c = $("#sxmc"); if (c) c.remove(); }
  if (!sxData.ai) $("#sxpick").disabled = true;
  $("#sxpick").onclick = () => $("#sxf").click(); $("#sxf").onchange = e => sxUpload([...e.target.files]);
  const d = $("#sxdrop");
  d.ondragover = e => { e.preventDefault(); d.classList.add("on"); }; d.ondragleave = () => d.classList.remove("on");
  d.ondrop = e => { e.preventDefault(); d.classList.remove("on"); if (sxData.ai) sxUpload([...e.dataTransfer.files]); };
  document.querySelectorAll("#sxflt button").forEach(b => b.onclick = () => { sxFlt = b.dataset.k; sxData.items.forEach(i => i._sel = false); sxPaint(); });
  const list = sxShown();
  list.forEach(sxCard);
  if (!list.length) $("#sxlist").innerHTML = `<div class="empty">${sxData.items.length ? "ไม่มีรายการในกลุ่มนี้" : "ยังไม่มีรายการขายในเดือนนี้"}</div>`;
  $("#sxall").onchange = e => { list.forEach(i => i._sel = e.target.checked); document.querySelectorAll("#sxlist [data-sel]").forEach(c => c.checked = e.target.checked); sxBar(); };
  $("#sxsave").onclick = () => sxBulk("save"); $("#sxdel").onclick = () => sxBulk("del");
  sxBar();
}
function sxBar() {
  const all = sxShown(), sel = sxData.items.filter(i => i._sel), c = $("#sxall"); if (!c) return;
  sxHero();
  SXFT.forEach(([k]) => { const e = document.querySelector(`#sxflt [data-n="${k}"]`); if (e) e.textContent = sxData.items.filter(SXF[k]).length; });
  c.checked = sel.length > 0 && sel.length === all.length; c.indeterminate = sel.length > 0 && sel.length < all.length;
  const n = sel.filter(i => sxOpen(i) && sxReady(i)).length;
  $("#sxsave").textContent = "บันทึกที่เลือก" + (n ? ` (${n})` : ""); $("#sxsave").disabled = !n || sxBusy;
  $("#sxdel").textContent = "ลบที่เลือก" + (sel.length ? ` (${sel.length})` : ""); $("#sxdel").disabled = !sel.length || sxBusy;
}
/* บันทึก/ลบหลายรายการ ทีละรายการ · รายการที่ข้อมูลไม่ครบหรือยังไม่ยืนยันคำเตือนจะไม่ถูกบันทึก */
async function sxBulk(kind) {
  if (sxBusy) return;
  const sel = sxData.items.filter(i => i._sel), list = kind === "del" ? sel : sel.filter(i => sxOpen(i) && sxReady(i));
  if (!list.length || (kind === "del" && !confirm(`ลบ ${list.length} รายการที่เลือก ? ลบแล้วเรียกคืนในแอปไม่ได้`))) return;
  const skip = kind === "save" ? sel.filter(sxOpen).length - list.length : 0, data = sxData, fails = [];
  sxBusy = true; sxBar(); let done = 0;
  for (const it of list) {
    sxProg = busyCard(`กำลัง${kind === "del" ? "ลบ" : "บันทึก"}`, "อย่าปิดหน้านี้", done + fails.length + 1, list.length); putHtml("#sxprog", sxProg);
    try {
      if (kind === "del") { await api("tx_s_remove", { id: it.id }); data.items = data.items.filter(x => x !== it); }
      else { const j = await api("tx_s_save", { id: it.id, f: sxFields(it) }); Object.assign(it, j.item, { _edit: false, _f: null, _ack: false, _sel: false, _open: false }); if (it.month !== data.month) data.items = data.items.filter(x => x !== it); }
      done++;
    } catch (x) { fails.push((it.invNo || "?") + ": " + x.message); }
  }
  sxBusy = false; sxProg = ""; sxPaint();
  toast(`${kind === "del" ? "ลบ" : "บันทึก"}แล้ว ${done} รายการ${skip ? ` · ข้าม ${skip} ที่ยังไม่ครบ/ไม่ยืนยัน` : ""}`);
  if (fails.length) setTimeout(() => toast(fails.join(" · "), 1), 2500);
}
function sxCard(it) {
  const el = document.createElement("div"); el.className = "card sxr" + (sxOpen(it) ? "" : " done"); el.setAttribute("translate", "no");
  const open = sxOpen(it), f = open ? sxFields(it) : null;
  const dom = sxDom(open ? f : it), only = html => dom ? "" : html;
  const inp = (k, l, type = "text", extra = "") => `<label class="sxf"><small>${l}</small><input class="in" data-k="${k}" type="${type}" value="${esc(f[k] || "")}" ${extra}></label>`;
  el.innerHTML = `<div class="sxh"><input type="checkbox" data-sel aria-label="เลือกรายการ" ${it._sel ? "checked" : ""}><div class="sxm" data-a="${open ? "toggle" : "edit"}"><b data-h1></b><small data-h2></small></div><div class="sxv"><b data-h3></b><small data-h4></small></div><button class="btn sm sec" data-a="${open ? "toggle" : "edit"}">${open ? (it._open ? "ปิด" : "ตรวจ/แก้") : "แก้ไข"}</button></div>
  ${!open && sxOdd(it.currency, it.rate) ? `<div class="msg warn">${ic("warn", "s")}<span>${esc(sxOdd(it.currency, it.rate))}</span></div>` : ""}${open ? `<div data-w></div><div class="err" data-err aria-live="polite"></div>
  <div class="sxd" ${it._open ? "" : "hidden"}><div class="sxg">${inp("invNo", "เลขที่ใบกำกับ")}${inp("invDate", "วันที่ใบกำกับ", "date")}${only(inp("declNo", "เลขใบขน"))}${only(inp("cDate", "วันที่ใบขน (ยื่น)", "date"))}${only(inp("blDate", "วันที่ออก B/L (ท้ายใบ)", "date"))}${inp("buyer", "ผู้ซื้อ")}${inp("currency", "สกุลเงิน")}${inp("amount", "ยอดตามใบกำกับ", "text", 'inputmode="decimal"')}${dom ? `<label class="sxf"><small>VAT 7% (ขายในประเทศ)</small><input class="in" data-vat readonly></label>${inp("taxId", "เลขผู้เสียภาษีผู้ซื้อ")}${inp("branch", "สาขา (00000 = สำนักงานใหญ่)")}` : inp("rate", "อัตรา ธปท. ซื้อเงินโอน", "text", 'inputmode="decimal"')}${inp("ref", "Reference (S/C NO)")}${inp("month", "เข้ารายงานเดือน", "month")}</div>
  <small data-rd class="sxrd"></small><div class="sxbtn"><button class="btn sm" data-a="save">บันทึก</button>${only(`<button class="btn sm sec" data-a="rate">ดึงอัตรา ธปท.</button>`)}<button class="btn sm sec" data-a="pdf">เปิด PDF</button><button class="btn sm sec" data-a="del">ลบ</button></div></div>` : ""}`;
  const q = s => el.querySelector(s);
  const head = () => {
    const v = open ? sxFields(it) : it, a = Number(String(v.amount == null ? "" : v.amount).replace(/,/g, "")), r = Number(v.rate);
    q("[data-h1]").textContent = (v.invNo || "ไม่มีเลขใบกำกับ") + (open ? "" : " ✓");
    q("[data-h2]").textContent = `${v.invDate ? dmy(v.invDate) : "–"} · ${v.buyer || "–"}`;
    if (sxDom(v)) {
      q("[data-h3]").textContent = a > 0 ? txFmt(a + sxVat(a)) + " บาท" : "ยังไม่มียอด";
      q("[data-h4]").textContent = `THB ${a > 0 ? txFmt(a) : "–"} + VAT 7% ${a > 0 ? txFmt(sxVat(a)) : "–"}`;
      const t = q("[data-vat]"); if (t) t.value = a > 0 ? txFmt(sxVat(a)) : "";
      return;
    }
    q("[data-h3]").textContent = a > 0 && r > 0 ? txFmt(a * r) + " บาท" : "ยังไม่มีอัตรา";
    q("[data-h4]").textContent = `${v.currency || ""} ${a > 0 ? txFmt(a) : "–"} × ${r > 0 ? r : "–"}`;
  };
  const refresh = () => {
    head(); if (!open) return;
    const v = sxFields(it), w = sxWarn(it), ms = sxMissing(it);
    if (q("[data-rd]")) q("[data-rd]").textContent = v.rateDate && Number(v.rate) > 0 ? "อัตราประกาศวันที่ " + dmy(v.rateDate) : "";
    q("[data-w]").innerHTML = (ms.length ? `<div class="msg warn">${ic("warn", "s")}<span>ยังไม่ได้กรอก: ${ms.join(", ")}</span></div>` : "") + (w.length ? `<div class="msg warn">${ic("warn", "s")}<span>${w.map(esc).join("<br>")}</span></div><label class="sxack"><input type="checkbox" data-ack ${it._ack ? "checked" : ""}> ตรวจกับเอกสารแล้ว ยืนยันค่าตามนี้</label>` : "");
    q('[data-a="save"]').disabled = !sxReady(it);
    if (el.isConnected) sxBar();   // ตอนสร้างรายการ เรียกครั้งเดียวหลังครบทุกใบ (sxPaintDocs)
  };
  const getRate = async () => {
    const v = sxFields(it), cur = String(v.currency).toUpperCase(), date = v.invDate;
    if (!/^[A-Z]{3}$/.test(cur) || cur === "THB" || !date) return;
    q("[data-rd]").textContent = "กำลังดึงอัตรา ธปท.…";
    try {
      const j = await api("tx_s_rate", { currency: cur, date });
      if (it._f !== v || String(v.currency).toUpperCase() !== cur || v.invDate !== date) return;
      v.rate = String(j.rate); v.rateDate = j.date; it._ack = false; q('[data-k="rate"]').value = v.rate; refresh();
    } catch (x) { q("[data-rd]").textContent = x.message; }
  };
  el.oninput = e => {
    const k = e.target.dataset.k; if (!k) return; const v = sxFields(it);
    v[k] = e.target.value.trim(); it._ack = false;
    if (k === "rate") v.rateDate = "";
    if (k === "currency" || k === "invDate") { v.rate = sxDom(v) ? 1 : ""; v.rateDate = ""; const r = q('[data-k="rate"]'); if (r) r.value = ""; }
    refresh();
  };
  el.onchange = e => {
    if (e.target.matches("[data-sel]")) { it._sel = e.target.checked; return sxBar(); }
    if (e.target.dataset.k === "currency" && sxDom(sxFields(it)) !== dom) { it._open = true; return sxPaint(); }   // สลับชุดช่องในประเทศ/ส่งออก
    if (["currency", "invDate"].includes(e.target.dataset.k)) getRate();
    if (e.target.matches("[data-ack]")) { it._ack = e.target.checked; q('[data-a="save"]').disabled = !sxReady(it); sxBar(); }
  };
  el.onclick = async e => {
    const b = e.target.closest("[data-a]"); if (!b) return; const a = b.dataset.a;
    if (a === "toggle") { it._open = !it._open; q(".sxd").hidden = !it._open; q(".sxh button").textContent = it._open ? "ปิด" : "ตรวจ/แก้"; return; }
    if (a === "edit") { it._edit = true; it._open = true; it._f = null; it._ack = false; return sxPaint(); }
    if (a === "pdf") return sxOpenPdf(it, b);
    if (a === "rate") return getRate();
    if (sxBusy || (a === "del" && !confirm("ลบรายการ " + (it.invNo || "นี้") + " ?"))) return;
    b.disabled = true;
    try {
      if (a === "del") { await api("tx_s_remove", { id: it.id }); sxData.items = sxData.items.filter(x => x !== it); toast("ลบแล้ว"); sxPaint(); return; }
      const j = await api("tx_s_save", { id: it.id, f: sxFields(it) });
      Object.assign(it, j.item, { _edit: false, _f: null, _ack: false, _sel: false, _open: false });
      if (it.month !== sxData.month) sxData.items = sxData.items.filter(x => x !== it);
      toast("บันทึกแล้ว"); sxPaint();
    } catch (x) { q("[data-err]") ? q("[data-err]").textContent = x.message : toast(x.message, 1); b.disabled = false; }
  };
  refresh(); $("#sxlist").appendChild(el);
  if (open && !sxFields(it).rate) getRate();
}
async function sxOpenPdf(it, btn) {
  if (!it._url) {
    btn.disabled = true; btn.textContent = "กำลังโหลด…";
    try { const j = await api("tx_s_img", { id: it.id }); it._url = URL.createObjectURL(new Blob([Uint8Array.from(atob(j.b64), c => c.charCodeAt(0))], { type: j.mime })); } catch (x) { toast(x.message, 1); }
    btn.disabled = false; btn.textContent = "เปิด PDF"; if (!it._url) return;
  }
  const l = document.createElement("a"); l.href = it._url + "#page=" + (it.page || 1); l.target = "_blank"; l.rel = "noopener"; l.textContent = "เปิดไฟล์ PDF (หน้า " + (it.page || 1) + ")"; l.className = "btn sec"; l.style.cssText = "display:block;text-align:center;text-decoration:none;margin-top:8px";
  btn.parentElement.after(l); btn.remove();
}
async function sxUpload(files) {
  files = files.filter(f => f.type === "application/pdf"); if (!files.length || sxBusy) return;
  sxBusy = true; const month = sxMonth, fails = [], months = []; let got = 0;
  const say = (id, t) => { const e = $(id); if (e) e.textContent = t; };
  if ($("#sxpick")) $("#sxpick").disabled = true;
  for (let i = 0; i < files.length; i++) {
    sxQueue = files.length - i; sxHero(); sxProg = busyCard("AI กำลังอ่านไฟล์", `${esc(files[i].name)} · อย่าปิดหน้านี้`, i + 1, files.length); putHtml("#sxprog", sxProg);
    try {
      if (files[i].size > 10 * 1024 * 1024) throw new Error("ไฟล์ PDF เกิน 10 MB");
      const s = await txDataUrl(files[i]), j = await api("tx_s_upload", { month, mime: "application/pdf", b64: s.b64 });
      j.items.forEach(x => { got++; months.push(x.month); });
    } catch (e) { fails.push(files[i].name + ": " + e.message); }
  }
  sxBusy = false; sxQueue = 0;
  const by = {}; months.forEach(m => by[m] = (by[m] || 0) + 1);
  sxProg = sxResult(got, by, fails);   // ค้างไว้บนหน้าจนกว่าจะปิด ไม่ให้พลาดว่ารายการเข้าเดือนไหน
  const top = Object.keys(by).sort((a, b) => by[b] - by[a])[0]; if (top) sxMonth = top;
  if (tab !== "sx") return toast(`อ่านได้ ${got} รายการ`);
  sxData = null; sxView("doc");
}
function sxResult(got, by, fails) {
  const rows = Object.keys(by).sort().map(m => `<div class="drow" style="margin:8px 0 0"><span>เดือน <b>${m.slice(5)}/${m.slice(0, 4)}</b> · ${by[m]} รายการ</span><button class="btn sm sec" data-sxgo="${m}" style="margin:0">เปิดดู</button></div>`).join("");
  return `<div class="upst ${got ? "ok" : "bad"}"><div class="ust-h"><div><b>อ่านได้ <span class="bn">${got}</span> รายการ</b><small>แยกเข้าเดือนตามวันที่ในเอกสาร</small></div></div>${rows}${fails.length ? `<div class="ust-e"><b>อ่านไม่สำเร็จ ${fails.length} ไฟล์</b>${fails.map(f => `<small>${esc(f)}</small>`).join("<br>")}</div>` : ""}<button class="btn sm sec" data-sxclose="1" style="margin:12px 0 0">ปิดข้อความนี้</button></div>`;
}
addEventListener("click", e => {
  const g = e.target.closest && e.target.closest("[data-sxgo]");
  if (g) { sxMonth = g.dataset.sxgo; sxData = null; sxView("doc"); }
  else if (e.target.closest && e.target.closest("[data-sxclose]")) { sxProg = ""; putHtml("#sxprog", ""); }
});
function sxPaintSum() {
  const S = sxData.items.filter(i => i.status === "saved").sort((a, b) => a.cDate.localeCompare(b.cDate) || a.invNo.localeCompare(b.invNo)), wait = sxData.items.length - S.length;
  const total = S.reduce((s, i) => s + sxBaht(i), 0), D = S.filter(sxDom), zero = total - D.reduce((s, i) => s + sxBaht(i), 0);
  const dbase = D.reduce((s, i) => s + sxNumOf(i.amount), 0), dvat = D.reduce((s, i) => s + sxVat(i.amount), 0);
  const seq = {}; D.forEach(i => { const t = /^(TQ\d{4})(\d{5})$/.exec(i.invNo); if (t) (seq[t[1]] = seq[t[1]] || new Set()).add(+t[2]); });
  const miss = Object.keys(seq).flatMap(p => Array.from({ length: Math.max(...seq[p]) }, (_, k) => k + 1).filter(n => !seq[p].has(n)).map(n => p + String(n).padStart(5, "0")));
  $("#sxbody").innerHTML = `${miss.length ? `<div class="msg warn">${ic("warn", "s")}<span>เลขใบกำกับในประเทศขาด: ${esc(miss.join(", "))} ตรวจก่อนส่งออก</span></div>` : ""}${wait ? `<div class="msg warn">${ic("warn", "s")}<span>ยังมี ${wait} รายการรอตรวจ ยังไม่รวมในสรุปนี้</span></div>` : ""}
  ${S.some(i => sxOdd(i.currency, i.rate)) ? `<div class="msg warn">${ic("warn", "s")}<span>มีรายการอัตราแลกเปลี่ยนผิดสกุล: ${esc(S.filter(i => sxOdd(i.currency, i.rate)).map(i => i.invNo).join(", "))} แก้ก่อนส่งออก</span></div>` : ""}
  <div class="card"><div class="drow"><span>จำนวนรายการ</span><b>${S.length}</b></div><div class="drow"><span>ยอดขาย 0% (บาท)</span><b>${txFmt(zero)}</b></div><div class="drow"><span>ยอดขาย 7% ในประเทศ (บาท)</span><b>${txFmt(dbase)}</b></div><div class="drow"><span>VAT 7% (บาท)</span><b>${txFmt(dvat)}</b></div><div class="drow" style="margin:0"><span>รวมทั้งหมด (บาท)</span><b>${txFmt(total)}</b></div>
  <button class="btn" id="sxx" style="margin-top:12px" ${S.length ? "" : "disabled"}>${ic("sheet", "s")}ส่งออก Excel ภาษีขาย</button><button class="btn sm sec" id="sxtpl" style="margin:10px auto 0">อัปเดตไฟล์ต้นแบบภาษีขาย</button><input type="file" id="sxtplf" accept=".xlsx" hidden><div class="err" id="sxxe" aria-live="polite">${sxData.tpl ? "" : "ยังไม่มีไฟล์ต้นแบบ: กดอัปเดตแล้วเลือกไฟล์รายงานภาษีขาย 1 ครั้ง"}</div></div>
  ${S.map((i, n) => `<div class="card" translate="no"><div style="display:flex;justify-content:space-between;gap:10px"><b>${n + 1}. ${esc(i.invNo)}</b><b>${txFmt(sxBaht(i))}</b></div><small style="color:var(--mute)">${dmy(i.cDate || i.invDate)} · ${esc(i.buyer)} · ${esc(i.currency)} ${txFmt(i.amount)}${sxDom(i) ? " + VAT 7% " : " × "}${esc(i.rate)}</small></div>`).join("")}`;
  $("#sxx").onclick = e => sxExport(S, e.currentTarget);
  $("#sxtpl").onclick = () => $("#sxtplf").click(); $("#sxtplf").onchange = e => e.target.files[0] && sxSetTemplate(e.target.files[0]);
}
/* เติมไฟล์ต้นแบบรายงานภาษีขาย (แบบ "รายงานภาษีขาย 10.2026"): เปลี่ยนเฉพาะค่าในช่อง A4 แถวรายการ (แถว 9 ถึงก่อนแถวรวม) และแถวรวม
   รูปแบบเดียวกับต้นแบบ: วันที่เป็นวันที่จริง ค่าเป็นตัวเลขไม่มีสูตร ช่องที่ไม่มีข้อมูลเว้นว่าง R = เลขอ้างอิงสั้น · ข้อความเก่าที่ไม่ใช้แล้วถูกล้างออกจากไฟล์ */
const sxSerial = d => /^\d{4}-\d\d-\d\d$/.test(d || "") ? (Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10)) - Date.UTC(1899, 11, 30)) / 864e5 : "";
async function sxFill(buf, rows, month) {
  const files = txZipRead(buf), get = n => files.find(f => f.name === n);
  const X = s => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const attr = (tag, k) => (tag.match(new RegExp("\\s" + k + '="([^"]*)"')) || [])[1];
  let wb = await txText(get("xl/workbook.xml"));
  const sheetTag = (wb.match(/<sheet [^>]*\/>/g) || []).find(s => /name="output Tax/i.test(s));
  if (!sheetTag) throw new Error("ไฟล์ต้นแบบไม่มีแท็บ output Tax");
  const rel = (await txText(get("xl/_rels/workbook.xml.rels"))).match(/<Relationship [^>]*\/>/g).find(r => attr(r, "Id") === attr(sheetTag, "r:id"));
  const path = "xl/" + attr(rel, "Target").replace(/^\/?(xl\/)?/, "");
  const xml = await txText(get(path));
  const a = xml.indexOf("<sheetData>") + 11, b = xml.indexOf("</sheetData>");
  const R = (xml.slice(a, b).match(/<row [^>]*?\/>|<row [^>]*?>[\s\S]*?<\/row>/g) || []).map(x => ({ n: +attr(x.slice(0, x.indexOf(">") + 1), "r"), x }));
  const has = (x, col) => new RegExp('<c r="' + col + '\\d+"(?![^>]*/>)(?![^>]*t="(?:s|inlineStr|str)")[^>]*>\\s*<[fv]').test(x), filled = (x, col) => new RegExp('<c r="' + col + '\\d+"(?![^>]*/>)[^>]*>\\s*<').test(x);
  const total = R.find(r => r.n > 9 && !filled(r.x, "F") && has(r.x, "L") && has(r.x, "Q")), proto = R.find(r => r.n === 9);
  if (!total || !proto) throw new Error("ไฟล์ต้นแบบไม่มีแถวยอดรวม");
  if (rows.length > total.n - 9) throw new Error(`รายการเกินช่องในต้นแบบ (${total.n - 9} แถว)`);
  const cellsOf = row => { const m = new Map(); (row.match(/<c [^>]*?\/>|<c [^>]*?>[\s\S]*?<\/c>/g) || []).forEach(c => m.set(attr(c.slice(0, c.indexOf(">") + 1), "r").replace(/\d+/, ""), c)); return m; };
  const sOf = c => (c && c.slice(0, c.indexOf(">") + 1).match(/\ss="\d+"/) || [""])[0];
  const base = cellsOf(proto.x);
  const cell = (ref, s, v) => v == null || v === "" ? `<c r="${ref}"${s}/>` : typeof v === "number" ? `<c r="${ref}"${s}><v>${v}</v></c>`
    : typeof v === "object" ? `<c r="${ref}"${s}><f>${v.f}</f><v>${v.v}</v></c>` : `<c r="${ref}"${s} t="inlineStr"><is><t xml:space="preserve">${X(v)}</t></is></c>`;
  const rebuild = (row, cells) => row.slice(0, row.indexOf(">")).replace(/\/$/, "") + ">" + [...cells].sort((p, q) => p[0].length - q[0].length || p[0].localeCompare(q[0])).map(p => p[1]).join("") + "</row>";
  rows = [...rows.filter(x => !sxDom(x)), ...rows.filter(sxDom).sort((p, q) => p.invNo.localeCompare(q.invNo))];   // ต้นแบบ: ส่งออกก่อน ในประเทศต่อท้าย
  const bahts = rows.map(sxBaht);   // ไม่ปัดรายแถว ตามต้นแบบ (ช่องแสดง 2 ตำแหน่ง) ยอดรวมจึงตรง
  // เลขผู้เสียภาษี/สำนักงานของผู้ซื้อในประเทศ: ถ้ารายการไม่มี ใช้จากแถวผู้ซื้อชื่อเดียวกันในไฟล์ต้นแบบ
  const sst = get("xl/sharedStrings.xml"), strs = sst ? ((await txText(sst)).match(/<si\/>|<si>[\s\S]*?<\/si>/g) || []) : [];
  const txt = c => { if (!c) return ""; const v = (c.match(/<v>([^<]*)<\/v>/) || [])[1]; const src = /t="s"/.test(c) ? strs[+v] || "" : c; return (src.match(/<t[^>]*>[^<]*<\/t>/g) || []).map(t => t.replace(/<[^>]+>/g, "").replace(/&#(x?)([0-9a-fA-F]+);/g, (m, h, n) => String.fromCodePoint(parseInt(n, h ? 16 : 10))).replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")).join("") || (/t="s"/.test(c) ? "" : v || ""); };
  const key = n => String(n || "").replace(/\(.*?\)|บริษัท|จำกัด|[\s\u0E47-\u0E4C]/g, "").replace(/อินเตอรไพร/g, "เอนเตอรไพร"), known = new Map();
  const dist = (a, b) => { const d = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { let prev = d[0]; d[0] = i; for (let k = 1; k <= b.length; k++) { const t = d[k]; d[k] = Math.min(d[k] + 1, d[k - 1] + 1, prev + (a[i - 1] === b[k - 1] ? 0 : 1)); prev = t; } } return d[b.length]; };
  const near = n => { const k = key(n); if (known.has(k)) return known.get(k); if (k.length < 8) return null; const m = [...known].filter(([o]) => dist(k, o) <= 2); return m.length === 1 ? m[0][1] : null; };
  const y = +month.slice(0, 4), m = +month.slice(5, 7);
  R.filter(r => r.n >= 9 && r.n < total.n).forEach(r => { const c = cellsOf(r.x); if (txt(c.get("K")) === "THB" && /\d{13}/.test(txt(c.get("H")))) known.set(key(txt(c.get("G"))), { H: txt(c.get("H")), I: txt(c.get("I")), J: txt(c.get("J")) }); });
  const domCells = x => {
    const hq = !x.branch || /^0+$/.test(x.branch), old = near(x.buyer);
    return x.taxId ? { H: x.taxId, I: hq ? "x" : "", J: hq ? "" : x.branch } : old || { H: "", I: "x", J: "" };
  };
  const out = R.map(r => {
    if (r.n === 4) { const c = cellsOf(r.x); c.set("A", cell("A4", sOf(c.get("A")), `ประจำเดือน ${TXM_TH[m - 1]} ${y + 543} ${TXM_EN[m - 1]} ${y}`)); return rebuild(r.x, c); }
    if (r.n >= 9 && r.n < total.n) {
      const c = cellsOf(r.x), k = r.n - 9, x = rows[k], n = r.n;
      const v = !x ? {} : { A: k + 1, B: sxSerial(x.blDate), C: sxSerial(x.cDate), D: x.declNo, E: sxSerial(x.invDate), F: x.invNo, G: x.buyer, H: 0, I: "x", J: "", K: x.currency, L: x.amount, M: x.rate,
        N: bahts[k], O: 0, P: 0, Q: bahts[k], R: x.ref || "" };
      if (x && sxDom(x)) Object.assign(v, { B: "", C: "", D: "", ...domCells(x), K: "THB", M: 0, N: 0, O: x.amount, P: sxVat(x.amount), R: x.ref || x.dnNo || "" });
      for (const col of "ABCDEFGHIJKLMNOPQR") {
        const own = c.get(col), s = sOf(x ? base.get(col) : own);
        if (own || x) c.set(col, cell(col + n, s, v[col]));
      }
      return rebuild(r.x, c);
    }
    if (r.n === total.n) {
      // ยอด L รวมเฉพาะเงินต่างประเทศ (ตามต้นแบบ) · N O P Q รวมทุกแถว
      const c = cellsOf(r.x), add = f => sxRound(rows.reduce((s, x, k) => s + f(x, k), 0));
      const sums = { L: add(x => sxDom(x) ? 0 : x.amount), N: add((x, k) => sxDom(x) ? 0 : bahts[k]), O: add(x => sxDom(x) ? x.amount : 0), P: add(x => sxDom(x) ? sxVat(x.amount) : 0), Q: add((x, k) => bahts[k]) };
      for (const col in sums) c.set(col, cell(col + r.n, sOf(c.get(col)), sums[col]));
      return rebuild(r.x, c);
    }
    return r.x;
  });
  const sheet = xml.slice(0, a) + out.join("") + xml.slice(b);
  await txSetText(get(path), sheet);
  // ลิงก์ไปไฟล์ภายนอกที่ติดมากับต้นแบบทำให้ Excel เปิดไฟล์ไม่ได้ และไม่มีช่องใดในรายงานใช้: ตัดออก
  if (!/<f>[^<]*\[\d+\]/.test(sheet) && files.some(f => f.name.startsWith("xl/externalLinks/"))) {
    for (let i = files.length - 1; i >= 0; i--) if (files[i].name.startsWith("xl/externalLinks/")) files.splice(i, 1);
    wb = wb.replace(/<externalReferences>[\s\S]*?<\/externalReferences>/, "").replace(/<definedName [^>]*>(?:'?\[\d+\][^<]*|#REF!)<\/definedName>/g, "");
    await txSetText(get("xl/workbook.xml"), wb);
    for (const name of ["xl/_rels/workbook.xml.rels", "[Content_Types].xml"]) await txSetText(get(name), (await txText(get(name))).replace(/<(?:Relationship|Override) [^>]*externalLink[^>]*\/>/g, ""));
  }
  const ssf = get("xl/sharedStrings.xml");
  if (ssf) {
    const used = new Set(); let m2; const re = /<c [^>]*t="s"[^>]*>\s*<v>(\d+)<\/v>/g;
    for (const f of files.filter(f => /^xl\/worksheets\/sheet\d+\.xml$/.test(f.name))) { const t = await txText(f); while ((m2 = re.exec(t))) used.add(+m2[1]); }
    let i = 0;
    await txSetText(ssf, (await txText(ssf)).replace(/<si\/>|<si>[\s\S]*?<\/si>/g, s => used.has(i++) ? s : "<si><t/></si>"));
  }
  return txZipWrite(files);
}
async function sxExport(rows, btn) {
  const month = sxData.month, say = t => { const e = $("#sxxe"); if (e) e.textContent = t; };
  btn.disabled = true; putHtml("#sxxe", busyCard("กำลังสร้างไฟล์", "รอสักครู่"));
  try {
    if (!sxTpl) { const j = await api("tx_s_tpl"); sxTpl = Uint8Array.from(atob(j.b64), c => c.charCodeAt(0)); }
    const blob = await sxFill(sxTpl, rows, month), a = document.createElement("a");
    a.href = URL.createObjectURL(blob); a.download = `รายงานภาษีขาย ${month.slice(5)}.${month.slice(0, 4)}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    say("");
  } catch (e) { say(e.message); }
  btn.disabled = false;
}
async function sxSetTemplate(file) {
  const say = t => { const e = $("#sxxe"); if (e) e.textContent = t; };
  putHtml("#sxxe", busyCard("กำลังบันทึกไฟล์ต้นแบบ", "รอสักครู่"));
  try {
    const buf = await file.arrayBuffer();
    await sxFill(buf, [], sxData.month);   // ตรวจว่าใช้เป็นต้นแบบได้
    const url = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = rej; r.readAsDataURL(file); });
    await api("tx_s_tpl_set", { b64: url.split(",")[1] });
    sxTpl = null; sxData.tpl = true;
    say(""); toast("บันทึกไฟล์ต้นแบบภาษีขายแล้ว");
  } catch (e) { say(e.message); }
}

/* ---------- นำเข้ารายชื่อผู้ขายจากแท็บ Master ของไฟล์บัญชี (อ่านในเครื่อง ส่งเฉพาะชื่อ เลขภาษี สาขา) ---------- */
async function txUnzip(buf) {
  const b = new Uint8Array(buf), v = new DataView(buf), dec = new TextDecoder(), files = {};
  let e = b.length - 22; while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error("ไฟล์ไม่ใช่ Excel (.xlsx)");
  for (let p = v.getUint32(e + 16, true), i = 0; i < v.getUint16(e + 10, true); i++) {
    const method = v.getUint16(p + 10, true), size = v.getUint32(p + 20, true), nl = v.getUint16(p + 28, true), skip = v.getUint16(p + 30, true) + v.getUint16(p + 32, true), lo = v.getUint32(p + 42, true);
    const name = dec.decode(b.subarray(p + 46, p + 46 + nl)), start = lo + 30 + v.getUint16(lo + 26, true) + v.getUint16(lo + 28, true), data = b.subarray(start, start + size);
    files[name] = async () => method === 0 ? dec.decode(data) : new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).text();
    p += 46 + nl + skip;
  }
  return files;
}
async function txReadVendors(buf) {
  const files = await txUnzip(buf), xml = async n => new DOMParser().parseFromString(await files[n](), "application/xml"), all = (d, t) => [...d.getElementsByTagName(t)];
  const wb = await xml("xl/workbook.xml"), sh = all(wb, "sheet").find(s => s.getAttribute("name") === "Master");
  if (!sh) throw new Error("ไม่พบแท็บ Master ในไฟล์");
  const rels = await xml("xl/_rels/workbook.xml.rels"), target = all(rels, "Relationship").find(r => r.getAttribute("Id") === sh.getAttribute("r:id")).getAttribute("Target");
  const ss = files["xl/sharedStrings.xml"] ? all(await xml("xl/sharedStrings.xml"), "si").map(si => all(si, "t").filter(t => t.parentNode.nodeName !== "rPh").map(t => t.textContent).join("")) : [];
  const ws = await xml(target.startsWith("/") ? target.slice(1) : "xl/" + target);
  const rows = all(ws, "row").map(r => { const o = {}; all(r, "c").forEach(c => { const t = c.getAttribute("t"), val = c.getElementsByTagName("v")[0]; const x = t === "s" ? ss[+val?.textContent] : t === "inlineStr" ? c.textContent : val ? val.textContent : ""; o[c.getAttribute("r").replace(/\d/g, "")] = String(x || "").trim(); }); return o; });
  let col = null; const out = [];
  rows.forEach(r => {
    if (!col) { const k = Object.keys(r), tax = k.find(c => /tax\s*id/i.test(r[c])), name = k.find(c => /seller/i.test(r[c])), br = k.find(c => /branch/i.test(r[c])); if (tax && name) col = { tax, name, br }; return; }
    let tax = String(r[col.tax] || "").replace(/\D/g, ""); if (tax.length === 12) tax = "0" + tax;
    if (r[col.name] && tax.length === 13) out.push([r[col.name], tax, col.br ? r[col.br] || "" : ""]);
  });
  return out;
}
async function txImport(file) {
  const note = t => { txProg = t ? busyCard(t, "อย่าปิดหน้านี้") : ""; putHtml("#txprog", txProg); };
  try {
    note("กำลังอ่านไฟล์");
    const rows = await txReadVendors(await file.arrayBuffer());
    if (!rows.length) throw new Error("ไม่พบรายชื่อผู้ขายในแท็บ Master");
    note("กำลังนำเข้ารายชื่อ");
    const j = await api("tx_import", { rows }); txVendors = j.vendors; note(""); txPaint(); toast(`เพิ่มผู้ขาย ${j.added} ราย`);
  } catch (e) { note(""); const x = $("#txe"); if (x) x.textContent = e.message; }
}

/* ---------- ผู้ดูแล ---------- */
let admUsers = null;
async function adminView() {
  $("#barbox").innerHTML = ""; if (!admUsers) $("#body").innerHTML = '<div class="empty">กำลังโหลด…</div>';
  try { admUsers = (await api("users")).users.map(u => Object.assign(u, { user: String(u.user) })); me.pend = admUsers.filter(u => u.status === "pending" || u.nameReq).length; } catch (e) { if (tab === "adm") $("#body").innerHTML = '<div class="err">' + esc(e.message) + "</div>"; return; }
  if (tab !== "adm") return; paintAdm();
}
async function showQuota() {
  const el = $("#sheet"), close = () => { el.innerHTML = ""; };
  el.innerHTML = '<div class="sheet-bg"><div class="sheet"><h3>โควตาคลาวด์วันนี้</h3><div id="qb" class="empty">กำลังโหลด…</div><div class="brow"><button class="btn sec" id="qc">ปิด</button></div></div></div>';
  $("#qc").onclick = close;
  try {
    const q = (await api("quota")).quota, left = Math.max(0, q.cap - q.used), pct = Math.min(100, Math.round(q.used * 100 / q.cap)), paused = q.pause > q.now, off = q.models.filter(m => m.until > q.now).length;
    const st = paused ? "⏸ พักรอโควตารีเซ็ต" : off ? `⚠ โมเดลเต็ม ${off}/${q.models.length}` : "✓ ปกติ";
    $("#qb").className = ""; $("#qb").innerHTML = `<b>${st}</b><div style="height:8px;margin:8px 0;background:#e5e7eb;border-radius:4px;overflow:hidden"><div style="width:${pct}%;height:100%;background:${pct > 80 ? "#dc2626" : pct > 50 ? "#d97706" : "#16a34a"}"></div></div><small>ใช้ไป ${q.used} / ${q.cap} ครั้ง · เหลือ ${left}<br>รีเซ็ตเที่ยงคืนเวลาแปซิฟิก (ราว 15:00 น. ไทย ช่วงหนาว)</small>`;
  } catch (e) { $("#qb").textContent = e.message; }
}
function paintAdm() {
  const U = admUsers, pend = U.filter(u => u.status === "pending"), rest = U.filter(u => u.status !== "pending"), names = rest.filter(u => u.nameReq);
  const urow = u => `<button class="urow2" data-u="${esc(u.user)}"><span class="avatar">${esc((u.name || u.user).charAt(0).toUpperCase())}</span><div class="un"><b>${esc(u.name)}</b><small>${esc(u.user)} · ${RL(u.role)}${u.role === "admin" ? "" : " · " + DL(u.dept)}${u.status === "disabled" ? " · ปิดบัญชี" : ""}</small></div>${ic("cr")}</button>`;
  $("#body").innerHTML = `<div class="sec-t"><span>ผู้ใช้งาน</span><span class="acts"><button class="btn sm sec" id="qbtn">โควตาคลาวด์</button><button class="btn sm" id="addu">${ic("users", "s")}เพิ่มผู้ใช้</button></span></div>
  ${pend.length ? `<div class="card"><div class="sec-t" style="margin:0 0 6px"><span>รออนุมัติ (${pend.length})</span></div>${pend.map(u => `<div class="urow"><div class="un"><b>${esc(u.name)}</b><small>${esc(u.user)}</small></div><div class="ub"><select class="in pdp" aria-label="แผนก" data-u="${esc(u.user)}" style="width:auto;height:38px">${DOPT("tech")}</select><button class="btn sm" data-a="ok" data-u="${esc(u.user)}">อนุมัติ</button><button class="btn sec sm" data-a="del" data-u="${esc(u.user)}">ปฏิเสธ</button></div></div>`).join("")}</div>` : ""}
  ${names.length ? `<div class="card"><div class="sec-t" style="margin:0 0 6px"><span>คำขอเปลี่ยนชื่อ (${names.length})</span></div>${names.map(u => `<div class="urow"><div class="un"><b translate="no">${esc(u.name)} → ${esc(u.nameReq)}</b><small>${esc(u.user)}</small></div><div class="ub"><button class="btn sm" data-n="1" data-u="${esc(u.user)}">อนุมัติ</button><button class="btn sec sm" data-n="0" data-u="${esc(u.user)}">ปฏิเสธ</button></div></div>`).join("")}</div>` : ""}
  <div class="card" style="padding:4px 10px">${rest.length ? rest.map(urow).join("") : '<div class="empty">ยังไม่มีผู้ใช้</div>'}</div><div id="sheet"></div>`;
  $("#addu").onclick = () => sheet("add");
  $("#qbtn").onclick = showQuota;
  document.querySelectorAll("button[data-a]").forEach(b => b.onclick = async () => {
    const u = b.dataset.u; if (b.dataset.a === "del" && !confirm("ปฏิเสธและลบ " + u + " ?")) return;
    b.disabled = true; try { await (b.dataset.a === "ok" ? api("setUser", { target: u, status: "active", dept: b.parentNode.querySelector(".pdp").value }) : api("delUser", { target: u })); await adminView(); toast(b.dataset.a === "ok" ? "อนุมัติแล้ว" : "ลบแล้ว"); } catch (e) { toast(e.message, 1); b.disabled = false; }
  });
  document.querySelectorAll("button[data-n]").forEach(b => b.onclick = async () => {
    const u = U.find(x => x.user === b.dataset.u), ok = b.dataset.n === "1";
    b.disabled = true; try { await api("decName", { target: u.user, name: u.nameReq, approve: ok }); if (u.user === String(me.user) && ok) me.name = u.nameReq; await adminView(); toast(ok ? "อนุมัติแล้ว" : "ปฏิเสธแล้ว"); } catch (e) { toast(e.message, 1); await adminView(); }
  });
  document.querySelectorAll("button.urow2").forEach(b => b.onclick = () => sheet("edit", b.dataset.u));
}
function sheet(kind, code) {
  const u = admUsers.find(x => x.user === code), self = u && u.user === String(me.user), el = $("#sheet");
  const close = () => { el.innerHTML = ""; };
  const act = async (fn, msg) => { try { await fn(); close(); await adminView(); toast(msg); } catch (e) { $("#se").textContent = e.message; } };
  if (kind === "add") {
    el.innerHTML = `<div class="sheet-bg"><div class="sheet"><h3>เพิ่มผู้ใช้</h3>
    <label class="f">รหัสพนักงาน</label><input class="in" id="nu" placeholder="เช่น CH-1232" autocapitalize="characters">
    <label class="f">ชื่อที่แสดง</label><input class="in" id="nn" placeholder="ชื่อ-สกุล">
    <label class="f">รหัสผ่านเริ่มต้น (อย่างน้อย 6 ตัว)</label><input class="in" id="np" type="text" autocomplete="off">
    <label class="f">ระดับ</label><select class="in" id="nr"><option value="user">พนักงาน</option><option value="lead">หัวหน้า</option><option value="admin">ผู้ดูแล</option></select>
    <label class="f">แผนก</label><select class="in" id="ndp">${DOPT("tech")}</select>
    <div class="err" id="se"></div><div class="brow"><button class="btn sec" id="c">ยกเลิก</button><button class="btn" id="s">เพิ่ม</button></div></div></div>`;
    $("#c").onclick = close; $("#s").onclick = () => act(() => api("addUser", { user: $("#nu").value, name: $("#nn").value, pass: $("#np").value, role: $("#nr").value, dept: $("#ndp").value }), "เพิ่มผู้ใช้แล้ว");
    return;
  }
  el.innerHTML = `<div class="sheet-bg"><div class="sheet"><h3>${esc(u.name)}</h3><div class="sub" style="color:var(--mute);margin-bottom:8px">${esc(u.user)} · ${RL(u.role)} · ${u.status === "active" ? "ใช้งานอยู่" : "ปิดบัญชี"}</div>
  ${self ? '<div class="msg warn">นี่คือบัญชีของคุณ เปลี่ยนสิทธิ์/ปิด/ลบตัวเองไม่ได้</div>' : `${["user", "lead", "admin"].filter(r => r !== u.role).map(r => `<button class="btn sec rr" data-r="${r}" style="margin-bottom:8px">เปลี่ยนเป็น${RL(r)}</button>`).join("")}<button class="btn sec" id="d" style="margin-bottom:8px">${u.status === "active" ? "ปิดบัญชี" : "เปิดบัญชี"}</button>`}
  ${u.role === "admin" ? "" : `<label class="f">แผนก (เมนูที่เข้าได้)</label><select class="in" id="dpt" style="margin-bottom:8px">${DOPT(u.dept)}</select>`}<button class="btn sec" id="p" style="margin-bottom:8px">ตั้งรหัสผ่านใหม่</button>${self ? "" : '<button class="btn" id="x" style="background:var(--bad);margin-bottom:8px">ลบผู้ใช้</button>'}
  <div class="err" id="se"></div><button class="btn sec" id="c">ปิด</button></div></div>`;
  $("#c").onclick = close;
  document.querySelectorAll(".rr").forEach(b => b.onclick = () => act(() => api("setUser", { target: u.user, role: b.dataset.r }), "เปลี่ยนสิทธิ์แล้ว"));
  if ($("#dpt")) $("#dpt").onchange = e => act(() => api("setUser", { target: u.user, dept: e.target.value }), "เปลี่ยนแผนกแล้ว");
  if ($("#d")) $("#d").onclick = () => act(() => api("setUser", { target: u.user, status: u.status === "active" ? "disabled" : "active" }), "บันทึกแล้ว");
  if ($("#x")) $("#x").onclick = () => { if (confirm("ลบ " + u.user + " ถาวร? (รูปและค่าที่เคยบันทึกยังอยู่)")) act(() => api("delUser", { target: u.user }), "ลบแล้ว"); };
  $("#p").onclick = () => { const pw = prompt("รหัสผ่านใหม่ของ " + u.user + " (อย่างน้อย 6 ตัว)"); if (pw) act(() => api("resetPw", { target: u.user, pass: pw }), "ตั้งรหัสผ่านใหม่แล้ว"); };
}

(async () => { if (tok && tokExpired()) { tok = ""; ls.del("mtok"); ls.del("msnap"); } if (tok) { try { await start(); } catch (e) { render(); } } else render(); })();
})();
