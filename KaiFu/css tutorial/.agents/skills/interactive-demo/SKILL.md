---
name: interactive-demo
description: >-
  Use this skill when creating standalone, single-file HTML/CSS interactive demo files or visual comparison playgrounds for beginners. Ensures self-contained zero-config execution with high visual contrast and explanatory annotations.
---

# Interactive CSS Demo Creator (互動教學範例製作技能)

此技能指導 Agent 如何建立高品質、單檔直接在瀏覽器開啟（不需要終端機或建置工具）的 CSS 互動視覺化教學範例檔案。

## 🎯 製作規範與架構

產出的每個展示檔案（通常置於 `demos/` 目錄）需具備以下特質：

### 1. 結構完整性 (Self-Contained)
* 單一 `.html` 檔案，所有 CSS 寫在 `<style>` 標籤中。
* 使用 UTF-8 編碼與繁體中文介面。
* 版面必須在桌面瀏覽器視窗中呈現舒適的字體與間距，避免文字貼緊邊緣。

### 2. 視覺化輔助標記 (Visual Aids)
* **色彩分明**：不同區域使用不同顏色區塊（如：父容器深色底、子元素淺色亮底、Padding 與 Margin 使用透明外框或虛線標註）。
* **虛線邊框與網格**：在展示 Positioning 或 Flexbox 時，主動利用邊框或背景網格標註「原本正常流向的位置」與「定位後的位移位置」。

### 3. 對比模式 (Comparison Layout)
* 當介紹兩個容易混淆的屬性時（例如：`position: relative` vs `absolute`、`display: block` vs `inline-block`、`align-items` vs `justify-content`），採用**左右並列 (Side-by-Side)** 或 **上下對照** 版面，讓學生清楚看見兩者的本質區別。

### 4. 程式碼註解要求
* 註解格式範例：
  ```css
  /* ⭐️ 核心關鍵：將容器設定為 flex，底下的子元素會自動橫向排隊 */
  display: flex;

  /* 💡 試試看：把 center 改成 space-between，看看按鈕會怎麼分散 */
  justify-content: center;
  ```
