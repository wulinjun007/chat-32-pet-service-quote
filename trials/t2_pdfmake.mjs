// t2：pdfmake 在 Node 里生成中文「服务确认单」PDF（嵌入系统 Noto Sans CJK 字体），检查字体是否嵌入。运行：node trials/t2_pdfmake.mjs
import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire(import.meta.url); const pdfmake = require("pdfmake");
const ttc = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc", ttcB = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc";
pdfmake.setUrlAccessPolicy(() => false); pdfmake.setLocalAccessPolicy(p => p.startsWith("/usr/share/fonts/"));
pdfmake.addFonts({ CJK: { normal: [ttc, "NotoSansCJKsc-Regular"], bold: [ttcB, "NotoSansCJKsc-Bold"] } });
const doc = pdfmake.createPdf({ defaultStyle: { font: "CJK", fontSize: 10 }, content: [
  { text: "服务确认单（样张）", bold: true, fontSize: 16 }, { text: "来源：用户 Grok 对话，未独立核验；价格为建议值", fontSize: 8 },
  { table: { widths: ["*", 60, 60], body: [["项目", "基础包含", "金额（元）"], ["小型犬基础洗护（洗澡、吹干、剪甲、清耳）", "是", "130.00"], ["开结", "否，需另行确认", "100.00"]] } },
  { text: "□ 同意服务照片仅用于本次交付　□ 同意用于门店宣传（默认不勾选）", margin: [0, 8, 0, 0] } ] });
const file = new URL("./out/服务确认单样张.pdf", import.meta.url).pathname;
await doc.write(decodeURIComponent(file));
const buf = fs.readFileSync(decodeURIComponent(file)), txt = buf.toString("latin1");
const out = { pdfmake: require("pdfmake/package.json").version, bytes: buf.length, header: txt.slice(0, 8), font_embedded: /NotoSansCJKsc/.test(txt), pages: (txt.match(/\/Type \/Page[^s]/g) || []).length };
fs.writeFileSync(new URL("./t2_result.json", import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
