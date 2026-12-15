<script setup>
import { ref, computed, nextTick } from 'vue'

const currentTab = ref('sentiment') // 'sentiment' | 'chat'

// --- 情緒分析狀態 ---
const textInput = ref('')
const isSentimentLoading = ref(false)
const result = ref(null)
const sentimentErrorMsg = ref('')

const analyzeEmotion = async () => {
  if (!textInput.value.trim()) {
    sentimentErrorMsg.value = '請輸入要分析的文字。'
    return
  }

  isSentimentLoading.value = true
  sentimentErrorMsg.value = ''
  result.value = null

  try {
    const response = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: textInput.value })
    })

    const data = await response.json()

    if (!response.ok) {
      const detailMsg = data.details?.error || JSON.stringify(data.details) || data.error;
      throw new Error(`錯誤: ${detailMsg}`);
    }

    if (Array.isArray(data) && data.length > 0 && Array.isArray(data[0])) {
      const sortedResults = data[0].sort((a, b) => b.score - a.score)
      result.value = sortedResults[0]
    } else {
      throw new Error('API 回傳了無法解析的資料格式')
    }
  } catch (err) {
    sentimentErrorMsg.value = err.message || '發生了未知的錯誤。'
  } finally {
    isSentimentLoading.value = false
  }
}

const isPositive = computed(() => {
  if (!result.value) return false
  const lbl = result.value.label.toUpperCase()
  return lbl.includes('POS') || lbl === 'POSITIVE' || lbl === '1'
})

const formatScore = (score) => {
  return (score * 100).toFixed(1) + '%'
}

const translatedLabel = computed(() => {
  if (!result.value) return ''
  const label = result.value.label.toUpperCase()
  if (label.includes('POS') || label === '1') return '正向 (Positive)'
  if (label.includes('NEG') || label === '0') return '負向 (Negative)'
  if (label.includes('NEU')) return '中立 (Neutral)'
  return result.value.label
})

const resultExplanation = computed(() => {
  if (!result.value) return ''
  const score = result.value.score
  const label = translatedLabel.value
  
  let explanation = `這段文字被判定為「${label}」。`
  
  if (score >= 0.8) {
    explanation += 'AI 對這個結果非常肯定，代表句子中的情緒特徵相當明確。'
  } else if (score >= 0.6) {
    explanation += 'AI 認為這句話大致上符合這個情緒，但可能夾雜了一些其他的語氣。'
  } else {
    explanation += '不過 AI 的信心指數偏低，代表這句話的情緒相當模糊。可能是因為句子太短、語氣客觀中立，或者是同時包含了正反兩面的詞彙，讓 AI 感到猶豫。'
  }
  
  return explanation
})


// --- 聊天狀態 ---
const chatHistory = ref([
  { role: 'assistant', content: '你好！我是你的 AI 助手，請問今天有什麼我可以幫忙的嗎？' }
])
const chatInput = ref('')
const isChatLoading = ref(false)
const chatErrorMsg = ref('')

const sendMessage = async () => {
  if (!chatInput.value.trim() || isChatLoading.value) return

  const userMessage = chatInput.value.trim()
  chatHistory.value.push({ role: 'user', content: userMessage })
  chatInput.value = ''
  isChatLoading.value = true
  chatErrorMsg.value = ''

  try {
    const response = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: chatHistory.value })
    })

    const data = await response.json()

    if (!response.ok) {
      const detailMsg = data.details?.error || JSON.stringify(data.details) || data.error;
      throw new Error(`錯誤: ${detailMsg}`);
    }

    if (data.choices && data.choices.length > 0 && data.choices[0].message) {
      chatHistory.value.push({
        role: 'assistant',
        content: data.choices[0].message.content
      })
    } else {
      throw new Error('API 回傳了無法解析的聊天格式')
    }
  } catch (err) {
    chatErrorMsg.value = err.message || '發生了未知的錯誤。'
    // 如果完全失敗，可移除使用者的訊息以避免歷史紀錄損壞，或者保留它。
    // 目前選擇保留，但會顯示錯誤訊息。
  } finally {
    isChatLoading.value = false
    scrollToBottom()
  }
}

const scrollToBottom = () => {
  nextTick(() => {
    const container = document.querySelector('.chat-history')
    if (container) {
      container.scrollTop = container.scrollHeight
    }
  })
}
</script>

<template>
  <div class="container">
    <header class="header">
      <h1 class="title">AI 工具箱</h1>
      <p class="subtitle">情緒分析與智能對話雙引擎</p>
      
      <div class="tabs">
        <button 
          :class="['tab-btn', { active: currentTab === 'sentiment' }]" 
          @click="currentTab = 'sentiment'"
        >
          📊 情緒分析
        </button>
        <button 
          :class="['tab-btn', { active: currentTab === 'chat' }]" 
          @click="currentTab = 'chat'"
        >
          💬 AI 對話
        </button>
      </div>
    </header>

    <!-- 情緒分析分頁 -->
    <main v-if="currentTab === 'sentiment'" class="tab-content">
      <div class="input-group">
        <textarea 
          v-model="textInput" 
          placeholder="在此輸入或貼上文字，讓我幫你分析其中的情緒色彩..."
          :disabled="isSentimentLoading"
        ></textarea>
      </div>

      <button 
        class="btn-submit" 
        @click="analyzeEmotion" 
        :disabled="isSentimentLoading || !textInput.trim()"
      >
        <span v-if="!isSentimentLoading">開始分析情緒</span>
        <span v-else class="loader"></span>
      </button>

      <div v-if="sentimentErrorMsg" class="error-message">
        {{ sentimentErrorMsg }}
      </div>

      <div v-if="result" class="result-card">
        <div class="result-header">
          <span>分析結果</span>
          <span 
            class="sentiment" 
            :class="isPositive ? 'positive' : 'negative'"
          >
            {{ translatedLabel }}
          </span>
        </div>
        <div style="margin-bottom: 0.5rem; color: var(--text-secondary); display: flex; justify-content: space-between;">
          <span>信心指數</span>
          <span>{{ formatScore(result.score) }}</span>
        </div>
        <div class="confidence-bar-bg">
          <div 
            class="confidence-bar-fill" 
            :class="isPositive ? 'positive' : 'negative'"
            :style="{ width: formatScore(result.score) }"
          ></div>
        </div>
        
        <div class="explanation-box">
          <p><strong>💡 AI 分析解讀：</strong></p>
          <p>{{ resultExplanation }}</p>
        </div>
      </div>
    </main>

    <!-- AI 對話分頁 -->
    <main v-else-if="currentTab === 'chat'" class="tab-content chat-layout">
      <div class="chat-history">
        <div 
          v-for="(msg, index) in chatHistory" 
          :key="index"
          :class="['message-wrapper', msg.role]"
        >
          <div class="message-bubble">
            {{ msg.content }}
          </div>
        </div>
        <div v-if="isChatLoading" class="message-wrapper assistant">
          <div class="message-bubble loading">
            <span class="dot"></span><span class="dot"></span><span class="dot"></span>
          </div>
        </div>
      </div>

      <div v-if="chatErrorMsg" class="error-message chat-error">
        {{ chatErrorMsg }}
      </div>

      <div class="chat-input-area">
        <input 
          type="text" 
          v-model="chatInput" 
          placeholder="輸入你想問的問題..." 
          @keyup.enter="sendMessage"
          :disabled="isChatLoading"
        />
        <button 
          class="btn-send" 
          @click="sendMessage" 
          :disabled="isChatLoading || !chatInput.trim()"
        >
          發送
        </button>
      </div>
    </main>
  </div>
</template>
