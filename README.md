# LINE 訊息排版

[![GitHub Pages 靜態版](https://img.shields.io/badge/GitHub%20Pages-static-222222?logo=github)](./index.html)
[![Node.js 22 或更新版本](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](./package.json)
[![本機自備 API 金鑰](https://img.shields.io/badge/BYOK-local-087D48)](./docs/LINE_Msg_Width_Spec.md)

在發送 LINE 純文字通知前，先預覽訊息氣泡、找出容易折行的句子，並保留多份草稿供比較。工具提供三種氣泡寬度，逐行分析會把中英混排、全形標點與複合 Emoji 納入寬度估算。實際換行會因 LINE 的字型、字級和裝置可用空間而異。

## 快速開始

下載或複製專案後，用瀏覽器開啟 [index.html](./index.html)。若要用 GitHub Pages 發布，將發布來源設為指定分支的根目錄。靜態版使用 Tailwind CSS 的 CDN，規則式拆行在瀏覽器內完成，無需 API 金鑰。

1. 貼上訊息，選擇最符合需求的氣泡寬度。
2. 點「智慧拆行」預覽條列及資料列的拆行。要處理一般段落，可用「更多 → 全文拆行」。
3. 確認結果後按「套用」，再複製文案。草稿會暫存在目前的瀏覽器。

## 選用本機 AI 拆行

本機版可使用自備金鑰，讓 Gemini、OpenAI GPT 或 Claude 協助判斷公告、文章、詩詞和廣告的斷行。使用 Node.js 22 或更新版本，在專案根目錄執行下列指令，無需安裝 npm 套件。

```sh
npm start
```

開啟 [本機工作區](http://127.0.0.1:8787/)，在「更多 → AI 設定」填入 API 金鑰，按「載入推薦模型」後從選單選擇。三家可各自保存，執行「AI 拆行」時只會把目前文案傳給選定的一家，可能產生 API 費用。相同文案會沿用目前頁面的記憶體快取，也可手動重新產生。金鑰以明文保存在本機使用者目錄。

## 技術文件

排版公式、預覽設定、專案結構和金鑰管理細節請見 [LINE 訊息排版技術規範](./docs/LINE_Msg_Width_Spec.md)。
