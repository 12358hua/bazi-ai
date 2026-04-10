/**
 * AI 服务 - 支持 GLM4.7、MiniMax 和 Anthropic 兼容模型
 */
const axios = require('axios');

// 默认配置
const DEFAULT_CONFIG = {
  glm: {
    name: 'GLM4.7',
    apiUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4-plus',
    apiKey: ''
  },
  minimax: {
    name: 'MiniMax',
    apiUrl: 'https://api.minimax.chat/v1/text/chatcompletion_v2',
    model: 'abab6.5s-chat',
    apiKey: '',
    groupId: ''
  },
  anthropic: {
    name: '通义千问',
    apiUrl: 'https://coding.dashscope.aliyuncs.com/apps/anthropic/v1/messages',
    model: 'qwen3.5-plus',
    apiKey: ''
  }
};

// 加载配置
function loadConfig() {
  try {
    const configPath = require('path').join(__dirname, '../config/aiConfig.json');
    const userConfig = require(configPath);
    return {
      glm: { ...DEFAULT_CONFIG.glm, ...userConfig.glm },
      minimax: { ...DEFAULT_CONFIG.minimax, ...userConfig.minimax },
      anthropic: { ...DEFAULT_CONFIG.anthropic, ...userConfig.anthropic }
    };
  } catch (e) {
    return DEFAULT_CONFIG;
  }
}

/**
 * 调用 Anthropic 兼容 API（通义千问）
 */
async function callAnthropic(messages, config) {
  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('Anthropic API Key 未配置');
  }

  try {
    // 转换为 Anthropic 格式
    const anthropicMessages = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    }));

    const response = await axios.post(
      config.apiUrl,
      {
        model: config.model,
        messages: anthropicMessages,
        max_tokens: 2000,
        temperature: 0.7
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 120000
      }
    );

    console.log('Anthropic API 响应:', JSON.stringify(response.data, null, 2));

    // 通义千问/DashScope 格式响应
    let content = '';

    // 尝试多种可能的响应格式
    if (response.data.choices && response.data.choices.length > 0) {
      // OpenAI 兼容格式
      content = response.data.choices[0]?.message?.content || '';
    } else if (response.data.output && response.data.output.choices && response.data.output.choices.length > 0) {
      // DashScope 格式
      content = response.data.output.choices[0]?.message?.content || '';
    } else if (response.data.output && response.data.output.text) {
      // DashScope 文本格式
      content = response.data.output.text || '';
    } else if (response.data.content && Array.isArray(response.data.content)) {
      // Anthropic 格式 - content 是数组，需要找到 type 为 'text' 的元素
      const textBlock = response.data.content.find(block => block.type === 'text');
      content = textBlock?.text || '';
    } else if (response.data.content) {
      // 直接 content 字段
      content = response.data.content;
    } else if (response.data.response) {
      // 可能的 response 字段
      content = response.data.response;
    }

    console.log('提取的内容:', content ? content.substring(0, 100) + '...' : '空');

    return {
      success: true,
      content: content,
      model: config.model || 'qwen3.5-plus',
      usage: response.data.usage,
      rawResponse: response.data
    };
  } catch (error) {
    console.error('Anthropic API 调用失败:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      model: 'qwen3.5-plus'
    };
  }
}

/**
 * 调用 GLM4.7 API
 */
async function callGLM(messages, config) {
  const apiKey = config.apiKey;
  if (!apiKey) {
    throw new Error('GLM API Key 未配置');
  }

  try {
    const response = await axios.post(
      config.apiUrl,
      {
        model: config.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 120000
      }
    );

    console.log('GLM API 响应:', JSON.stringify(response.data, null, 2));

    // 兼容多种响应格式
    const choice = response.data.choices?.[0];
    let content = '';

    if (choice?.message) {
      // 优先取 content 字段
      content = choice.message.content || '';

      // 如果 content 为空但有 reasoning_content（某些 reasoning 模型）
      if (!content && choice.message.reasoning_content) {
        content = choice.message.reasoning_content;
      }

      // GLM-4 空气模型可能同时返回 reasoning_content 和 content
      // 如果两者都有，合并它们
      if (choice.message.reasoning_content && content && choice.message.content) {
        content = choice.message.reasoning_content + '\n\n' + choice.message.content;
      }
    } else if (choice?.delta) {
      // 流式响应的 delta 格式
      content = choice.delta.content || '';
    }

    // 如果还是空，尝试直接从 response.data 获取
    if (!content && response.data.content) {
      content = response.data.content;
    }

    return {
      success: true,
      content: content,
      model: 'GLM4.7',
      usage: response.data.usage,
      rawResponse: response.data
    };
  } catch (error) {
    console.error('GLM API 调用失败:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      model: 'GLM4.7'
    };
  }
}

/**
 * 调用 MiniMax API
 */
