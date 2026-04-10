<template>
  <div class="bazi-form">
    <div class="card">
      <h2>出生信息</h2>

      <form @submit.prevent="handleSubmit">
        <div class="form-row">
          <div class="form-group">
            <label>姓名</label>
            <input v-model="form.name" type="text" placeholder="可选" />
          </div>
          <div class="form-group">
            <label>性别</label>
            <select v-model="form.gender" required>
              <option value="male">男</option>
              <option value="female">女</option>
            </select>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label>出生日期</label>
            <FlatPicker
              v-model="form.birthDate"
              :config="dateConfig"
              class="flatpicker-input"
              placeholder="选择出生日期"
              required
            />
          </div>
          <div class="form-group">
            <label>出生时间</label>
            <FlatPicker
              v-model="form.birthTime"
              :config="timeConfig"
              class="flatpicker-input"
              placeholder="选择出生时间"
              required
            />
          </div>
          <div class="form-group">
            <label>历法</label>
            <select v-model="form.calendarType">
              <option value="solar">阳历（公历）</option>
              <option value="lunar">农历</option>
            </select>
          </div>
        </div>

        <div class="form-group full-width">
          <label>出生地（可选）</label>
          <input v-model="form.birthPlace" type="text" placeholder="省市区，用于真太阳时校正" />
        </div>

        <div class="form-actions">
          <button type="submit" :disabled="loading">
            {{ loading ? '分析中...' : '开始排盘' }}
          </button>
        </div>
      </form>
    </div>

    <!-- 排盘结果 -->
    <div v-if="result" class="card result-card">
      <h2>八字排盘</h2>

      <div class="bazi-grid">
        <div class="bazi-column">
          <span class="label">年柱</span>
          <span class="gan-zhi">{{ result.baZi.year }}</span>
          <span class="shi-shen">{{ result.ganZhiDetail.year.shiShen }}</span>
        </div>
        <div class="bazi-column">
          <span class="label">月柱</span>
          <span class="gan-zhi">{{ result.baZi.month }}</span>
          <span class="shi-shen">{{ result.ganZhiDetail.month.shiShen }}</span>
        </div>
        <div class="bazi-column">
          <span class="label">日柱</span>
          <span class="gan-zhi">{{ result.baZi.day }}</span>
          <span class="shi-shen">日主</span>
        </div>
        <div class="bazi-column">
          <span class="label">时柱</span>
          <span class="gan-zhi">{{ result.baZi.time }}</span>
          <span class="shi-shen">{{ result.ganZhiDetail.time.shiShen }}</span>
        </div>
      </div>

      <div class="info-section">
        <h3>基本信息</h3>
        <p><strong>公历：</strong>{{ result.solarDate }}</p>
        <p><strong>农历：</strong>{{ result.lunarDate }}</p>
        <p><strong>日主：</strong>{{ result.dayMaster.gan }}（{{ result.dayMaster.wuXing }}）{{ result.dayMaster.yinYang }}性 · {{ result.dayMaster.strength }}</p>
      </div>

      <div class="info-section">
        <h3>五行统计</h3>
        <div class="wuxing-bars">
          <div v-for="item in result.wuXingAnalysis" :key="item.wuXing" class="wuxing-item">
            <span class="wuxing-name">{{ item.wuXing }}</span>
            <div class="wuxing-bar">
              <div class="wuxing-fill" :style="{ width: item.percentage + '%' }"></div>
            </div>
            <span class="wuxing-count">{{ item.count }}个 ({{ item.status }})</span>
          </div>
        </div>
      </div>

      <div class="form-actions">
        <button @click="handleAnalyze" :disabled="analyzing" class="analyze-btn">
          {{ analyzing ? 'AI 分析中...' : 'AI 详细分析' }}
        </button>
      </div>
    </div>

    <!-- AI 分析结果 -->
    <div v-if="aiAnalysis" class="card analysis-card">
      <h2>AI 命理分析</h2>
      <div class="analysis-content" v-html="formattedAnalysis"></div>
    </div>

    <!-- 错误提示 -->
    <div v-if="error" class="error-toast">
      {{ error }}
      <button @click="error = null">×</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import FlatPicker from 'vue-flatpickr-component'
import 'flatpickr/dist/flatpickr.css'
import { marked } from 'marked'
import { baziApi } from '../api'
import { useHistoryStore } from '../stores/history'
import { useAIConfigStore } from '../stores/aiConfig'

const emit = defineEmits(['submit'])

