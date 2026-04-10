/**
 * 八字算命后端服务 - 主入口
 */
const express = require('express');
const cors = require('cors');
const path = require('path');

const baziRoutes = require('./routes/bazi');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API 路由
app.use('/api/bazi', baziRoutes);
app.use('/api/ai', aiRoutes);

// 静态文件服务（前端）
const clientPath = path.join(__dirname, '../client/dist');
app.use(express.static(clientPath));

// 前端路由 fallback
app.get('*', (req, res) => {
  const indexHtmlPath = path.join(clientPath, 'index.html');
  try {
    require('fs').accessSync(indexHtmlPath);
    res.sendFile(indexHtmlPath);
  } catch (e) {
    res.json({
      message: '八字算命 API 服务运行中',
      endpoints: {
        'POST /api/bazi/calculate': '排八字',
        'POST /api/bazi/analyze': 'AI 分析八字',
        'POST /api/bazi/full': '排盘 + 分析（完整流程）',
        'GET /api/ai/config': '获取 AI 配置',
        'POST /api/ai/config': '保存 AI 配置',
        'POST /api/ai/test': '测试 AI 连接'
      }
    });
  }
});

// 错误处理
app.use((err, req, res, next) => {
  console.error('服务器错误:', err);
  res.status(500).json({
    success: false,
    error: err.message
  });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════╗
║     八字算命服务已启动                      ║
║     端口：${PORT}                            ║
║     地址：http://localhost:${PORT}           ║
╚════════════════════════════════════════════╝
  `);
});

module.exports = app;
