# LINE 訊息排版

**繁體中文** | [English](./README.en.md)

[![線上使用 bubble.stack-base.com](https://img.shields.io/badge/%E7%B7%9A%E4%B8%8A%E4%BD%BF%E7%94%A8-bubble.stack--base.com-222222?logo=github)](https://bubble.stack-base.com)
[![Node.js 22 或更新版本](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](./package.json)
[![本機自備 API 金鑰](https://img.shields.io/badge/BYOK-local-087D48)](./docs/LINE_Msg_Width_Spec.md)

在發送 LINE 純文字通知前，先預覽訊息氣泡、找出容易折行的句子，並在套用前調整斷行位置。

## 專案功能

- **氣泡預覽**：提供窄版、標準、寬版三種氣泡寬度，輸入時即時更新。
- **逐行寬度分析**：以字素叢集估算每行寬度，中英混排、全形標點與複合 Emoji 都納入計算，並標示可能折行或必定折行的行。
- **規則式拆行**：「智慧拆行」優先處理條列與資料列；「全文拆行」處理所有超寬行。結果先顯示於預覽，確認後才套用。
- **多份草稿**：可新增、切換與刪除草稿，內容保存在目前瀏覽器。
- **選用 AI 拆行**：本機版可自備 Gemini、OpenAI GPT 或 Claude 的 API 金鑰，協助判斷公告、文章、詩詞和廣告的斷行。
- **介面設定**：支援繁體中文、English、日本語（含 AI 設定頁），以及跟隨系統、淺色、深色主題。

## 為什麼需要這個工具

LINE 氣泡寬度有限，一句話在發送後才折成兩行，常讓條列、金額或訂單編號變得難以閱讀。這個工具讓你在發送前就看到大致的換行位置，並只插入必要的換行，不更動原有文字與標點。

寬度為估算值。LINE 的實際換行仍取決於裝置、字型、字級與介面可用空間。

## 快速開始

### 靜態版（不需安裝）

1. 直接開啟 <https://bubble.stack-base.com>，或下載專案後用瀏覽器開啟 [index.html](./index.html)。
2. 貼上訊息，選擇最接近實際氣泡的寬度。
3. 點「智慧拆行」，或使用「更多 → 全文拆行」處理一般段落。
4. 確認預覽後按「套用」，再按「複製」取得文案。

瀏覽器需支援 `Intl.Segmenter`。靜態版透過 CDN 載入 Tailwind CSS，規則式拆行完全在瀏覽器內完成，無需 API 金鑰。

若要發布到 GitHub Pages，將發布來源設為指定分支的根目錄，並保留 HTML 與 `assets/` 的相對位置。複製功能使用 Clipboard API，請透過 HTTPS 開啟。專案根目錄的 [CNAME](./CNAME) 綁定 `bubble.stack-base.com`，fork 後自行發布時請刪除或改成自己的網域。

### 本機版（選用 AI 拆行）

安裝 Node.js 22 或更新版本，在專案根目錄執行下列指令，無需安裝 npm 套件。

```sh
npm start
```

1. 開啟 <http://127.0.0.1:8787/>。
2. 在「更多 → AI 設定」填入 API 金鑰，按「載入推薦模型」並從選單選擇後儲存。設定頁會沿用編輯器目前的介面語言。
3. 回到編輯器，從「更多」選定一家 AI 服務，再點「AI 拆行」。

> [!NOTE]
> 執行 AI 拆行時，只會把目前文案傳送給選定的服務，可能產生 API 費用。相同文案會沿用頁面的記憶體快取，也可手動重新產生。本機服務只監聽 `127.0.0.1`，金鑰以明文保存在本機使用者目錄的 `.line-msg-width-sim/byok.json`。

## 專案結構

| 路徑 | 用途 |
| --- | --- |
| [index.html](./index.html) | 靜態頁面入口 |
| [assets/](./assets/) | 樣式、介面腳本、排版演算法與 SVG 圖示 |
| [server/](./server/) | 本機 HTTP 服務、金鑰設定頁與 AI 供應商串接 |
| [local-server.mjs](./local-server.mjs) | 本機版啟動入口 |
| [docs/](./docs/) | 技術規範 |

## 技術文件

寬度公式、拆行演算法、預覽樣式與金鑰管理細節，請見 [LINE 訊息排版技術規範](./docs/LINE_Msg_Width_Spec.md)。

## 取得協助與參與貢獻

遇到問題或有功能建議，請到 [GitHub Issues](https://github.com/bruce-yang-422/line-msg-width-sim/issues) 回報。歡迎提交 Pull Request；修改介面文字時，請同步更新各語言翻譯：編輯器在 [translations.js](./assets/js/translations.js)，AI 設定頁與本機服務訊息在 [server/i18n.mjs](./server/i18n.mjs)，模型說明在 [model-catalog.json](./server/data/model-catalog.json)。修改 README 時請一併更新 [英文版](./README.en.md)。

本專案由 [@bruce-yang-422](https://github.com/bruce-yang-422) 維護。
