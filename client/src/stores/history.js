/**
 * 历史记录 Store - 使用 localStorage 持久化
 */
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

const STORAGE_KEY = 'bazi_history'

export const useHistoryStore = defineStore('history', () => {
  const records = ref([])

  // 从 localStorage 加载
  function loadFromStorage() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY)
      if (stored) {
        records.value = JSON.parse(stored)
      }
    } catch (e) {
      console.error('加载历史记录失败:', e)
      records.value = []
    }
  }

  // 保存到 localStorage
  function saveToStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))
    } catch (e) {
      console.error('保存历史记录失败:', e)
    }
  }

  // 添加记录
  function addRecord(record) {
    const newRecord = {
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      ...record
    }
    records.value.unshift(newRecord)
    saveToStorage()
    return newRecord
  }

  // 删除记录
  function removeRecord(id) {
    records.value = records.value.filter(r => r.id !== id)
    saveToStorage()
  }

  // 清空记录
  function clearAll() {
    records.value = []
    saveToStorage()
  }

  // 获取记录
  function getRecord(id) {
    return records.value.find(r => r.id === id)
  }

  // 最近记录
  const recentRecords = computed(() => {
    return records.value.slice(0, 10)
  })

  // 初始化时加载
  loadFromStorage()

  return {
    records,
    recentRecords,
    addRecord,
    removeRecord,
    clearAll,
    getRecord
  }
})
