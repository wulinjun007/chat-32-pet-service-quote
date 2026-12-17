# 宠物服务透明报价夹板（对话 32）

线上：https://wulinjun007.github.io/chat-32-pet-service-quote/

给宠物洗护和寄养门店用的五张单：报价单、确认单、时间安排、纪念品、交付验收，另有采购评估和对话自检。金额按「分」整数计算。数据只存在浏览器本地。

- 来源：用户 Grok 对话，未独立核验。默认价格取对话区间中值，是建议值，请换成门店实价。
- 试跑：`trials/`（dinero.js / pdfmake / survey-core，`npm install` 后运行；PDF 样张不入库）
- 测试：`node tests/core.test.js`；`node tests/ui.mjs <url> screenshots`
- 部署：gh-pages 分支直接托管，没有用 Actions；带 .nojekyll
- 模板不构成法律意见。

代码 MIT。图片 media/*-ai.jpg 为 AI 生成。
