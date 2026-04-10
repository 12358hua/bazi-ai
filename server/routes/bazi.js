/**
 * 八字排盘 API 路由
 */
const express = require('express');
const router = express.Router();
const { paiBaZi } = require('../services/baziCalculator');
const { callAI, generateBaziPrompt } = require('../services/aiService');

/**
 * 排八字
 * POST /api/bazi/calculate
 */
router.post('/calculate', (req, res) => {
  try {
    const birthInfo = req.body;
    
    // 验证必填字段
    const requiredFields = ['year', 'month', 'day', 'hour', 'minute', 'gender'];
    for (const field of requiredFields) {
      if (!birthInfo[field]) {
        return res.status(400).json({
          success: false,
          error: `缺少必填字段：${field}`
        });
      }
    }
    
    // 验证日期
    const { year, month, day } = birthInfo;
    if (year < 1900 || year > 2100) {
      return res.status(400).json({
        success: false,
        error: '年份必须在 1900-2100 之间'
      });
    }
    if (month < 1 || month > 12) {
      return res.status(400).json({
        success: false,
        error: '月份必须在 1-12 之间'
      });
    }
    if (day < 1 || day > 31) {
      return res.status(400).json({
        success: false,
        error: '日期必须在 1-31 之间'
      });
    }
    if (birthInfo.hour < 0 || birthInfo.hour > 23) {
      return res.status(400).json({
        success: false,
        error: '小时必须在 0-23 之间'
      });
    }
    if (birthInfo.minute < 0 || birthInfo.minute > 59) {
      return res.status(400).json({
        success: false,
        error: '分钟必须在 0-59 之间'
      });
    }
    
    // 排盘
    const result = paiBaZi(birthInfo);
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('排盘失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * AI 分析八字
 * POST /api/bazi/analyze
 */
router.post('/analyze', async (req, res) => {
  try {
    const { baziResult, provider, customConfig } = req.body;
    
    if (!baziResult) {
      return res.status(400).json({
        success: false,
        error: '缺少八字排盘结果'
      });
    }
    
    const aiProvider = provider || 'glm';
    
    // 生成分析 Prompt
    const messages = [
      {
        role: 'system',
        content: '你是一位精通中国传统命理学的八字分析专家，熟读《穷通宝典》、《三命通会》、《滴天髓》、《渊海子平》、《子平真诠》等经典典籍。请用专业但通俗易懂的语言为用户分析八字。'
      },
      {
        role: 'user',
        content: generateBaziPrompt(baziResult)
      }
    ];
    
    // 调用 AI
    const aiResult = await callAI(aiProvider, messages, customConfig);
    
    if (aiResult.success) {
      res.json({
        success: true,
        data: {
          analysis: aiResult.content,
          model: aiResult.model,
          usage: aiResult.usage
        }
      });
    } else {
      res.status(500).json({
        success: false,
        error: aiResult.error
      });
    }
  } catch (error) {
    console.error('AI 分析失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

/**
 * 完整流程：排盘 + 分析
 * POST /api/bazi/full
 */
router.post('/full', async (req, res) => {
  try {
    const { birthInfo, provider, customConfig } = req.body;
    
    // 验证必填字段
    const requiredFields = ['year', 'month', 'day', 'hour', 'minute', 'gender'];
    for (const field of requiredFields) {
      if (!birthInfo[field]) {
        return res.status(400).json({
          success: false,
          error: `缺少必填字段：${field}`
        });
      }
    }
    
    // 排盘
    const baziResult = paiBaZi(birthInfo);
    
    // 生成分析 Prompt
    const messages = [
      {
        role: 'system',
        content: '你是一位精通中国传统命理学的八字分析专家，熟读《穷通宝典》、《三命通会》、《滴天髓》、《渊海子平》、《子平真诠》等经典典籍。请用专业但通俗易懂的语言为用户分析八字。'
      },
      {
        role: 'user',
        content: generateBaziPrompt(baziResult)
      }
    ];
    
    // 调用 AI
    const aiProvider = provider || 'glm';
    const aiResult = await callAI(aiProvider, messages, customConfig);
    
    res.json({
      success: true,
      data: {
        bazi: baziResult,
        analysis: aiResult.success ? aiResult.content : null,
        aiError: aiResult.success ? null : aiResult.error,
        model: aiResult.model
      }
    });
  } catch (error) {
    console.error('完整流程失败:', error);
    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

module.exports = router;
