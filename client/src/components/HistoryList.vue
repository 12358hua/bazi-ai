<template>
  <div class="history-list">
    <div class="card">
      <div class="header">
        <h2>历史记录</h2>
        <button v-if="records.length > 0" @click="handleClear" class="clear-btn">
          清空全部
        </button>
      </div>

      <div v-if="records.length === 0" class="empty">
        <p>暂无历史记录</p>
        <p class="hint">开始第一次排盘分析吧~</p>
      </div>

      <div v-else class="list">
        <div
          v-for="record in records"
          :key="record.id"
          class="item"
          :class="{ expanded: expandedId === record.id }"
        >
          <div class="item-header" @click="toggleExpand(record.id)">
            <div class="info">
              <span class="name">{{ record.birthInfo.name || '未命名' }}</span>
              <span class="date">{{ formatDate(record.createdAt) }}</span>
            </div>
            <div class="meta">
              <span class="bazi">{{ record.baziResult.baZi.year }} {{ record.baziResult.baZi.month }} {{ record.baziResult.baZi.day }} {{ record.baziResult.baZi.time }}</span>
              <span class="provider">{{ record.provider === 'glm' ? 'GLM4.7' : 'MiniMax' }}</span>
              <span class="expand-icon">{{ expandedId === record.id ? '▼' : '▶' }}</span>
            </div>
          </div>

          <div v-if="expandedId === record.id" class="item-content">
            <div class="bazi-detail">
              <h4>八字排盘</h4>
              <div class="bazi-grid">
                <div class="bazi-column">
                  <span class="label">年柱</span>
                  <span class="gan-zhi">{{ record.baziResult.baZi.year }}</span>
                </div>
                <div class="bazi-column">
                  <span class="label">月柱</span>
                  <span class="gan-zhi">{{ record.baziResult.baZi.month }}</span>
                </div>
                <div class="bazi-column">
                  <span class="label">日柱</span>
                  <span class="gan-zhi">{{ record.baziResult.baZi.day }}</span>
                </div>
                <div class="bazi-column">
                  <span class="label">时柱</span>
                  <span class="gan-zhi">{{ record.baziResult.baZi.time }}</span>
                </div>
              </div>
            </div>

            <div class="analysis-detail">
              <h4>AI 分析</h4>
              <div class="analysis-text" v-html="formatAnalysis(record.analysis)"></div>
            </div>

            <div class="item-actions">
              <button @click.stop="handleDelete(record.id)" class="delete-btn">
                删除
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useHistoryStore } from '../stores/history'
import { marked } from 'marked'

const historyStore = useHistoryStore()
const records = computed(() => historyStore.records)
const expandedId = ref(null)

const toggleExpand = (id) => {
  expandedId.value = expandedId.value === id ? null : id
}

const formatDate = (isoString) => {
  const date = new Date(isoString)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatAnalysis = (text) => {
  if (!text) return ''
  return marked.parse(text)
}

const handleDelete = (id) => {
  if (confirm('确定删除这条记录吗？')) {
    historyStore.removeRecord(id)
    if (expandedId.value === id) {
      expandedId.value = null
    }
  }
}

const handleClear = () => {
  if (confirm('确定清空所有历史记录吗？此操作不可恢复。')) {
    historyStore.clearAll()
  }
}
</script>

<style scoped>
.history-list {
  max-width: 900px;
  margin: 0 auto;
}

.card {
  background: #ffffff;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.25rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eaeaea;
}

.header h2 {
  color: #1a1a1a;
  font-size: 1.35rem;
  font-weight: 600;
  margin: 0;
}

.clear-btn {
  padding: 0.5rem 1rem;
  background: #ffffff;
  color: #dc2626;
  border: 1px solid #dc2626;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.clear-btn:hover {
  background: #dc2626;
  color: #ffffff;
}

.empty {
  text-align: center;
  padding: 3rem;
  color: #888;
}

.empty .hint {
  margin-top: 0.5rem;
  font-size: 0.875rem;
  color: #aaa;
}

.list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.item {
  border: 1px solid #e0e0e0;
  border-radius: 6px;
  overflow: hidden;
  transition: all 0.2s;
}

.item:hover {
  border-color: #1a1a1a;
}

.item.expanded {
  border-color: #1a1a1a;
  background: #fafafa;
}

.item-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.25rem;
  cursor: pointer;
}

.info {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.info .name {
  font-weight: 600;
  color: #1a1a1a;
}

.info .date {
  font-size: 0.85rem;
  color: #888;
}

.meta {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.meta .bazi {
  font-family: monospace;
  color: #555;
  font-size: 0.9rem;
}

.meta .provider {
  padding: 0.25rem 0.5rem;
  background: #f0f0f0;
  color: #555;
  border-radius: 4px;
  font-size: 0.75rem;
}

.expand-icon {
  color: #888;
  font-size: 0.75rem;
}

.item-content {
  padding: 1.25rem;
  border-top: 1px solid #e0e0e0;
}

.bazi-detail,
.analysis-detail {
  margin-bottom: 1.25rem;
}

.bazi-detail h4,
.analysis-detail h4 {
  margin-bottom: 0.75rem;
  color: #1a1a1a;
  font-size: 1rem;
  font-weight: 600;
}

.bazi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.5rem;
}

.bazi-column {
  text-align: center;
  padding: 0.75rem;
  background: #f9f9f9;
  border: 1px solid #eaeaea;
  border-radius: 6px;
}

.bazi-column .label {
  display: block;
  font-size: 0.75rem;
  color: #666;
  margin-bottom: 0.25rem;
}

.bazi-column .gan-zhi {
  display: block;
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a1a;
}

.analysis-text {
  line-height: 1.8;
  color: #333;
  background: #fafafa;
  padding: 1rem;
  border-radius: 6px;
  border: 1px solid #eaeaea;
  max-height: 400px;
  overflow-y: auto;
  font-size: 0.9rem;
}

.analysis-text :deep(h1),
.analysis-text :deep(h2),
.analysis-text :deep(h3) {
  color: #1a1a1a;
  font-size: 1.05rem;
  margin: 1rem 0 0.5rem 0;
}

.analysis-text :deep(p) {
  margin-bottom: 0.75rem;
}

.analysis-text :deep(strong) {
  color: #1a1a1a;
}

.item-actions {
  display: flex;
  justify-content: flex-end;
  margin-top: 0.75rem;
}

.delete-btn {
  padding: 0.5rem 1rem;
  background: #ffffff;
  color: #dc2626;
  border: 1px solid #dc2626;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.875rem;
  transition: all 0.2s;
}

.delete-btn:hover {
  background: #dc2626;
  color: #ffffff;
}
</style>
