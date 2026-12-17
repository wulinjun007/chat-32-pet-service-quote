// t1：dinero.js 按整数「分」计算报价、节假日上浮和订金拆分，与浮点直接相加对比。运行：node trials/t1_dinero.mjs
import { createRequire } from "node:module"; import fs from "node:fs";
const require = createRequire(import.meta.url); const Dinero = require("dinero.js"); const C = require("../lib/core.js");
const D = y => Dinero({ amount: Math.round(y * 100), currency: "CNY" });
// 例：小型犬基础洗护 130（对话区间 60–200 的中值，建议值）+ 开结 100（50–150 中值）+ 3 次 19.9 元引流价
const sub = D(130).add(D(100)).add(D(19.9).multiply(3));
const holiday = sub.percentage(50); const total = sub.add(holiday);
const [deposit, rest] = total.allocate([30, 70]);
const floatSum = 130 + 100 + 19.9 * 3;
const core = C.quote({ lines: [{ name: "a", price: 130, inBase: true }, { name: "b", price: 100 }, { name: "c", price: 19.9, qty: 3 }], holidayPct: 50 });
const out = { dinero: require("dinero.js/package.json").version, subtotal: sub.toFormat("0.00"), total: total.toFormat("0.00"), deposit: deposit.toFormat("0.00"), rest: rest.toFormat("0.00"), float_sum: String(floatSum), core_total: C.yuan(core.total), match: C.yuan(core.total) === total.toFormat("0.00"), lure_9_9_x5_x10: [D(9.9).multiply(5).toFormat("0.00"), D(9.9).multiply(10).toFormat("0.00")] };
fs.writeFileSync(new URL("./t1_result.json", import.meta.url), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out));
