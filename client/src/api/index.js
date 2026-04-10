/**
 * API 调用封装
 */
import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
  timeout: 120000,  // 2 分钟超时，用于 AI 分析
  maxContentLength: Infinity,
  maxBodyLength: Infinity
})

// 八字相关 API
export const baziApi = {
  // 排盘
  calculate(birthInfo) {
    return api.post('/bazi/calculate', birthInfo)
  },
  
  // AI 分析
  analyze(baziResult, provider = 'glm', customConfig = null) {
    return api.post('/bazi/analyze', { baziResult, provider, customConfig })
  },
  
  // 完整流程
  full(birthInfo, provider = 'glm', customConfig = null) {
    return api.post('/bazi/full', { birthInfo, provider, customConfig })
  }
}

// AI 配置相关 API
export const aiApi = {
  // 获取配置
  getConfig() {
    return api.get('/ai/config')
  },
  
  // 保存配置
  saveConfig(config) {
    return api.post('/ai/config', config)
  },
  
  // 测试连接
  test(provider, customConfig = null) {
    return api.post('/ai/test', { provider, customConfig })
  }
}

export default api
