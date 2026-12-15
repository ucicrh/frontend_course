import dotenv from 'dotenv'
dotenv.config()

import { HfInference } from '@huggingface/inference'
import cors from 'cors'
import express from 'express'

const app = express()
const PORT = process.env.PORT || 3000

// 中介軟體 (Middleware)
app.use(cors())
app.use(express.json())

// 設定我們要使用的模型 (支援中文多語系情緒分析)
const MODEL_NAME = 'tabularisai/multilingual-sentiment-analysis'

app.post('/api/analyze', async (req, res) => {
	try {
		const { text } = req.body

		if (!text) {
			return res.status(400).json({ error: '請提供要分析的文字。' })
		}

		if (!process.env.HF_API_KEY || process.env.HF_API_KEY === 'your_hugging_face_token_here') {
			return res.status(500).json({ error: '伺服器尚未設定 Hugging Face API 密鑰。' })
		}

		// 初始化官方的 SDK 客戶端
		const hf = new HfInference(process.env.HF_API_KEY)

		// 使用 SDK 呼叫文字分類 API
		// SDK 會自動處理正確的端點路由切換 (api-inference 或 router)
		const result = await hf.textClassification({
			model: MODEL_NAME,
			inputs: text,
		})

		// SDK 會回傳一個包含 { label, score } 物件的陣列。
		// 我們將它包裝在另一個陣列中，以符合前端預期的原始 REST API 格式。
		res.json([result])
	} catch (error) {
		console.error('情緒分析發生錯誤:', error.message)
		res.status(500).json({
			error: '分析文字失敗。',
			details: { error: error.message },
		})
	}
})

// 聊天模型設定
const CHAT_MODEL_NAME = 'Qwen/Qwen2.5-7B-Instruct'

app.post('/api/chat', async (req, res) => {
	try {
		const { messages } = req.body

		if (!messages || !Array.isArray(messages)) {
			return res.status(400).json({ error: '請提供正確的對話紀錄。' })
		}

		if (!process.env.HF_API_KEY || process.env.HF_API_KEY === 'your_hugging_face_token_here') {
			return res.status(500).json({ error: '伺服器尚未設定 Hugging Face API 密鑰。' })
		}

		const hf = new HfInference(process.env.HF_API_KEY)

		// 強制模型使用繁體中文回覆的系統提示詞
		const systemPrompt = {
			role: 'system',
			content: '你是一個強大且友善的 AI 助手。請務必全程使用「繁體中文 (Traditional Chinese)」來回答使用者的所有問題。',
		}

		const result = await hf.chatCompletion({
			model: CHAT_MODEL_NAME,
			messages: [systemPrompt, ...messages],
			max_tokens: 500,
		})

		res.json(result)
	} catch (error) {
		console.error('AI 聊天發生錯誤:', error.message)
		res.status(500).json({
			error: '聊天回覆失敗。',
			details: { error: error.message },
		})
	}
})

app.listen(PORT, () => {
	console.log(`伺服器已啟動，正在監聽 http://localhost:${PORT}`)
})