async function callMiniMax(messages, config) {
  const apiKey = config.apiKey;
  const groupId = config.groupId;

  if (!apiKey) {
    throw new Error('MiniMax API Key 未配置');
  }
  if (!groupId) {
    throw new Error('MiniMax Group ID 未配置');
  }

  try {
    const response = await axios.post(
      `${config.apiUrl}?GroupId=${groupId}`,
      {
        model: config.model,
        messages: messages,
        temperature: 0.7,
        max_tokens: 2000
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        },
        timeout: 120000
      }
    );

    console.log('MiniMax API 响应:', JSON.stringify(response.data, null, 2));

    // 兼容多种响应格式
    const choice = response.data.choices?.[0];
    let content = '';

    if (choice?.message) {
      content = choice.message.content || '';
    } else if (choice?.delta) {
      content = choice.delta.content || '';
    }

    // 如果还是空，尝试直接从 response.data 获取
    if (!content && response.data.content) {
      content = response.data.content;
    }

    return {
      success: true,
      content: content,
      model: 'MiniMax',
      usage: response.data.usage,
      rawResponse: response.data
    };
  } catch (error) {
    console.error('MiniMax API 调用失败:', error.response?.data || error.message);
    return {
      success: false,
      error: error.response?.data?.message || error.message,
      model: 'MiniMax'
    };
  }
}

/**
 * 统一 AI 调用接口
 * @param {string} provider - 'glm'、'minimax' 或 'anthropic'
 * @param {Array} messages - 消息数组
 * @param {Object} customConfig - 自定义配置（可选）
 */
async function callAI(provider, messages, customConfig = null) {
  const config = loadConfig();

  // 如果提供了自定义配置，使用自定义配置
  const providerConfig = customConfig || config[provider];

  if (!providerConfig) {
    return {
      success: false,
      error: `不支持的 AI 提供商：${provider}`
    };
  }

  if (provider === 'glm') {
    return await callGLM(messages, providerConfig);
  } else if (provider === 'minimax') {
    return await callMiniMax(messages, providerConfig);
  } else if (provider === 'anthropic') {
    return await callAnthropic(messages, providerConfig);
  } else {
    return {
      success: false,
      error: `不支持的 AI 提供商：${provider}`
    };
  }
}

/**
 * 生成八字分析的 Prompt
 */
function generateBaziPrompt(baziResult) {
  const { baZi, ganZhiDetail, wuXing, dayMaster, daYun, gender } = baziResult;
  
  return `你是一位精通中国传统命理学的八字分析专家，熟读《穷通宝典》、《三命通会》、《滴天髓》、《渊海子平》、《子平真诠》等经典典籍。

请根据以下八字信息进行详细分析：

【基本信息】
- 性别：${gender === 'male' ? '男' : '女'}

【四柱八字】
- 年柱：${baZi.year}（${ganZhiDetail.year.shiShen}）
- 月柱：${baZi.month}（${ganZhiDetail.month.shiShen}）
- 日柱：${baZi.day}（日主：${dayMaster.gan}${dayMaster.wuXing}，${dayMaster.yinYang}，${dayMaster.strength}）
- 时柱：${baZi.time}（${ganZhiDetail.time.shiShen}）

【五行统计】
- 木：${wuXing.木}个
- 火：${wuXing.火}个
- 土：${wuXing.土}个
- 金：${wuXing.金}个
- 水：${wuXing.水}个

【大运】
${daYun.map((yun, i) => `第${i+1}步大运：${yun.ganZhi}（${yun.startAge}-${yun.endAge}岁）`).join('\n')}

请从以下方面进行详细分析：
1. 日主强弱分析及用神选取
2. 五行平衡情况及喜忌
3. 性格特点分析
4. 事业运势分析
5. 财运分析
6. 感情婚姻分析
7. 健康运势分析
8. 大运流年走势建议

要求：分析专业详细，引用经典理论，语言通俗易懂，给出实用建议。`;
}

/**
 * 保存 AI 配置
 */
function saveAIConfig(config) {
  const fs = require('fs');
  const path = require('path');
  const configPath = path.join(__dirname, '../config/aiConfig.json');
  
  // 确保 config 目录存在
  const configDir = path.dirname(configPath);
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }
  
  fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
  return { success: true };
}

/**
 * 获取当前 AI 配置
 */
function getAIConfig() {
  const config = loadConfig();
  // 隐藏敏感的 apiKey
  return {
    glm: {
      ...config.glm,
      apiKey: config.glm.apiKey ? config.glm.apiKey.substring(0, 8) + '***' : ''
    },
    minimax: {
      ...config.minimax,
      apiKey: config.minimax.apiKey ? config.minimax.apiKey.substring(0, 8) + '***' : ''
    },
    anthropic: {
      ...config.anthropic,
      apiKey: config.anthropic.apiKey ? config.anthropic.apiKey.substring(0, 8) + '***' : ''
    }
  };
}

module.exports = {
  callAI,
  generateBaziPrompt,
  saveAIConfig,
  getAIConfig,
  callGLM,
  callMiniMax,
  callAnthropic
};
