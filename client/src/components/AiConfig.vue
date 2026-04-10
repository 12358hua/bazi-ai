<template>
  <div class="ai-config">
    <div class="card">
      <h2>AI 模型配置</h2>

      <div class="provider-tabs">
        <button
          :class="{ active: selectedProvider === 'glm' }"
          @click="selectProvider('glm')"
        >
          GLM4.7
        </button>
        <button
          :class="{ active: selectedProvider === 'minimax' }"
          @click="selectProvider('minimax')"
        >
          MiniMax
        </button>
        <button
          :class="{ active: selectedProvider === 'anthropic' }"
          @click="selectProvider('anthropic')"
        >
          通义千问
        </button>
      </div>

      <form @submit.prevent="handleSave">
        <!-- GLM 配置 -->
        <div v-if="selectedProvider === 'glm'" class="config-section">
          <div class="config-group">
            <label>API 地址</label>
            <input v-model="glmConfig.apiUrl" type="text" />
          </div>

          <div class="config-group">
            <label>模型名称</label>
            <input v-model="glmConfig.model" type="text" />
          </div>

          <div class="config-group">
            <label>API Key</label>
            <input v-model="glmConfig.apiKey" type="password" placeholder="请输入 GLM API Key" />
            <p class="hint">在 https://open.bigmodel.cn 获取</p>
          </div>
        </div>

        <!-- MiniMax 配置 -->
        <div v-else-if="selectedProvider === 'minimax'" class="config-section">
          <div class="config-group">
            <label>API 地址</label>
            <input v-model="minimaxConfig.apiUrl" type="text" />
          </div>

          <div class="config-group">
            <label>模型名称</label>
            <input v-model="minimaxConfig.model" type="text" />
          </div>

          <div class="config-group">
            <label>Group ID</label>
            <input v-model="minimaxConfig.groupId" type="text" placeholder="请输入 Group ID" />
          </div>

          <div class="config-group">
            <label>API Key</label>
            <input v-model="minimaxConfig.apiKey" type="password" placeholder="请输入 MiniMax API Key" />
            <p class="hint">在 https://api.minimax.chat 获取</p>
          </div>
        </div>

        <!-- Anthropic/通义千问配置 -->
        <div v-else class="config-section">
          <div class="config-group">
            <label>API 地址</label>
            <input v-model="anthropicConfig.apiUrl" type="text" />
          </div>

          <div class="config-group">
            <label>模型名称</label>
            <input v-model="anthropicConfig.model" type="text" />
          </div>

          <div class="config-group">
            <label>API Key</label>
            <input v-model="anthropicConfig.apiKey" type="password" placeholder="请输入 API Key" />
            <p class="hint">在 DashScope 控制台获取</p>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit">保存配置</button>
          <button type="button" @click="handleTest" :disabled="testing" class="test-btn">
            {{ testing ? '测试中...' : '测试连接' }}
          </button>
        </div>
      </form>

      <div v-if="testResult" :class="['test-result', testResult.success ? 'success' : 'error']">
        {{ testResult.message || testResult.error }}
      </div>

      <div class="help-section">
        <h3>使用说明</h3>
        <ol>
          <li>选择要使用的 AI 模型提供商</li>
          <li>填写对应的 API Key 和配置信息</li>
          <li>点击"测试连接"验证配置是否正确</li>
          <li>点击"保存配置"保存设置</li>
          <li>配置会保存在浏览器本地，下次自动加载</li>
        </ol>

        <h4>获取 API Key</h4>
        <ul>
          <li><strong>GLM4.7：</strong>访问 <a href="https://open.bigmodel.cn" target="_blank">https://open.bigmodel.cn</a> 注册并创建 API Key</li>
          <li><strong>MiniMax：</strong>访问 <a href="https://api.minimax.chat" target="_blank">https://api.minimax.chat</a> 注册并获取 API Key 和 Group ID</li>
          <li><strong>通义千问：</strong>访问 <a href="https://dashscope.console.aliyun.com" target="_blank">DashScope 控制台</a> 获取 API Key</li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useAIConfigStore } from '../stores/aiConfig'
import { aiApi } from '../api'

const aiConfigStore = useAIConfigStore()

const selectedProvider = computed({
  get: () => aiConfigStore.selectedProvider,
  set: (val) => aiConfigStore.selectProvider(val)
})