const historyStore = useHistoryStore()
const aiConfigStore = useAIConfigStore()

const dateConfig = {
  dateFormat: 'Y-m-d',
  defaultDate: new Date(),
  maxDate: 'today',
  minDate: '1900-01-01',
  disableMobile: true,
  locale: {
    weekdays: {
      shorthand: ['日', '一', '二', '三', '四', '五', '六'],
      longhand: ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
    },
    months: {
      shorthand: ['1 月', '2 月', '3 月', '4 月', '5 月', '6 月', '7 月', '8 月', '9 月', '10 月', '11 月', '12 月'],
      longhand: ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月']
    }
  }
}

const timeConfig = {
  enableTime: true,
  noCalendar: true,
  dateFormat: 'H:i',
  time_24hr: true,
  defaultDate: '12:00',
  minuteIncrement: 1,
  disableMobile: true
}

const form = ref({
  name: '',
  gender: 'male',
  birthDate: new Date().toISOString().split('T')[0],
  birthTime: '12:00',
  calendarType: 'solar',
  birthPlace: ''
})

const loading = ref(false)
const analyzing = ref(false)
const result = ref(null)
const aiAnalysis = ref(null)
const error = ref(null)

const formattedAnalysis = computed(() => {
  if (!aiAnalysis.value) return ''
  return marked.parse(aiAnalysis.value)
})

const handleSubmit = async () => {
  loading.value = true
  error.value = null

  try {
    const dateParts = form.value.birthDate.split('-')
    const timeParts = form.value.birthTime.split(':')

    const payload = {
      ...form.value,
      year: parseInt(dateParts[0]),
      month: parseInt(dateParts[1]),
      day: parseInt(dateParts[2]),
      hour: parseInt(timeParts[0]),
      minute: parseInt(timeParts[1])
    }

    const response = await baziApi.calculate(payload)
    if (response.data.success) {
      result.value = response.data.data
      emit('submit', form.value)
    } else {
      error.value = response.data.error
    }
  } catch (e) {
    error.value = e.response?.data?.error || e.message
  } finally {
    loading.value = false
  }
}

const handleAnalyze = async () => {
  if (!result.value) return

  analyzing.value = true
  error.value = null

  try {
    const provider = aiConfigStore.selectedProvider
    const customConfig = aiConfigStore.getCurrentConfig()

    const response = await baziApi.analyze(result.value, provider, customConfig)

    if (response.data.success) {
      aiAnalysis.value = response.data.data.analysis

      historyStore.addRecord({
        birthInfo: form.value,
        baziResult: result.value,
        analysis: aiAnalysis.value,
        provider
      })
    } else {
      error.value = response.data.error
    }
  } catch (e) {
    error.value = e.response?.data?.error || e.message
  } finally {
    analyzing.value = false
  }
}
</script>

<style scoped>
.bazi-form {
  max-width: 800px;
  margin: 0 auto;
}

.card {
  background: #ffffff;
  border: 1px solid #eaeaea;
  border-radius: 8px;
  padding: 2rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.card h2 {
  margin: 0 0 1.5rem 0;
  color: #1a1a1a;
  font-size: 1.35rem;
  font-weight: 600;
  padding-bottom: 1rem;
  border-bottom: 1px solid #eaeaea;
}

.form-row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.25rem;
}

.form-group {
  display: flex;
  flex-direction: column;
}

.form-group.full-width {
  margin-bottom: 1.25rem;
}

.form-group label {
  margin-bottom: 0.5rem;
  color: #555;
  font-size: 0.9rem;
  font-weight: 500;
}

