/**
 * AI 配置 API 路由
 */
const express = require('express');
const router = express.Router();
const { saveAIConfig, getAIConfig } = require('../services/aiService');

/**
 * 获取 AI 配置
 * GET /api/ai/config
 */
router.get('/config', (req, res) => {
  try {
    const config = getAIConfig();
    res.json({
      success: true,
      data: config
    });
  } catch (error) {
    console.error('获取配置失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 保存 AI 配置
 * POST /api/ai/config
 */
router.post('/config', (req, res) => {
  try {
    const config = req.body;

    // 验证配置
    if (config.glm && !config.glm.apiKey) {
      config.glm.apiKey = '';
    }
    if (config.minimax && !config.minimax.apiKey) {
      config.minimax.apiKey = '';
    }
    if (config.minimax && !config.minimax.groupId) {
      config.minimax.groupId = '';
    }
    if (config.anthropic && !config.anthropic.apiKey) {
      config.anthropic.apiKey = '';
    }

    const result = saveAIConfig(config);
    res.json(result);
  } catch (error) {
    console.error('保存配置失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 测试 AI 连接
 * POST /api/ai/test
 */
router.post('/test', async (req, res) => {
  try {
    const { provider, customConfig } = req.body;
    const { callAI } = require('../services/aiService');

    const messages = [
      {
        role: 'user',
        content: '你好，请用一句话介绍你自己。'
      }
    ];

    const result = await callAI(provider, messages, customConfig);

    if (result.success) {
      res.json({
        success: true,
        message: '连接成功',
        content: result.content,
        model: result.model
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error
      });
    }
  } catch (error) {
    console.error('测试连接失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
