---
name: exercise-challenge
description: >-
  Use this skill when creating hands-on exercises, practice challenges, quizzes, or mini-projects for beginner CSS students. Formulates progressive three-tier challenges (Bronze/Silver/Gold) with tiered hints and verification criteria.
---

# CSS Beginner Exercise Challenge (闖關練習設計技能)

此技能提供設計有趣、具備成就感且難度階梯平緩的練習題與微型專案實作。

## 🎯 練習題設計標準架構

每一組單元挑戰包含三道階梯題目：

### 🥉 青銅題 (Bronze Challenge - 填空微調題)
* **目標**：驗證基本語法與屬性熟悉度。
* **形式**：提供已經完成大部分結構的 HTML，學生只需在特定標籤或 class 補上 1~3 行 CSS。
* **耗時**：約 3~5 分鐘。

### 🥈 白銀題 (Silver Challenge - 局部實作題)
* **目標**：綜合運用 2~3 個屬性解決具體的排版或視覺需求。
* **形式**：給予具體的任務描述與目標效果（例如：「製作一個有陰影、懸停時會微微浮起 4px 的按鈕」）。
* **耗時**：約 10~15 分鐘。

### 🥇 黃金題 (Gold Challenge - 創意微專案)
* **目標**：獨立完成一個完整、美觀的小元件或趣味圖形。
* **形式**：
  * 「太極圖實作」：運用 `border-radius: 50%` 與偽元素 `::before`, `::after`。
  * 「立體骰子」：運用定位或 Flexbox 排列 1~6 點。
  * 「個人形象卡片」：包含大頭貼、姓名、標籤、社群按鈕的響應式卡片。
* **耗時**：約 20~30 分鐘。

## 🪜 提示階梯 (Tiered Hints) 規範

為了避免學生直接看解答而失去動腦機會，解答必須拆分為三段漸進提示：
1. **提示 1 (方向導引)**：引導思考方向（例如：「想想看哪個屬性可以讓按鈕在滑鼠移上去時變大？」）。
2. **提示 2 (關鍵字指引)**：指出該用的屬性名稱（例如：「試著使用 `:hover` 偽類搭配 `transform: scale()`」）。
3. **提示 3 (參考範例代碼)**：提供標準參考解法與詳細中文解說。