.form-group input,
.form-group select,
.flatpicker-input {
  padding: 0.75rem 1rem;
  border: 1px solid #d0d0d0;
  border-radius: 6px;
  font-size: 0.95rem;
  background: #ffffff;
  color: #1a1a1a;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-group input:focus,
.form-group select:focus,
.flatpicker-input:focus {
  outline: none;
  border-color: #1a1a1a;
  box-shadow: 0 0 0 3px rgba(0, 0, 0, 0.08);
}

.form-group input::placeholder {
  color: #aaa;
}

.form-actions {
  margin-top: 1.5rem;
  text-align: center;
}

.form-actions button {
  padding: 0.875rem 2.5rem;
  background: #1a1a1a;
  color: #ffffff;
  border: none;
  border-radius: 6px;
  font-size: 1rem;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
  font-weight: 500;
}

.form-actions button:hover:not(:disabled) {
  background: #333;
}

.form-actions button:active:not(:disabled) {
  transform: scale(0.98);
}

.form-actions button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.analyze-btn {
  background: #2563eb !important;
}

.analyze-btn:hover:not(:disabled) {
  background: #1d4ed8 !important;
}

.result-card,
.analysis-card {
  animation: slideIn 0.3s ease;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.bazi-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0.75rem;
  margin-bottom: 1.5rem;
}

.bazi-column {
  text-align: center;
  padding: 1.25rem 0.5rem;
  background: #f9f9f9;
  border: 1px solid #eaeaea;
  border-radius: 6px;
}

.bazi-column .label {
  display: block;
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 0.5rem;
}

.bazi-column .gan-zhi {
  display: block;
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a1a;
  margin-bottom: 0.25rem;
}

.bazi-column .shi-shen {
  display: block;
  font-size: 0.85rem;
  color: #888;
}

.info-section {
  margin-bottom: 1.5rem;
  padding: 1rem;
  background: #f9f9f9;
  border-radius: 6px;
}

.info-section h3 {
  margin: 0 0 0.75rem 0;
  color: #1a1a1a;
  font-size: 1rem;
  font-weight: 600;
}

.info-section p {
  margin: 0.5rem 0;
  color: #555;
  font-size: 0.95rem;
}

.info-section strong {
  color: #1a1a1a;
}

.wuxing-bars {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.wuxing-item {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.wuxing-name {
  width: 30px;
  font-weight: 600;
  color: #1a1a1a;
}

.wuxing-bar {
  flex: 1;
  height: 12px;
  background: #e8e8e8;
  border-radius: 6px;
  overflow: hidden;
}

.wuxing-fill {
  height: 100%;
  background: #2563eb;
  border-radius: 6px;
  transition: width 0.5s ease;
}

.wuxing-count {
  width: 120px;
  font-size: 0.85rem;
  color: #666;
}

.analysis-content {
  line-height: 1.8;
  color: #333;
  font-size: 0.95rem;
}

.analysis-content h1,
.analysis-content h2,
.analysis-content h3,
.analysis-content h4 {
  margin-top: 1.5rem;
  margin-bottom: 0.75rem;
  color: #1a1a1a;
  font-weight: 600;
}

.analysis-content h2 {
  font-size: 1.2rem;
  border-bottom: 1px solid #eaeaea;
  padding-bottom: 0.5rem;
}

.analysis-content h3 {
  font-size: 1.05rem;
}

.analysis-content p {
  margin-bottom: 1rem;
}

.analysis-content ul,
.analysis-content ol {
  margin-bottom: 1rem;
  padding-left: 1.5rem;
}

.analysis-content li {
  margin-bottom: 0.5rem;
}

.analysis-content strong {
  color: #1a1a1a;
  font-weight: 600;
}

.analysis-content blockquote {
  border-left: 3px solid #2563eb;
  padding-left: 1rem;
  margin: 1rem 0;
  color: #555;
  font-style: italic;
  background: #f9f9f9;
  padding: 0.75rem 1rem;
  border-radius: 0 6px 6px 0;
}

.analysis-content code {
  background: #f5f5f5;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-size: 0.85em;
  color: #c41a16;
}

.analysis-content pre {
  background: #f5f5f5;
  padding: 1rem;
  border-radius: 6px;
  overflow-x: auto;
  margin-bottom: 1rem;
  border: 1px solid #eaeaea;
}

.analysis-content pre code {
  padding: 0;
  background: none;
  color: #333;
}

.error-toast {
  position: fixed;
  bottom: 2rem;
  left: 50%;
  transform: translateX(-50%);
  background: #dc2626;
  color: #ffffff;
  padding: 0.875rem 1.5rem;
  border-radius: 6px;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 1000;
}

.error-toast button {
  background: none;
  border: none;
  color: #ffffff;
  font-size: 1.25rem;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

/* Flatpickr 自定义样式 */
:deep(.flatpickr-calendar) {
  border: 1px solid #eaeaea;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  border-radius: 8px;
}

:deep(.flatpickr-day.selected) {
  background: #1a1a1a;
  border-color: #1a1a1a;
}

:deep(.flatpickr-day.today) {
  border-color: #1a1a1a;
  color: #1a1a1a;
}

:deep(.flatpickr-day.selected:hover) {
  background: #333;
  border-color: #333;
}

:deep(.flatpickr-current-month) {
  font-size: 1.1rem;
}
</style>
