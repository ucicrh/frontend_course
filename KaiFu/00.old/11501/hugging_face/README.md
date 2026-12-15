# AI 工具箱 (情緒分析與智能對話系統)

這是一個前後端分離的 Web 應用程式，整合了 Hugging Face 的強大開源模型，提供「多語系情緒分析」與「AI 智能對話」雙引擎功能。

## 🏗 系統架構

- **前端 (Frontend)**：採用 Vue 3 + Vite 建立，搭配客製化的高質感 CSS (深色模式、玻璃擬物化、動畫效果)。
- **後端 (Backend)**：採用 Node.js + Express 建立，負責作為中繼伺服器 (BFF)，解決跨域 (CORS) 問題並隱藏 API 金鑰。
- **AI 串接**：透過 Hugging Face 官方的 `@huggingface/inference` SDK，將請求轉發至 Serverless Inference API。

## 🚀 核心模型配置

1. **情緒分析模型**：`tabularisai/multilingual-sentiment-analysis` (支援 23 種語言，包含繁體中文，輸出 1~5 級情緒評分)。
2. **聊天對話模型**：`Qwen/Qwen2.5-7B-Instruct` (頂尖的開源中文大語言模型，透過系統提示詞強制繁體中文回覆)。

---

## 💻 快速啟動指南

### 1. 環境變數設定

在 `backend` 資料夾底下，必須有一個 `.env` 檔案，內容如下：

```env
HF_API_KEY=你的_HuggingFace_Token
```

_(注意：此檔案含有機密金鑰，絕對不可上傳至 Git 版控系統！)_

### 2. 啟動後端伺服器

請開啟終端機並執行：

```bash
cd backend
npm install
npm run dev
```

伺服器將會啟動並監聽 `http://localhost:3000`。

### 3. 啟動前端開發環境

開啟第二個終端機並執行：

```bash
cd frontend
npm install
npm run dev
```

啟動後，在瀏覽器中開啟 `http://localhost:5173` 即可使用。

---

## 🔄 重要串接流程說明

### 流程一：情緒分析 (Sentiment Analysis)

1. **[前端]** 使用者在 UI 的 `textarea` 輸入文字並點擊送出。
2. **[前端]** `App.vue` 呼叫 `fetch('http://localhost:3000/api/analyze')`，將文字以 JSON 格式 (`{ text: "..." }`) 送出。
3. **[後端]** `server.js` 接收請求，驗證 Token 是否存在。
4. **[後端]** 透過 `HfInference` 實體呼叫 `hf.textClassification({ model: MODEL_NAME, inputs: text })`。
5. **[Hugging Face API]** 處理推論並回傳包含 `{ label, score }` 的結果。
6. **[後端]** 將結果包裝成陣列格式回傳給前端。
7. **[前端]** 接收資料，解析 `score` 與 `label`，並透過 `resultExplanation` 的 Computed 屬性動態產生「AI 分析解讀」的白話文，最後更新畫面。

### 流程二：智能對話 (AI Chat)

1. **[前端]** 使用者在聊天輸入框輸入文字，按下發送。
2. **[前端]** 將新訊息推入 `chatHistory` 陣列（格式為 `[{ role: 'user', content: '...' }]`），並發送至 `http://localhost:3000/api/chat`。
3. **[後端]** 接收完整的對話紀錄陣列。
4. **[後端]** 在陣列最前方**強制安插**一個 System Prompt（`role: 'system'`），指示模型必須使用繁體中文並保持友善。
5. **[後端]** 呼叫 `hf.chatCompletion({ model: CHAT_MODEL_NAME, messages: ... })`。
6. **[Hugging Face API]** 產生回覆並傳回。
7. **[前端]** 取出 `data.choices[0].message.content`，將其推入 `chatHistory`，並觸發 `scrollToBottom` 自動捲動至最新訊息。

---

## 📁 目錄結構與重要檔案

```text
d:\KaiFu\hugging_face\
├── backend/
│   ├── .env               # 環境變數 (存放 HF_API_KEY)
│   ├── package.json       # 後端套件設定 (type: module)
│   └── server.js          # 後端核心邏輯與 API 路由 (Express + HF SDK)
│
└── frontend/
    ├── index.html         # 網頁進入點與字體引入
    ├── package.json       # 前端套件設定
    └── src/
        ├── main.js        # Vue 應用程式初始化
        ├── style.css      # 全域質感樣式、動畫與 RWD 設定
        └── App.vue        # 前端核心組件 (分頁邏輯、狀態管理、API 呼叫)
```
