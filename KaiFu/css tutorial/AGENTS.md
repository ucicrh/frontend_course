# CSS 初學者教學專案指南 (AGENTS.md)

歡迎來到 **CSS 初學者互動教學專案**！本專案致力於為零基礎的新手學員打造一套「易懂、有趣、看得見效果」的現代 CSS 教學課程體系。

---

## 🎯 目標學員畫像 (Target Audience)

- **背景**：零基礎或僅具備極基礎 HTML 概念的新手。
- **痛點**：
  - 容易被抽象名詞嚇退（例如：盒模型 box-sizing、定位 context、浮動清除 clearfix、Flexbox 軸向）。
  - 遇到樣式出不來時不知從何除錯（例如：忘記單位 `px`、拼錯 class 名稱、優先級權重問題）。
  - 不知道如何將零碎的屬性組合成完整的現代網頁元件。
- **教學目標**：透過「生活化比喻 + 視覺對比範例 + 趣味闖關實作」，讓學生建立堅實的 CSS 直覺與自信心。

---

## 💡 核心教學原則 (Pedagogical Principles)

1. **視覺優先 (Visual-First & High Contrast)**：
   - 所有教學範例必須給予明確的背景色（如 `lavender`, `lightcoral`, `skyblue`）或清晰的邊框（如 `border: 2px dashed #333`），讓學生一眼看出元素邊界與盒模型位置。
2. **生活化比喻 (Real-World Metaphors)**：
   - 避免死記硬背規格名詞，優先使用形象生動的生活比喻：
     - **Padding vs Margin**：相框內襯海綿 vs 與隔壁相框的走道間距。
     - **Position (定位)**：
       - `static`：排隊入座（自然文檔流）。
       - `relative`：在自己原本的座位上微調位移（留下幽靈空位）。
       - `absolute`：坐上魔毯脫離地表，以最近的「有標記定位（relative/absolute）」長輩為基準定位。
       - `fixed`：像便利貼直接貼在螢幕玻璃上，網頁怎麼滾動都不會動。
       - `sticky`：平時跟著大家走，走到特定位置就吸附在天花板上的吸盤。
     - **Flexbox**：捷運車廂座位管理員（主軸、交叉軸、對齊方式）。
3. **單檔可執行 (Zero Setup / Standalone Single-File)**：
   - 範例檔案優先採用單一 HTML 檔案，CSS 內嵌於 `<head><style>` 中，並包含繁體中文關鍵註解。
   - 學生只需滑鼠雙擊或使用 Live Server 即可立即在瀏覽器檢視與調整。
4. **正反對比實驗室 (Good vs Bad / Compare)**：
   - 每個關鍵知識點除了正確示範外，皆提供「新手最常踩雷的錯誤寫法」與「正確寫法」的左右對比，訓練學生的除錯眼力。
5. **模組化趣味實作 (Playful Milestones)**：
   - 結合趣味圖形與實用元件練習：例如 CSS 太極圖、骰子點數、名片卡片、導覽列、玻璃擬態按鈕等，增加學習趣味與成就感。

---

## 📂 專案結構標準

```text
css tutorial/
├── .agents/
│   ├── rules/
│   │   └── AGENTS.md               # 專案代理人核心規則
│   ├── agents/                     # 專業 Agent 角色職責定義
│   │   ├── css-pedagogy-architect.md   # 教學架構與課綱導師
│   │   ├── css-demo-engineer.md        # 互動範例開發工程師
│   │   ├── css-exercise-mentor.md      # 課堂練習與作業導師
│   │   └── css-visual-stylist.md       # 視覺美學與特效設計師
│   └── skills/                     # 專業技能 SOP
│       ├── lesson-generator/       # 單元教案規劃與產出
│       ├── interactive-demo/       # 互動視覺化單檔示範製作
│       ├── css-bug-lab/            # 新手常見坑點與除錯實驗室
│       └── exercise-challenge/     # 趣味闖關挑戰與驗證題型
├── lessons/                        # 循序漸進教學單元目錄 (Markdown 講義 + 說明)
│   ├── 01-intro-and-selectors/
│   ├── 02-box-model/
│   ├── 03-display-and-flow/
│   ├── 04-positioning/
│   ├── 05-flexbox-layout/
│   └── ...
└── demos/                          # 即開即用的 HTML/CSS 範例檔案庫
    ├── 01-selectors/
    ├── 02-box-model/
    ├── ...
```

---

## 🛠️ 代碼與用語規範 (Code & Style Standards)

- **HTML/CSS 規範**：
  - 使用 HTML5 標準語義化標籤（`header`, `nav`, `main`, `section`, `footer`）。
  - 屬性順序清晰：先寫尺寸定位（`display`, `position`, `width`, `height`），再寫間距盒模型（`margin`, `padding`），最後寫視覺色彩（`background`, `border`, `color`）。
  - 數值必須標註單位（如 `0` 可以不加單位，其餘必須嚴格標示 `px`, `rem`, `%`, `vh` 等）。
- **語言文字**：
  - 一律採用繁體中文（台灣習慣用語，如：區塊元素、行內元素、盒模型、偽元素、漸變、選擇器、層疊優先權）。
  - 註解風格親切、易懂、重點加粗標示。
