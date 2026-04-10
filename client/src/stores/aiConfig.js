/**
 * AI 配置 Store - 使用 localStorage 持久化
 */
import { defineStore } from 'pinia'
import { ref } from 'vue'

const STORAGE_KEY = 'bazi_ai_config'

export const useAIConfigStore = defineStore('aiConfig', () => {
  const glmConfig = ref({
    name: 'GLM4.7',
    apiUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    model: 'glm-4-plus',
    apiKey: ''
  })

  const minimaxConfig = ref({
    name: 'MiniMax',
    apiUrl: 'https://api.minimax.chat/v1/text/chatcompletion_v2',
    model: 'abab6.5s-chat',
    apiKey: '',
    groupId: ''
  })

  const anthropicConfig = ref({
    name: '通义千问',
    apiUrl: 'https://coding.dashscope.aliyuncs.com/apps/anthropic/v1/messages',
    model: 'qwen3.5-plus',
    apiKey: ''
  })

  const selectedProvider = ref('glm')

  // 从 localStorage 加载
  function loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        const config = JSON.parse(stored)
        if (config.glm) glmConfig.value = { ...glmConfig.value, ...config.glm }
        if (config.minimax) minimaxConfig.value = { ...minimaxConfig.value, ...config.minimax }
        if (config.anthropic) anthropicConfig.value = { ...anthropicConfig.value, ...config.anthropic }
        if (config.selectedProvider) selectedProvider.value = config.selectedProvider
      }
    } catch (e) {
      console.error('加载 AI 配置失败:', e)
    }
  }

  // 保存到 localStorage
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        glm: glmConfig.value,
        minimax: minimaxConfig.value,
        anthropic: anthropicConfig.value,
        selectedProvider: selectedProvider.value
      }))
    } catch (e) {
      console.error('保存 AI 配置失败:', e)
    }
  }

  // 更新 GLM 配置
  function updateGLMConfig(config) {
    glmConfig.value = { ...glmConfig.value, ...config }
    saveToStorage()
  }

  // 更新 MiniMax 配置
  function updateMiniMaxConfig(config) {
    minimaxConfig.value = { ...minimaxConfig.value, ...config }
    saveToStorage()
  }

  // 更新 Anthropic 配置
  function updateAnthropicConfig(config) {
    anthropicConfig.value = { ...anthropicConfig.value, ...config }
    saveToStorage()
  }

  // 选择提供商
  function selectProvider(provider) {
    selectedProvider.value = provider
    saveToStorage()
  }

  // 获取当前配置
  function getCurrentConfig() {
    if (selectedProvider.value === 'glm') return glmConfig.value
    if (selectedProvider.value === 'minimax') return minimaxConfig.value
    if (selectedProvider.value === 'anthropic') return anthropicConfig.value
    return glmConfig.value
  }

  // 初始化时加载
  loadFromStorage()

  return {
    glmConfig,
    minimaxConfig,
    anthropicConfig,
    selectedProvider,
    updateGLMConfig,
    updateMiniMaxConfig,
    updateAnthropicConfig,
    selectProvider,
    getCurrentConfig
  }
})