const glmConfig = reactive({ ...aiConfigStore.glmConfig })
const minimaxConfig = reactive({ ...aiConfigStore.minimaxConfig })
const anthropicConfig = reactive({ ...aiConfigStore.anthropicConfig })

const testing = ref(false)
const testResult = ref(null)

const selectProvider = (provider) => {
  aiConfigStore.selectProvider(provider)
  testResult.value = null
}

const handleSave = () => {
  if (selectedProvider.value === 'glm') {
    aiConfigStore.updateGLMConfig(glmConfig)
  } else if (selectedProvider.value === 'minimax') {
    aiConfigStore.updateMiniMaxConfig(minimaxConfig)
  } else {
    aiConfigStore.updateAnthropicConfig(anthropicConfig)
  }
  alert('配置已保存！')
}

const handleTest = async () => {
  testing.value = true
  testResult.value = null

  try {
    const config = selectedProvider.value === 'glm' ? glmConfig
      : selectedProvider.value === 'minimax' ? minimaxConfig
      : anthropicConfig
    const response = await aiApi.test(selectedProvider.value, config)

    if (response.data.success) {
      testResult.value = {
        success: true,
        message: `连接成功！模型：${response.data.model}`
      }
    } else {
      testResult.value = {
        success: false,
        error: response.data.error
      }
    }
  } catch (e) {
    testResult.value = {
      success: false,
      error: e.response?.data?.error || e.message
    }
  } finally {
    testing.value = false
  }
}
</script>

<style scoped>
.ai-config {
  max-width: 700px;
  margin: 0 auto;
}

.card {
  background: #ffffff;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card h2 {
  margin: 0 0 1.25rem 0;
  color: #1a1a1a;
  font-size: 1.35rem;
  font-weight: 600;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eaeaea;
}

.provider-tabs {
  display: flex;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.provider-tabs button {
  flex: 1;
  padding: 0.75rem;
  border: 1px solid #e0e0e0;
  background: #ffffff;
  border-radius: 6px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  color: #555;
}

.provider-tabs button:hover {
  border-color: #1a1a1a;
  background: #f5f5f5;
}

.provider-tabs button.active {
  border-color: #1a1a1a;
  background: #1a1a1a;
  color: #ffffff;
}

.config-section {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.config-group {
  display: flex;
  flex-direction: column;
}

.config-group label {
  margin-bottom: 0.5rem;
  color: #555;
  font-size: 0.9rem;
  font-weight: 500;
}

.config-group input {
  padding: 0.75rem 1rem;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  font-size: 0.95rem;
  background: #ffffff;
  color: #1a1a1a;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.config-group input:focus {
  outline: none;
  border-color: #1a1a1a;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.08);
}

.config-group .hint {
  margin-top: 0.35rem;
  font-size: 0.8rem;
  color: #888;
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.form-actions button {
  flex: 1;
  padding: 0.875rem;
  border: none;
  border-radius: 6px;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
}

.form-actions button[type="submit"] {
  background: #1a1a1a;
  color: #ffffff;
}

.form-actions button[type="submit"]:hover {
  background: #333;
}

.test-btn {
  background: #f5f5f5 !important;
  color: #1a1a1a;
  border: 1px solid #e0e0e0;
}

.test-btn:hover:not(:disabled) {
  background: #e8e8e8 !important;
}

.test-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.test-result {
  margin-top: 1rem;
  padding: 0.875rem;
  border-radius: 6px;
  text-align: center;
  font-size: 0.9rem;
}

.test-result.success {
  background: #dcfce7;
  color: #166534;
  border: 1px solid #86efac;
}

.test-result.error {
  background: #fee2e2;
  color: #991b1b;
  border: 1px solid #fca5a5;
}

.help-section {
  margin-top: 1.5rem;
  padding-top: 1.25rem;
  border-top: 1px solid #eaeaea;
}

.help-section h3 {
  margin: 0 0 0.75rem 0;
  color: #1a1a1a;
  font-size: 1rem;
  font-weight: 600;
}

.help-section ol,
.help-section ul {
  margin: 0 0 1rem 1.5rem;
  color: #555;
  line-height: 1.8;
  font-size: 0.9rem;
}

.help-section h4 {
  margin: 1rem 0 0.5rem;
  color: #1a1a1a;
  font-size: 0.95rem;
  font-weight: 600;
}

.help-section a {
  color: #2563eb;
}

.help-section a:hover {
  text-decoration: underline;
}
</style>
