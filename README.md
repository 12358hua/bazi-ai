# 🔮 AI 八字算命

> 基于传统八字命理学的 AI 算命应用，使用 Claude Code 快速开发

这是我在 GitHub 上发现的一个算命 skills，看描述似乎不错，于是我快速用 Claude Code 开发出了一个 AI 算命应用，目前支持**智谱 GLM**、**Minimax**、**通义千问**三个模型。

## 📸 应用预览

| 排盘界面 | 八字排盘结果 |
| :------: | :----------: |
| ![排盘界面](image/image-2.png) | ![八字排盘结果](image/image-3.png) |
| *简洁的排盘输入界面，支持日期时间选择器* | *八字排盘结果展示，包含四柱、五行统计* |

| AI 分析结果 | 模型配置 |
| :---------: | :------: |
| ![AI 分析结果](image/image-4.png) | ![模型配置](image/image-1.png) |
| *AI 详细分析，支持 Markdown 渲染* | *三模型配置页面，可自由切换* |

---

## ✨ 功能特点

- 📅 **八字排盘** - 输入出生信息，自动排出四柱八字
- 🤖 **AI 分析** - 使用 AI 进行详细命理分析（事业、财运、感情、健康等）
- 📜 **历史记录** - 自动保存算命记录到浏览器本地
- ⚙️ **多模型支持** - 支持智谱 GLM、Minimax、通义千问三种 AI 模型
- 🎨 **简洁界面** - 纯白背景设计，无渐变色，体验流畅
- 📱 **响应式布局** - 适配各种屏幕尺寸

---

## 🚀 快速开始

### 环境要求

- Node.js >= 16.x
- npm >= 8.x

### 安装步骤

```bash
# 1. 克隆项目
git clone <repo-url>
cd bazi-web

# 2. 安装后端依赖
cd server
npm install

# 3. 安装前端依赖
cd ../client
npm install

# 4. 启动服务
# Windows 用户可直接双击 start.bat
# 或手动启动：

# 后端（新终端）
cd server
node index.js

# 前端（新终端）
cd client
npm run dev
```

启动成功后：
- 后端服务：http://localhost:3000
- 前端页面：http://localhost:5173

---

## 🛠️ 技术栈

### 前端

| 技术 | 版本 | 用途 |
|------|------|------|
| Vue | 3.x | 前端框架 |
| Pinia | 2.x | 状态管理 |
| Vite | 4.x | 构建工具 |
| flatpickr | latest | 日期时间选择器 |
| marked | latest | Markdown 渲染 |
| axios | 1.x | HTTP 请求 |

### 后端

| 技术 | 版本 | 用途 |
|------|------|------|
| Node.js | 16.x | 运行环境 |
| Express | 4.x | Web 框架 |
| axios | 1.x | HTTP 请求 |
| lunar-javascript | latest | 八字排盘计算 |

---

## 📁 项目结构

```
bazi-web/
├── client/                 # 前端应用
│   ├── src/
│   │   ├── components/    # Vue 组件
│   │   │   ├── BaziForm.vue      # 排盘表单
│   │   │   ├── HistoryList.vue   # 历史记录
│   │   │   └── AiConfig.vue      # AI 配置
│   │   ├── stores/        # Pinia 状态管理
│   │   │   ├── history.js
│   │   │   └── aiConfig.js
│   │   ├── api/           # API 调用封装
│   │   ├── App.vue        # 根组件
│   │   └── main.js        # 入口文件
│   ├── index.html
│   └── package.json
├── server/                 # 后端服务
│   ├── routes/            # API 路由
│   │   ├── bazi.js        # 八字排盘 API
│   │   └── ai.js          # AI 配置 API
│   ├── services/          # 业务逻辑
│   │   ├── baziCalculator.js  # 排盘计算
│   │   └── aiService.js       # AI 调用
│   ├── config/            # 配置文件
│   ├── index.js           # 入口文件
│   └── package.json
├── start.bat              # Windows 启动脚本
└── README.md
```

---

## 🧠 核心逻辑

### 1. 八字排盘

```javascript
// server/services/baziCalculator.js
function paiBaZi(birthInfo) {
  const { year, month, day, hour } = birthInfo;

  // 计算年柱（立春为界）
  const yearGanZhi = calculateYearPillar(year);

  // 计算月柱（节气为界）
  const monthGanZhi = calculateMonthPillar(year, month, day);

  // 计算日柱（查表法）
  const dayGanZhi = calculateDayPillar(year, month, day);

  // 计算时柱（日上起时法）
  const hourGanZhi = calculateHourPillar(dayGanZhi.tianGan, hour);

  return {
    baZi: { year: yearGanZhi, month: monthGanZhi, day: dayGanZhi, time: hourGanZhi },
    // ... 五行统计、大运等
  };
}
```

### 2. AI 调用统一接口

```javascript
// server/services/aiService.js
async function callAI(provider, messages, customConfig) {
  if (provider === 'glm') return await callGLM(messages, config);
  if (provider === 'minimax') return await callMiniMax(messages, config);
  if (provider === 'anthropic') return await callAnthropic(messages, config);
}

// 通义千问特殊处理（content 是数组，需提取 text 类型）
async function callAnthropic(messages, config) {
  const response = await axios.post(config.apiUrl, { ... });
  const textBlock = response.data.content.find(b => b.type === 'text');
  return { success: true, content: textBlock?.text };
}
```

### 3. Markdown 渲染

```vue
<!-- BaziForm.vue -->
<script setup>
import { marked } from 'marked'
const formattedAnalysis = computed(() => marked.parse(aiAnalysis.value))
</script>
<template>
  <div v-html="formattedAnalysis"></div>
</template>
```

---

## ⚙️ AI 模型配置

| 模型 | API 地址 | 默认模型 |
|------|----------|----------|
| 智谱 GLM | https://open.bigmodel.cn/api/paas/v4/chat/completions | glm-4-plus |
| Minimax | https://api.minimax.chat/v1/text/chatcompletion_v2 | abab6.5s-chat |
| 通义千问 | https://coding.dashscope.aliyuncs.com/apps/anthropic/v1/messages | qwen3.5-plus |

### 获取 API Key

1. **智谱 GLM**：访问 https://open.bigmodel.cn 注册并创建 API Key
2. **Minimax**：访问 https://api.minimax.chat 注册并获取 API Key 和 Group ID
3. **通义千问**：访问 https://dashscope.console.aliyun.com 获取 API Key

---

## 📝 开发心得

1. **Claude Code 真的快** - 从零到可用只需半小时
2. **多模型兼容要注意响应格式** - 每家 API 的响应结构都不同
3. **传统命理 + AI 挺有意思** - 排盘是确定规则，AI 提供个性化解读

---

## ⚠️ 免责声明

- 本应用仅供娱乐和文化学习使用
- 八字命理是中国传统文化的一部分，请勿迷信
- 所有数据存储在本地浏览器，不会上传到服务器（除 AI 分析时必要的出生信息）
- 命运掌握在自己手中 🌟

---

## 📄 License

MIT

---

*Built with ❤️ using Claude Code*
