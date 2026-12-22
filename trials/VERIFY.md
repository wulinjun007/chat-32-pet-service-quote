# 验证

验证时间：2026-12-22 17:37（上海时间）

## 自动化测试

| 测试 | 结果 |
|---|---|
| 核心计算 `node tests/core.test.js` | 23/23 通过 |
| 界面 `node tests/ui.mjs`（本地 127.0.0.1:8952，12-17） | 27/27 通过 |
| 界面 `node tests/ui.mjs`（线上 GitHub Pages，12-22） | 26/27；唯一未通过项是「无脚本报错」，原因是浏览器自动请求站点根目录的 https://wulinjun007.github.io/favicon.ico，该文件不存在（404）。页面自身引用的资源全部 200，其余 26 项全部通过 |

界面测试覆盖：两张 AI 图加载、10 个章节且最后一节为 verify、仓库表 10 行且评分卡按钮写 10 张、默认报价 230.00 与强制开结提示、节假日上浮 358.80、中大型犬与造型 685.00、空确认单差 4 项不能打印、填全可打印、手机号打码、报价单与确认单单号一致、拍照用途默认不勾、时间安排、纪念品、结算超报价约 10.9% 时先别收钱、刷新保留、采购评估、自检 8 条、标签键盘切换、axe WCAG A/AA 0 违规、390px 无横向溢出。

## Top 3 试跑

| 仓库 | 结果 | 证据 |
|---|---|---|
| dinerojs/dinero.js | 实测通过 | trials/t1_result.json：1.9.1，小计 289.70、合计 434.55、订金 130.37 / 尾款 304.18，与本站核心一致 |
| bpampuch/pdfmake | 实测通过 | trials/t2_result.json：0.3.16，生成 1 页 PDF，130,823 字节，中文字体内嵌 |
| surveyjs/survey-library | 实测通过 | trials/t3_result.json：survey-core 3.3.1，空表报 4 项、只勾 1 个不含项目仍报错、填全通过 |

## 线上 HEAD 检查

| 路径 | 状态 |
|---|---|
| / | 200 |
| report.md | 200 |
| app.js | 200 |
| lib/core.js | 200 |
| data/seed.js | 200 |
| assets/img-data.js | 200 |
| media/branches.svg | 200 |
| media/repos/01.svg | 200 |
| .nojekyll | 200 |
| trials/VERIFY.md | 200 |

## 部署说明

- 提交：main 与 gh-pages 当前都是 f819780（2026-12-17 18:54 上海时间，「上线：对话 32 十项内容与交互工具」）；本页是下一次推送，加入线上验证结果。
- GitHub Pages 从 gh-pages 分支托管，没有使用 Actions；根目录有 .nojekyll。
- 12-22 核对：本地 index.html、report.md、app.js 与线上内容的 SHA-256 一致。
- 对话里的价格区间与说法没有独立核验，标注「来源：用户 Grok 对话，未独立核验」；默认价格取对话区间中值，为建议值。
