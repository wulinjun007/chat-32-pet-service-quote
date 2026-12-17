/* 对话 32 的原始数字。来源：用户 Grok 对话，未独立核验。门店默认价取对话区间中值，均为建议值。 */
(function (root) {
  var SEED = {
    source: "来源：用户 Grok 对话，未独立核验",
    services: [
      { id: "dogS", name: "小型犬基础洗护", unit: "次", range: [60, 200], includes: "洗澡、吹干、剪甲、清耳", extra: { name: "造型", pct: null } },
      { id: "dogML", name: "中 / 大型犬基础洗护", unit: "次", range: [150, 500], includes: "洗澡、吹干、剪甲、清耳（对话未单列，按小型犬同类推断）", extra: { name: "造型", pct: [80, 150] } },
      { id: "cat", name: "猫咪洗护", unit: "次", range: [80, 200], includes: "对话未列明", extra: { name: "长毛加价", pct: [30, 50] } },
      { id: "feed", name: "上门喂养", unit: "次", range: [50, 95] },
      { id: "cage", name: "门店笼养", unit: "天", range: [40, 200] },
      { id: "home", name: "家庭寄养", unit: "天", range: [25, 150] },
      { id: "vet", name: "宠物医院寄养", unit: "天", range: [100, 300] },
      { id: "hotel", name: "高端酒店式寄养", unit: "晚", range: [288, 1688] }
    ],
    addons: [
      { id: "knot", name: "开结", range: [50, 150] },
      { id: "degrease", name: "去油", range: null },
      { id: "anal", name: "挤肛门腺", range: null },
      { id: "calm", name: "安抚费", range: null }
    ],
    memorial: ["服务前后照", "爪印", "证书", "视频"],
    city: [30, 50], holiday: [20, 100],
    lure: [9.9, 19.9, 30], lureMultiple: [5, 10],
    claims: { hiddenFee: [60, 90], noContractFail: 60 },
    saas: [700, 3000],
    sources: 57,
    attachment: "对话提到 PDF 附件「宠物服务透明报价与交接模板.pdf（132 KB，7 页）」，导出的对话里没有这个文件，本站没有拿到。"
  };
  if (typeof module !== "undefined" && module.exports) module.exports = SEED; else root.SEED = SEED;
})(this);
