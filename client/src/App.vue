<template>
  <div class="app">
    <header class="header">
      <h1>八字算命</h1>
      <p class="subtitle">传统命理 · AI 分析</p>
    </header>

    <nav class="nav">
      <button :class="{ active: currentTab === 'input' }" @click="currentTab = 'input'">
        排盘分析
      </button>
      <button :class="{ active: currentTab === 'history' }" @click="currentTab = 'history'">
        历史记录
      </button>
      <button :class="{ active: currentTab === 'config' }" @click="currentTab = 'config'">
        AI 配置
      </button>
    </nav>

    <main class="main">
      <BaziForm v-if="currentTab === 'input'" @submit="handleBaziSubmit" />
      <HistoryList v-if="currentTab === 'history'" />
      <AiConfig v-if="currentTab === 'config'" />
    </main>

    <footer class="footer">
      <p>仅供娱乐参考 · 命运掌握在自己手中</p>
    </footer>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import BaziForm from './components/BaziForm.vue'
import HistoryList from './components/HistoryList.vue'
import AiConfig from './components/AiConfig.vue'

const currentTab = ref('input')

const handleBaziSubmit = (birthInfo) => {
  console.log('提交出生信息:', birthInfo)
}
</script>

<style scoped>
.app {
  min-height: 100vh;
  background: #ffffff;
  display: flex;
  flex-direction: column;
}

.header {
  text-align: center;
  padding: 2.5rem 1rem 1.5rem;
  background: #ffffff;
  border-bottom: 1px solid #eaeaea;
}

.header h1 {
  font-size: 2rem;
  margin: 0 0 0.5rem 0;
  color: #1a1a1a;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.subtitle {
  font-size: 0.95rem;
  color: #666;
  margin: 0;
}

.nav {
  display: flex;
  justify-content: center;
  gap: 0.5rem;
  padding: 1rem;
  background: #ffffff;
  border-bottom: 1px solid #eaeaea;
  position: sticky;
  top: 0;
  z-index: 100;
}

.nav button {
  padding: 0.6rem 1.25rem;
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  background: #ffffff;
  color: #555;
  font-size: 0.95rem;
  cursor: pointer;
  transition: all 0.2s;
}

.nav button:hover {
  background: #f5f5f5;
  border-color: #ccc;
}

.nav button.active {
  background: #1a1a1a;
  color: #ffffff;
  border-color: #1a1a1a;
}

.main {
  flex: 1;
  padding: 2rem 1rem;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

.footer {
  text-align: center;
  padding: 1.5rem;
  color: #888;
  font-size: 0.85rem;
  background: #ffffff;
  border-top: 1px solid #eaeaea;
}
</style>
