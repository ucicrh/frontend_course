---
name: css-bug-lab
description: >-
  Use this skill when diagnosing beginner CSS bugs, explaining confusing CSS behaviors (e.g., margin collapse, z-index failure, centering issues, specificity wars), or constructing side-by-side 'Broken vs Fixed' troubleshooting labs.
---

# CSS Bug Lab & Diagnostic Guide (避坑與除錯實驗室技能)

此技能專注於幫助新手拆解「明明寫了 CSS，為什麼畫面沒有如預期變化？」的心理恐慌，並建立系統化的排錯思維。

## 🎯 新手十大高頻 Bug 排查地圖 (Top 10 Beginner Traps)

1. **單位遺失症候群**：
   - 寫了 `width: 300;` 或 `margin: 10;`，瀏覽器判定為無效語法並直接忽略。
   - **解法**：強調「除 0 以外，所有長度數值都必須加上單位（如 `px`, `%`, `rem`）」。
2. **失蹤的定位基準**：
   - 設定了 `position: absolute; top: 0; right: 0;`，元素卻飛到整個網頁最右上角，而不是留在父層右上角。
   - **解法**：經典「子絕父相」口訣——子元素要用 absolute，父容器必須加上 `position: relative`（或有定位標記的容器）。
3. **無效的水平置中**：
   - 寫了 `margin: 0 auto;` 卻完全沒有置中效果。
   - **解法**：`margin: auto` 只能作用在「具有明確寬度（`width`）的區塊元素（`display: block`）」上。若為行內元素或寬度預設 100%，則無法置中。
4. **失效的寬高 (Inline Elements)**：
   - 對 `<span>` 或 `<a>` 設定 `width: 200px; height: 100px;` 沒有任何反應。
   - **解法**：行內元素（inline）不接受寬高設定，需改為 `inline-block` 或 `block` 或 `flex`。
5. **z-index 毫無作用**：
   - 設定了 `z-index: 9999;` 依然被壓在別的元素下面。
   - **解法**：`z-index` 必須在具有定位屬性（`relative`, `absolute`, `fixed`, `sticky`）的元素上才有效；另外需檢核是否受制於父層的 Stacking Context（層疊上下文）。
6. **垂直外距塌陷與重疊 (Margin Collapse)**：
   - 兩個上下相鄰的區塊各設定 `margin: 20px`，它們之間的距離卻是 20px 而不是 40px。
   - **解法**：向新手解釋「外距重疊機制」的設計初衷是為了讓段落文字排版美觀。

## 🔬 除錯實驗室範例產出規範

當為某一主題製作 Bug Lab 時，請提供：

- **常見錯誤現象截圖或描述**
- **錯誤代碼片段 vs 正確代碼片段 (Diff)**
- **背後運作機制白話解密**
- **3 秒自我檢核口訣**
