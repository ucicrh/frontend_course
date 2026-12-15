---
name: lesson-generator
description: >-
  Use this skill when designing, outlining, or writing a structured CSS lesson or tutorial chapter for complete beginners. Guides the agent to produce high-engagement, metaphor-rich, step-by-step lesson documentation in Traditional Chinese (zh-TW).
---

# CSS Beginner Lesson Generator (單元教案生成技能)

此技能提供一套為「零基礎初學者」量身打造的 CSS 單元教案產出標準流程。

## 🎯 產出規範與流程

當使用者要求撰寫某一主題的 CSS 教學單元（例如：盒模型、Position 定位、Flexbox 排版等）時，請依照下列 6 個步驟進行生成：

### 步驟 1：生活化情境引入 (Real-World Metaphor)
* 嚴禁一開頭就堆疊 W3C 規範名詞。
* 用一個生活中的物品或場景做開場（例如：排隊、書架、禮物盒、電影院）。
* 說明「在現實生活中如果遇到這個問題，我們會怎麼做？CSS 又是怎麼幫我們達成的？」。

### 步驟 2：核心知識階梯拆解 (Micro-Steps)
* 將知識點切分為 2~3 個極小階梯，每個階梯只介紹 1~2 個新屬性。
* 說明語法結構，並搭配「語法拆解圖解說明」。

### 步驟 3：精選代碼片段展示 (Minimal Code Snippet)
* 提供最精簡、沒有干擾雜訊的 CSS 與 HTML 片段。
* 關鍵行數必須附帶行內中文註解。

### 步驟 4：新手踩坑預警 (Common Beginner Traps)
* 列出 1~2 個初學者最容易卡關的盲點：
  * 例如：為什麼設了 `margin: auto` 卻沒有置中？（因為沒設固定寬度 `width`）。
  * 為什麼 `top` 和 `left` 寫了沒有反應？（因為元素處於 `position: static` 預設狀態）。

### 步驟 5：視覺成果與練習指引 (Visual Target & Practice)
* 描述或指示對應的單檔展示範例檔案路徑（如 `demos/xx.html`）。
* 提供 1 個 5 分鐘動手微調挑戰（例如：「試著把顏色換成你最喜歡的藍色，並把圓角調大一倍」）。

### 步驟 6：單元精華小結 (Quick Recap)
* 提供 3 行式的重點記憶口訣或重點整理表。
