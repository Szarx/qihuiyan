# 契慧眼 — 适老化合同 AI 审阅系统

> 让 AI 帮长辈读懂合同，远离霸王条款 🛡️

[![Node](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.x-lightgrey?logo=express)](https://expressjs.com)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel-black?logo=vercel)](https://vercel.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

> 🏆 **TRAE AI 创造力大赛** — 社会公益赛道参赛作品

---

## 🎯 解决的问题

老年人面对保险合同、理财协议、消费协议时，密密麻麻的条款根本看不懂，常常被「自动续费」「高额违约金」「免责声明」等霸王条款坑害。

**契慧眼** 用 AI 帮他们：
- 📄 上传合同 → AI 自动分析风险条款
- 🚦 红/黄/绿三级风险标注，一眼看清哪里有问题
- 🗣️ 法律术语翻译成大白话，语音播报
- 👨‍👩‍👧 一键分享给子女协同审阅

---

## 🚀 快速启动

```bash
# 1. 克隆项目
git clone https://github.com/Szarx/qihuiyan.git
cd qihuiyan

# 2. 安装依赖
npm install

# 3. 配置 API Key
cp .env.example .env
# 编辑 .env 填入你的 DeepSeek API Key

# 4. 启动
npm start

# 5. 浏览器打开
# http://localhost:3000
```

---

## ✨ 功能一览

| 功能 | 说明 |
|------|------|
| 📤 合同导入 | 上传 PDF/TXT 文件，或直接粘贴文字 |
| 🔍 AI 审查 | DeepSeek 大模型逐条分析合同条款 |
| 🚦 风险标注 | 红色（严重）/ 橙色（需注意）/ 绿色（正常）三级可视 |
| 📖 白话翻译 | 法律术语 → 老年人能听懂的大白话 |
| 🔊 语音播报 | 浏览器原生 TTS 朗读风险摘要 |
| 🔗 一键分享 | 生成分享链接发给子女 |
| 📱 响应式 | 大字体，手机上也能清晰查看 |

---

## 🧪 内置测试合同

项目 `测试合同/` 目录包含三份典型案例：

1. **保健品购买协议** — 自动续费 + 高额违约金 + 退款苛刻
2. **养老年金保险协议** — 自动续保 + 退保损失大 + 分红不保证
3. **代客理财协议** — 交出交易密码 + 单方免责 + 管理费不退

---

## 🏗️ 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | HTML5 + CSS3 + Vanilla JS + PDF.js |
| 后端 | Node.js + Express |
| AI | DeepSeek API（Prompt Engineering） |
| 语音 | Web Speech API（浏览器原生 TTS） |
| 部署 | Vercel |

---

## 📁 项目结构

```
qihuiyan/
├── server.js           # Express 后端（API 代理 + 静态文件）
├── qihuiyan.html       # 前端 SPA（Hero + 功能展示）
├── assets/             # 静态资源
├── 测试合同/            # 内置测试合同样本
├── vercel.json         # Vercel 部署配置
└── 部署指南.md          # 详细部署文档
```

---

## 🔮 后续规划

- [ ] 微信小程序版本
- [ ] 接入更多 LLM（通义千问、文心一言）
- [ ] 合同历史记录与对比
- [ ] 子女端实时协同标注

---

> 💡 **让每一份合同，都有 AI 帮你把关。**
