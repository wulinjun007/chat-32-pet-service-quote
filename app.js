/* 透明报价夹板：交互 */
(function () {
  var S = window.SEED, P = window.PQ, K = "pq32-";
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return [].slice.call(document.querySelectorAll(s)); };
  function h(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function load(k, d) { try { var v = JSON.parse(localStorage.getItem(K + k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  var ORD = load("ord", null); if (!ORD) { ORD = "32-" + new Date().toISOString().slice(5, 10).replace("-", "") + "-" + String(Math.floor(Math.random() * 900) + 100); save("ord", ORD); }
  var svcById = {}; S.services.forEach(function (s) { svcById[s.id] = s; });
  var q = load("q", null) || { svc: "dogS", price: P.mid(S.services[0].range), qty: 1, ex: false, expct: null, city: 0, hol: 0, adv: 19.9, warn: 5,
    adds: S.addons.map(function (a) { return { id: a.id, use: a.id === "knot", price: a.range ? P.mid(a.range) : "", mand: a.id === "knot", inBase: false }; }) };
  // tabs
  var tabs = $$("[role=tab]");
  function show(id) { tabs.forEach(function (t) { var on = t.id === id; t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1; $("#" + t.getAttribute("aria-controls")).hidden = !on; }); save("tab", id); }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t.id); });
    t.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return; e.preventDefault(); var n = tabs[(i + d + tabs.length) % tabs.length]; show(n.id); n.focus(); });
  });
  show(load("tab", "tb-q"));
  // ① quote
  $("#q-svc").innerHTML = S.services.map(function (s) { return '<option value="' + s.id + '">' + h(s.name) + "（" + s.range[0] + "–" + s.range[1] + " 元/" + s.unit + "）</option>"; }).join("");
  $("#q-adds").innerHTML = S.addons.map(function (a, i) { return "<tr><th scope=\"row\">" + h(a.name) + (a.range ? "<small>对话 " + a.range[0] + "–" + a.range[1] + "</small>" : "<small>对话没给价格</small>") + "</th>" +
    '<td><input type="checkbox" data-a="' + i + '" data-f="use" aria-label="选用' + h(a.name) + '"></td><td><input type="number" min="0" step="1" data-a="' + i + '" data-f="price" aria-label="' + h(a.name) + '价格"></td>' +
    '<td><input type="checkbox" data-a="' + i + '" data-f="mand" aria-label="' + h(a.name) + '是强制项"></td><td><input type="checkbox" data-a="' + i + '" data-f="inBase" aria-label="' + h(a.name) + '已含在基础价"></td></tr>'; }).join("");
  function fillQ() {
    var s = svcById[q.svc]; $("#q-svc").value = q.svc; $("#q-price").value = q.price; $("#q-qty").value = q.qty; $("#q-unit").textContent = s.unit;
    $("#q-rng").textContent = "对话区间 " + s.range[0] + "–" + s.range[1] + " 元/" + s.unit + (s.includes ? "；包含：" + s.includes : "") + "。来源：用户 Grok 对话，未独立核验。";
    var ex = s.extra && s.extra.pct; $("#q-exrow").hidden = !ex;
    if (ex) { $("#q-exname").textContent = s.extra.name + "（对话 +" + ex[0] + "–" + ex[1] + "%）"; $("#q-ex").checked = !!q.ex; $("#q-expct").value = q.expct == null ? ex[0] : q.expct; }
    q.adds.forEach(function (a, i) { $$('[data-a="' + i + '"]').forEach(function (el) { if (el.type === "checkbox") el.checked = !!a[el.dataset.f]; else el.value = a[el.dataset.f]; }); });
    $("#q-city").value = q.city; $("#q-hol").value = q.hol; $("#q-adv").value = q.adv; $("#q-warn").value = q.warn;
  }
  function lines() {
    var s = svcById[q.svc], L = [{ name: s.name, price: q.price, qty: Math.max(1, +q.qty || 1), mandatory: true, inBase: true }];
    if (s.extra && s.extra.pct && q.ex) { var pct = q.expct == null ? s.extra.pct[0] : +q.expct; L.push({ name: s.extra.name + " " + pct + "%", price: (P.fen(q.price) * pct / 100 / 100).toFixed(2), qty: Math.max(1, +q.qty || 1), mandatory: false, inBase: false }); }
    q.adds.forEach(function (a, i) { if (a.use) L.push({ name: S.addons[i].name, price: a.price, qty: 1, mandatory: !!a.mand, inBase: !!a.inBase }); });
    return L;
  }
  var last = null;
  function calcQ() {
    var Q = { lines: lines(), cityPct: +q.city || 0, holidayPct: +q.hol || 0, advertised: q.adv };
    var r = P.quote(Q); last = r;
    var rows = Q.lines.map(function (l) { return "<tr><td>" + h(l.name) + (l.qty > 1 ? " ×" + l.qty : "") + "</td><td><span class=\"tag " + (l.inBase ? "in" : "out") + "\">" + (l.inBase ? "基础价" : "另收") + "</span>" + (l.mandatory && !l.inBase ? '<span class="tag warn">强制</span>' : "") + "</td><td class=\"num\">" + P.yuan(P.fen(l.price) * l.qty) + "</td></tr>"; }).join("");
    $("#q-out").innerHTML = '<div class="slip-h"><span>报价单</span><span class="no">单号 ' + ORD + "</span></div>" +
      "<table><tbody>" + rows + "</tbody></table><dl>" +
      "<dt>基础价</dt><dd>" + P.yuan(r.base) + "</dd><dt>另收</dt><dd>" + P.yuan(r.opt) + "</dd><dt>城市 / 节假日上浮</dt><dd>" + P.yuan(r.surcharge) + "</dd>" +
      '<dt class="tot">合计</dt><dd class="tot" id="q-total">' + P.yuan(r.total) + "</dd></dl>" +
      (r.ratio != null ? '<p class="ratio">是宣传标价 ' + P.yuan(P.fen(q.adv)) + " 元的 <b>" + r.ratio + "</b> 倍</p>" : "");
    $("#q-flags").innerHTML = P.check(Q, r, +q.warn || 5).map(function (f) { return '<li class="' + (f.lv === "ok" ? "ok" : "bad") + '">' + h(f.text) + "</li>"; }).join("");
    save("q", q); calcS(); sheet();
  }
  $("#q-svc").addEventListener("change", function () { q.svc = this.value; q.price = P.mid(svcById[q.svc].range); q.ex = false; q.expct = null; fillQ(); calcQ(); });
  $("#p-q").addEventListener("input", function (e) {
    var t = e.target; if (t.id === "q-svc") return;
    if (t.dataset.a != null) { var a = q.adds[+t.dataset.a]; a[t.dataset.f] = t.type === "checkbox" ? t.checked : t.value; }
    else if (t.id === "q-ex") q.ex = t.checked; else if (t.id) q[t.id.slice(2)] = t.value;
    calcQ();
  });
  // ② confirm
  var EX = ["造型", "开结", "去油", "挤肛门腺", "安抚费", "药浴"];
  $("#c-ex").innerHTML = EX.map(function (x) { return '<label class="ck"><input type="checkbox" name="excluded" value="' + x + '"> ' + x + "</label>"; }).join("");
  var cf = $("#c-form"), cd = load("c", {});
  [].forEach.call(cf.elements, function (el) { if (!el.name || cd[el.name] == null) return; if (el.type === "checkbox") el.checked = el.name === "excluded" ? cd.excluded.indexOf(el.value) >= 0 : !!cd[el.name]; else el.value = cd[el.name]; });
  function readC() { var f = { excluded: [] }; [].forEach.call(cf.elements, function (el) { if (!el.name) return; if (el.name === "excluded") { if (el.checked) f.excluded.push(el.value); } else f[el.name] = el.type === "checkbox" ? el.checked : el.value.trim(); }); return f; }
  function sheet() {
    var f = readC(), s = svcById[q.svc];
    $("#c-sheet").innerHTML = '<div class="fs-h"><b>服务确认单</b><span>单号 ' + ORD + "</span></div>" +
      "<p>宠物：" + (h(f.pet) || "______") + "　品种 / 体型：" + (h(f.breed) || "______") + "</p><p>主人：" + (h(f.owner) || "______") + "　电话：" + (f.phone ? h(P.maskPhone(f.phone.replace(/[\s-]/g, ""))) : "______") + "</p>" +
      "<p>项目：" + h(s.name) + (s.includes ? "（含 " + h(s.includes) + "）" : "") + "　报价合计：" + (last ? P.yuan(last.total) : "") + " 元</p>" +
      "<p>本次不含：" + (f.excluded.length ? h(f.excluded.join("、")) : "______") + "</p>" +
      "<p>" + (f.risk ? "☑" : "☐") + " 风险告知　" + (f.photoMemo ? "☑" : "☐") + " 纪念照　" + (f.photoAd ? "☑" : "☐") + " 宣传用图</p><p class=\"sig\">主人签字：__________　门店：__________</p>";
  }
  cf.addEventListener("input", function () { save("c", readC()); sheet(); $("#c-print").disabled = true; $("#c-msg").textContent = ""; });
  $("#c-check").addEventListener("click", function () {
    var e = P.validateConfirm(readC()), m = $("#c-msg");
    m.className = "msg" + (e.length ? " bad" : ""); m.textContent = e.length ? "还差 " + e.length + " 项：" + e.map(function (x) { return x.text; }).join("；") : "确认单完整，可以打印给主人签字";
    $("#c-print").disabled = !!e.length;
  });
  $("#c-print").addEventListener("click", function () { document.body.classList.add("pr-c"); window.print(); document.body.classList.remove("pr-c"); });
  // ③ schedule
  var steps = load("t", [{ name: "接待检查（皮肤、毛结、情绪）", min: 10, who: "前台 + 美容师，当面告知不含项目" }, { name: "服务中", min: 60, who: "美容师" }, { name: "中途更新", min: 5, who: "发 1 张照片给主人" }, { name: "交付验收", min: 15, who: "对照报价结算，交纪念品" }]);
  var start = load("ts", "10:00");
  function drawT() {
    $("#t-start").value = start;
    $("#t-steps").innerHTML = steps.map(function (s, i) { return '<tr><th scope="row">' + h(s.name) + '</th><td><input type="number" min="0" step="5" data-t="' + i + '" value="' + s.min + '" aria-label="' + h(s.name) + '分钟"></td><td>' + h(s.who) + "</td></tr>"; }).join("");
    calcT();
  }
  function calcT() { $("#t-out").innerHTML = P.schedule(start || "10:00", steps).map(function (x) { return "<li><time>" + x.from + "–" + x.to + "</time> " + h(x.name) + "</li>"; }).join(""); save("t", steps); save("ts", start); }
  $("#t-start").addEventListener("input", function () { start = this.value; calcT(); });
  $("#t-steps").addEventListener("input", function (e) { var i = e.target.dataset.t; if (i != null) { steps[+i].min = Math.max(0, +e.target.value || 0); calcT(); } });
  // ④ memorial
  var mem = load("m", S.memorial.map(function (n) { return { name: n, on: false, price: "" }; }));
  $("#m-tab").innerHTML = mem.map(function (m, i) { return '<tr><th scope="row">' + h(m.name) + '</th><td><input type="checkbox" data-m="' + i + '" data-f="on" aria-label="要' + h(m.name) + '"></td><td><input type="number" min="0" step="1" data-m="' + i + '" data-f="price" aria-label="' + h(m.name) + '价格"></td></tr>'; }).join("");
  $$("[data-m]").forEach(function (el) { var m = mem[+el.dataset.m]; if (el.type === "checkbox") el.checked = m.on; else el.value = m.price; });
  function calcM() {
    var on = mem.filter(function (m) { return m.on; }), miss = on.filter(function (m) { return !(P.fen(m.price) > 0); }), sum = on.reduce(function (a, m) { return a + P.fen(m.price); }, 0);
    $("#m-out").innerHTML = on.length ? "已选 " + on.length + " 项，合计 <b>" + P.yuan(sum) + "</b> 元" + (miss.length ? '<span class="warn">「' + h(miss.map(function (m) { return m.name; }).join("、")) + "」还没填价格</span>" : "") : "主人还没选纪念品，合计 0.00 元";
    save("m", mem);
  }
  $("#m-tab").addEventListener("input", function (e) { var t = e.target, m = mem[+t.dataset.m]; if (!m) return; m[t.dataset.f] = t.type === "checkbox" ? t.checked : t.value; calcM(); });
  // ⑤ settle
  var sd = load("s", { final: "", tol: 10, consent: false });
  $("#s-final").value = sd.final; $("#s-tol").value = sd.tol; $("#s-consent").checked = sd.consent;
  function calcS() {
    if (!last) return; $("#s-quoted").textContent = P.yuan(last.total);
    sd = { final: $("#s-final").value, tol: $("#s-tol").value, consent: $("#s-consent").checked }; save("s", sd);
    if (sd.final === "") { $("#s-out").innerHTML = '<p class="hint">填上实际结算金额后显示结果</p>'; return; }
    var r = P.settle(last.total, P.fen(sd.final), +sd.tol || 0, sd.consent);
    $("#s-out").innerHTML = '<p class="stampline"><span class="seal ' + (r.ok ? "ok" : "bad") + '">' + (r.ok ? "可以结算" : "先别收钱") + "</span> 差额 " + (r.diff >= 0 ? "+" : "") + P.yuan(r.diff) + " 元（" + (r.overPct >= 0 ? "+" : "") + r.overPct + "%）" +
      (r.needConsent ? (sd.consent ? "，超出容差，主人已签字同意" : "，超出 " + (+sd.tol || 0) + "% 容差，需要主人签字同意") : "，在容差内") + "</p>";
  }
  ["#s-final", "#s-tol", "#s-consent"].forEach(function (s) { $(s).addEventListener("input", calcS); });
  // ⑥ roi
  var rd = load("r", { fee: Math.round((S.saas[0] + S.saas[1]) / 2), avoid: 0, cost: 0, rep: 0 });
  ["fee", "avoid", "cost", "rep"].forEach(function (k) { $("#r-" + k).value = rd[k]; $("#r-" + k).addEventListener("input", calcR); });
  function calcR() {
    ["fee", "avoid", "cost", "rep"].forEach(function (k) { rd[k] = Math.max(0, +$("#r-" + k).value || 0); }); save("r", rd);
    var r = P.roi({ fee: rd.fee, complaintsAvoided: rd.avoid, costPerComplaint: rd.cost, repeatGain: rd.rep });
    $("#r-out").innerHTML = '<p class="stampline"><span class="seal ' + (r.net >= 0 ? "ok" : "bad") + '">' + (r.net >= 0 ? "划算" : "不划算") + "</span> 一年省下 " + r.save + " 元，减去年费净 " + (r.net >= 0 ? "+" : "") + r.net + " 元" + (r.roi != null ? "（回报率 " + r.roi + "%）" : "") + "</p>" +
      (r.breakEvenComplaints != null ? "<p>按每次纠纷损失 " + rd.cost + " 元算，一年至少要少 <b>" + r.breakEvenComplaints + "</b> 次纠纷才回本。</p>" : "<p>填上「每次纠纷的损失」才能算回本次数。</p>");
  }
  // audit
  $("#a-out").innerHTML = P.audit(S).map(function (x) { return '<li data-id="' + x.id + '" class="' + (x.ok ? "ok" : "bad") + '">' + h(x.text) + "</li>"; }).join("");
  fillQ(); calcQ(); drawT(); calcM(); calcR();
})();
