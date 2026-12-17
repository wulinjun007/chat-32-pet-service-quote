// t3：survey-core 用 JSON 定义「服务确认单」，校验必填、勾选「不包含项」确认、授权项默认不勾。运行：node trials/t3_survey.mjs
import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire(import.meta.url); const { Model } = require("survey-core");
const json = { elements: [
  { type: "text", name: "pet", title: "宠物名称 / 品种 / 体重", isRequired: true },
  { type: "text", name: "owner", title: "主人称呼", isRequired: true },
  { type: "checkbox", name: "excluded", title: "已告知以下项目不在本次价格内", isRequired: true, minSelectedChoices: 2, choices: ["开结", "去油", "挤肛门腺", "安抚费"] },
  { type: "boolean", name: "risk", title: "已告知风险（应激、皮肤问题等）", isRequired: true, validators: [{ type: "expression", expression: "{risk} = true", text: "必须确认风险告知" }] },
  { type: "checkbox", name: "consent", title: "信息使用授权（可不选）", choices: ["服务照片发给主人", "照片用于门店宣传"] } ] };
function run(data) { const m = new Model(json); m.data = data; const ok = m.validate(false); return { ok, errors: m.getAllQuestions().filter(q => q.hasErrors(false, false)).map(q => q.name) }; }
const out = { surveyCore: JSON.parse(fs.readFileSync(new URL("./node_modules/survey-core/package.json", import.meta.url))).version,
  empty: run({}), oneExcluded: run({ pet: "豆豆 / 柯基 / 12kg", owner: "王先生", excluded: ["开结"], risk: true }),
  complete: run({ pet: "豆豆 / 柯基 / 12kg", owner: "王先生", excluded: ["开结", "去油"], risk: true }),
  consentDefault: new Model(json).getQuestionByName("consent").value ?? null };
fs.writeFileSync(new URL("./t3_result.json", import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
