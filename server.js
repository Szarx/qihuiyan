/**
 * 契慧眼 - 适老化合同AI审阅系统 后端服务
 * 
 * 功能：
 * 1. 提供静态文件服务（HTML、图片等）
 * 2. 代理 DeepSeek API 请求（解决 CORS 问题）
 * 
 * 启动方式：node server.js
 * 访问地址：http://localhost:3000
 * 
 * 安全说明：
 * API Key 通过环境变量 DEEPSEEK_API_KEY 读取，不硬编码在代码中。
 * 本地开发时从 .env 文件加载，部署时通过平台环境变量设置。
 */

const express = require('express');
const path = require('path');
const fs = require('fs');

// 加载 .env 文件（本地开发用，部署平台不需要）
try {
  require('dotenv').config();
} catch (e) {
  // dotenv 未安装时忽略，部署平台通过环境变量直接注入
}

const app = express();
const PORT = process.env.PORT || 3000;

// DeepSeek API 配置（从环境变量读取，不硬编码）
const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY;
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const DEEPSEEK_MODEL = 'deepseek-chat';

// 启动时检查 API Key 是否配置
if (!DEEPSEEK_API_KEY) {
  console.error('\n[错误] 未检测到 DEEPSEEK_API_KEY 环境变量！');
  console.error('请创建 .env 文件并添加：DEEPSEEK_API_KEY=你的API密钥\n');
  process.exit(1);
}

// 中间件
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// CORS 头（允许所有来源访问）
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    return res.sendStatus(200);
  }
  next();
});

// === 静态文件服务 ===
// 提供 HTML 页面和静态资源
app.use(express.static(__dirname));

// 主页路由
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'qihuiyan.html'));
});

// === API 代理：合同分析 ===
app.post('/api/analyze', async (req, res) => {
  try {
    const { contractText } = req.body;

    if (!contractText || contractText.trim().length < 20) {
      return res.status(400).json({
        success: false,
        error: '合同文本太短，请提供至少20个字符的合同内容'
      });
    }

    // 截断过长的文本
    const maxLength = 8000;
    const text = contractText.length > maxLength
      ? contractText.substring(0, maxLength) + '\n...(合同文本过长，已截断)'
      : contractText;

    // Prompt 工程
    const systemPrompt = `你是一个专门为老年人服务的合同审阅AI助手，名叫"契慧眼"。你的任务是分析合同文本，识别对消费者（特别是老年人）不利的风险条款，并用老年人能理解的大白话翻译法律术语。

请仔细分析合同文本，找出所有风险条款，返回严格的JSON格式结果。

风险分级标准：
- high（高风险/红色）：可能导致直接经济损失的条款，如自动续费/自动扣款、高额违约金、不退款或退款条件苛刻、单方调价权、转移资金控制权等
- medium（需注意/黄色）：需要留意但不一定造成直接损失的条款，如个人信息授权范围过宽、退款条件模糊、争议解决不利于消费者、分红不保证、体检费用自付、管理费不退等
- low（正常/绿色）：合理的保护性条款，如产品质量保证、正常合同主体信息等

只分析有实质内容的条款，跳过纯格式信息。

返回JSON格式如下（只返回JSON，不要有其他文字）：
{
  "risk_summary": {
    "high": 数字,
    "medium": 数字,
    "low": 数字
  },
  "clauses": [
    {
      "title": "条款标题（简短）",
      "original_text": "原文关键内容（引用原文）",
      "risk_level": "high或medium或low",
      "risk_type": "风险类型（如：自动续费、高额违约金、信息授权过宽等）",
      "translation": "用老年人能听懂的大白话翻译，以"就是说："开头",
      "example": "具体的生活化举例说明"
    }
  ],
  "overall_summary": "整体风险摘要，用于语音播报。包含高风险条款数量和最关键的风险提示。用口语化的表达，适合老年人收听。"
}`;

    const userPrompt = '请分析以下合同文本：\n\n' + text;

    console.log(`[分析请求] 合同长度: ${text.length} 字符`);

    // 调用 DeepSeek API
    const response = await fetch(DEEPSEEK_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + DEEPSEEK_API_KEY
      },
      body: JSON.stringify({
        model: DEEPSEEK_MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        temperature: 0.3,
        max_tokens: 4000
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[DeepSeek API 错误]', response.status, errorData);
      return res.status(response.status).json({
        success: false,
        error: errorData.error ? errorData.error.message : `API请求失败 (HTTP ${response.status})`
      });
    }

    const data = await response.json();
    const content = data.choices[0].message.content;

    // 解析 JSON（处理 markdown 代码块包裹的情况）
    let jsonStr = content;
    if (content.includes('```json')) {
      jsonStr = content.split('```json')[1].split('```')[0].trim();
    } else if (content.includes('```')) {
      jsonStr = content.split('```')[1].split('```')[0].trim();
    }

    // 去除前后非 JSON 文本
    const jsonStart = jsonStr.indexOf('{');
    const jsonEnd = jsonStr.lastIndexOf('}');
    if (jsonStart >= 0 && jsonEnd > jsonStart) {
      jsonStr = jsonStr.substring(jsonStart, jsonEnd + 1);
    }

    const result = JSON.parse(jsonStr);

    console.log(`[分析完成] 高风险:${result.risk_summary?.high || 0} 需注意:${result.risk_summary?.medium || 0} 正常:${result.risk_summary?.low || 0}`);

    res.json({
      success: true,
      data: result
    });

  } catch (error) {
    console.error('[服务器错误]', error);
    res.status(500).json({
      success: false,
      error: '服务器处理失败: ' + error.message
    });
  }
});

// === 健康检查 ===
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', service: '契慧眼合同审阅系统', time: new Date().toISOString() });
});

// === 启动服务器 ===
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════════╗');
  console.log('║   契慧眼 - 适老化合同AI审阅系统已启动         ║');
  console.log('╠══════════════════════════════════════════════╣');
  console.log('║                                              ║');
  console.log('║   访问地址: http://localhost:' + PORT + '            ║');
  console.log('║   API状态:  http://localhost:' + PORT + '/api/health ║');
  console.log('║                                              ║');
  console.log('║   按 Ctrl+C 停止服务                          ║');
  console.log('╚══════════════════════════════════════════════╝');
  console.log('');
});
