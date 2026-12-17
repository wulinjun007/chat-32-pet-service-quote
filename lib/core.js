/* 宠物服务透明报价 · 核心（浏览器与 Node 共用）。金额一律按「分」整数计算，避免 0.1+0.2 误差。 */
(function (root) {
  function fen(y) { return Math.round(Number(y || 0) * 100); }
  function yuan(f) { return (f / 100).toFixed(2); }
  function mid(r) { return r ? Math.round((r[0] + r[1]) / 2) : null; }
  // q: {lines:[{name,price,qty,mandatory,inBase}], cityPct, holidayPct, advertised}
  function quote(q) {
    var base = 0, opt = 0, hidden = [];
    q.lines.forEach(function (l) {
      var v = fen(l.price) * (l.qty || 1);
      if (l.inBase) base += v; else opt += v;
      if (l.mandatory && !l.inBase) hidden.push(l.name);
    });
    var sub = base + opt, mult = (100 + (q.cityPct || 0)) * (100 + (q.holidayPct || 0));
    var total = Math.round(sub * mult / 10000);
    var adv = fen(q.advertised), ratio = adv ? Math.round(total / adv * 100) / 100 : null;
    return { base: base, opt: opt, sub: sub, total: total, surcharge: total - sub, hiddenMandatory: hidden, ratio: ratio };
  }
  function check(q, r, ratioWarn) {
    var f = [];
    if (r.hiddenMandatory.length) f.push({ lv: "bad", text: "强制项目没进基础价：" + r.hiddenMandatory.join("、") + "。对话的规则是「强制费用必须纳入基础报价」" });
    if (r.ratio != null && r.ratio >= ratioWarn) f.push({ lv: "bad", text: "最终价是标价的 " + r.ratio + " 倍，超过 " + ratioWarn + " 倍提醒线（建议值）" });
    q.lines.forEach(function (l) { if (!(fen(l.price) > 0)) f.push({ lv: "mid", text: "「" + l.name + "」没有填价格" }); });
    if (!f.length) f.push({ lv: "ok", text: "强制项目都在基础价里，没有空价格" });
    return f;
  }
  // 订金分配：按比例拆，余数给第一份（整数分，合计不丢分）
  function allocate(total, ratios) {
    var sum = ratios.reduce(function (a, b) { return a + b; }, 0), parts = ratios.map(function (r) { return Math.floor(total * r / sum); });
    var left = total - parts.reduce(function (a, b) { return a + b; }, 0); for (var i = 0; left > 0; i = (i + 1) % parts.length, left--) parts[i]++;
    return parts;
  }
  // 时间安排：start "HH:MM"，steps [{name, min}]
  function schedule(start, steps) {
    var m = start.split(":"), t = (+m[0]) * 60 + (+m[1]);
    return steps.map(function (s) { var a = t; t += Math.max(0, +s.min || 0); return { name: s.name, from: hm(a), to: hm(t), who: s.who || "", how: s.how || "" }; });
  }
  function hm(t) { t = ((t % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, "0") + ":" + String(t % 60).padStart(2, "0"); }
  function maskPhone(s) { return String(s).replace(/(1[3-9][0-9])[0-9]{4}([0-9]{4})/g, "$1****$2"); }
  // 交付验收：结算价与报价比较
  function settle(quoted, final, tolPct, consent) {
    var d = final - quoted, over = quoted ? d / quoted * 100 : 0;
    return { diff: d, overPct: Math.round(over * 10) / 10, needConsent: over > tolPct, ok: over <= tolPct || !!consent };
  }
  // 采购评估（全部输入为建议值）
  function roi(p) {
    var save = p.complaintsAvoided * p.costPerComplaint + p.repeatGain, net = save - p.fee;
    return { save: save, net: net, roi: p.fee ? Math.round(net / p.fee * 100) : null, breakEvenComplaints: p.costPerComplaint ? Math.ceil(Math.max(0, p.fee - p.repeatGain) / p.costPerComplaint) : null };
  }
  // 确认单完整性：宠物名、主人称呼、手机号格式（选填）、至少确认 2 项不含项目、风险告知
  function validateConfirm(f) {
    var e = [];
    if (!String(f.pet || "").trim()) e.push({ k: "pet", text: "宠物名没填" });
    if (!String(f.owner || "").trim()) e.push({ k: "owner", text: "主人称呼没填" });
    if (String(f.phone || "").trim() && !/^1[3-9][0-9]{9}$/.test(String(f.phone).replace(/[\s-]/g, ""))) e.push({ k: "phone", text: "手机号不是 11 位" });
    if ((f.excluded || []).length < 2) e.push({ k: "excluded", text: "「不含项目」至少确认 2 项" });
    if (!f.risk) e.push({ k: "risk", text: "风险告知还没确认" });
    return e;
  }
  function audit(S) {
    var f = [], dML = S.services[1], cat = S.services[2];
    f.push({ id: "LURE", ok: true, text: "「低价引流 9.9 / 19.9 / 30 元，最终可达标价 5–10 倍」：折算最终价 " + S.lure.map(function (x) { return x + " → " + yuan(fen(x) * 5) + "–" + yuan(fen(x) * 10); }).join("，") + " 元。与对话给的小型犬基础洗护 60–200 元对得上量级" });
    f.push({ id: "ML", ok: true, text: "中 / 大型犬：基础 150–500 元，造型加 80–150% → 造型后 " + Math.round(150 * 1.8) + "–" + Math.round(500 * 2.5) + " 元（只做乘法，原始区间未核验）" });
    f.push({ id: "CAT", ok: true, text: "猫咪：80–200 元，长毛加 30–50% → " + Math.round(80 * 1.3) + "–" + Math.round(200 * 1.5) + " 元" });
    f.push({ id: "CITY", ok: true, text: "一线城市上浮 30–50% 再叠节假日 20–100%：同一项目最多是基准价的 " + (1.5 * 2) + " 倍，最少 " + (1.3 * 1.2).toFixed(2) + " 倍" });
    f.push({ id: "HF", ok: false, text: "「隐性收费相关投诉占比约 60–90%」区间跨度 30 个点，没有样本量和统计口径；「超 60% 维权失败案例」也没有出处" });
    f.push({ id: "SAAS", ok: true, text: "门店 SaaS 年费 700–3000 元，折合每月 " + (700 / 12).toFixed(0) + "–" + (3000 / 12).toFixed(0) + " 元" });
    f.push({ id: "INC", ok: false, text: "中大型犬与猫的「基础包含」对话没有写明，只有小型犬写了「洗澡 + 吹干 + 剪甲 + 清耳」；去油、挤肛门腺、安抚费没有价格" });
    f.push({ id: "SRC", ok: false, text: "对话标了 " + S.sources + " 个来源，正文一条没列。" + S.attachment });
    return f;
  }
  var API = { fen: fen, yuan: yuan, mid: mid, quote: quote, check: check, allocate: allocate, schedule: schedule, maskPhone: maskPhone, settle: settle, roi: roi, validateConfirm: validateConfirm, audit: audit };
  if (typeof module !== "undefined" && module.exports) module.exports = API; else root.PQ = API;
})(this);
