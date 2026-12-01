export const languages = ['zh-Hant', 'en', 'ja'];

const messages = {
  pageTitle: ['AI 拆行設定', 'AI wrap settings', 'AI改行の設定'],
  intro: [
    '金鑰存放在本機使用者目錄。執行 AI 拆行時，文案會傳給選定的服務，並可能產生費用。',
    'API keys are stored in your local user directory. When you run AI wrap, the draft is sent to the selected provider, and charges may apply.',
    'APIキーはローカルのユーザーディレクトリに保存されます。AI改行を実行すると、文面は選択したサービスに送信され、料金が発生する場合があります。'
  ],
  back: ['返回訊息排版', 'Back to message layout', 'メッセージレイアウトに戻る'],
  configured: ['已設定', 'Configured', '設定済み'],
  notConfigured: ['未設定', 'Not configured', '未設定'],
  apiKey: ['API 金鑰', 'API key', 'APIキー'],
  keyPlaceholder: ['輸入 API 金鑰', 'Enter an API key', 'APIキーを入力'],
  keySaved: ['金鑰已儲存', 'Key saved', 'キー保存済み'],
  keySavedHint: [
    '留空沿用，輸入新金鑰可更換。',
    'Leave blank to keep it, or enter a new key to replace it.',
    '空欄のままなら現在のキーを使い、新しいキーを入力すると置き換えます。'
  ],
  keyMissing: ['尚未儲存金鑰。', 'No key saved yet.', 'キーはまだ保存されていません。'],
  modelId: ['模型 ID', 'Model ID', 'モデルID'],
  currentModel: ['目前：{model}', 'Current: {model}', '現在：{model}'],
  loadModelsFirst: ['請先載入推薦模型', 'Load recommended models first', '先におすすめモデルを読み込んでください'],
  loadModels: ['載入推薦模型', 'Load recommended models', 'おすすめモデルを読み込む'],
  save: ['儲存', 'Save', '保存'],
  removeKey: ['移除金鑰', 'Remove key', 'キーを削除'],
  invalidProvider: ['請選擇有效的服務。', 'Select a valid provider.', '有効なサービスを選択してください。'],
  invalidSettings: ['請提供有效的模型 ID 與金鑰。', 'Enter a valid model ID and API key.', '有効なモデルIDとAPIキーを入力してください。'],
  keyRemoved: ['已移除該服務的金鑰。', 'The key for this provider was removed.', 'このサービスのキーを削除しました。'],
  settingsSaved: ['已儲存該服務的設定。', 'Settings for this provider were saved.', 'このサービスの設定を保存しました。'],
  invalidAiProvider: ['請選擇有效的 AI 服務。', 'Select a valid AI provider.', '有効なAIサービスを選択してください。'],
  enterKeyFirst: ['請先輸入 API 金鑰。', 'Enter an API key first.', '先にAPIキーを入力してください。'],
  modelsFailed: [
    '無法載入模型清單，請確認金鑰權限或稍後再試。',
    'Could not load the model list. Check the key’s permissions or try again later.',
    'モデル一覧を読み込めませんでした。キーの権限を確認するか、しばらくしてからもう一度お試しください。'
  ],
  httpDetail: ['（{code}）', ' ({code})', '（{code}）'],
  chooseProvider: ['請選擇一個 AI 服務。', 'Select one AI provider.', 'AIサービスを1つ選択してください。'],
  saveKeyFirst: ['請先儲存該服務的金鑰。', 'Save an API key for this provider first.', '先にこのサービスのAPIキーを保存してください。'],
  textLength: ['請輸入 1 至 6000 個 UTF-16 字元。', 'Enter 1 to 6,000 UTF-16 characters.', '1〜6,000文字（UTF-16）で入力してください。'],
  aiAltered: [
    'AI 修改了原文或回應不完整，已略過結果。',
    'The AI changed the original text or returned an incomplete response, so the result was discarded.',
    'AIが原文を変更したか応答が不完全だったため、結果を破棄しました。'
  ],
  aiConnectFailed: ['AI 服務連線失敗或逾時。', 'Could not reach the AI provider, or the request timed out.', 'AIサービスに接続できないか、タイムアウトしました。'],
  serverFailed: ['本機服務無法完成請求。', 'The local server could not complete the request.', 'ローカルサーバーでリクエストを完了できませんでした。'],
  // Used by assets/js/settings.js through the page's data-messages attribute.
  findingModels: ['正在查詢可用的低成本、快速模型…', 'Finding available low-cost, fast models…', '利用可能な低コスト・高速モデルを検索中…'],
  chooseModel: ['請選擇推薦模型', 'Select a recommended model', 'おすすめモデルを選択'],
  modelOption: ['{tier}｜{model}', '{tier} | {model}', '{tier}｜{model}'],
  savedModelOption: ['目前已儲存｜{model}', 'Saved | {model}', '保存済み｜{model}'],
  modelsLoaded: ['已載入 {count} 個推薦模型。', 'Loaded {count} recommended models.', 'おすすめモデルを{count}件読み込みました。'],
  noModels: ['這組金鑰目前沒有可用的推薦模型。', 'No recommended models are available for this key.', 'このキーで利用できるおすすめモデルはありません。'],
  modelsLoadFailed: ['無法載入模型清單。', 'Could not load the model list.', 'モデル一覧を読み込めませんでした。'],
  rates: ['輸入 {input}／輸出 {output}', 'input {input} / output {output}', '入力 {input}／出力 {output}'],
  rateScope: ['（輸入不超過 {tokens} tokens）', ' (inputs up to {tokens} tokens)', '（入力 {tokens} トークン以下）'],
  priceChange: ['。{date} 起：{rates}', '. From {date}: {rates}', '。{date}以降：{rates}'],
  modelDetails: [
    '{description}發布：{released}。每百萬文字 tokens：{rates}{scope}{changes}。費率查核：{verified}。',
    '{description} Released: {released}. Per million text tokens: {rates}{scope}{changes}. Rates verified: {verified}.',
    '{description}リリース：{released}。100万テキストトークンあたり：{rates}{scope}{changes}。料金確認日：{verified}。'
  ],
  numberLocale: ['zh-TW', 'en-US', 'ja-JP']
};

/** Picks a supported language from a query value, then from an Accept-Language header. */
export function pickLanguage(requested, acceptLanguage = '') {
  if (languages.includes(requested)) return requested;
  for (const part of acceptLanguage.split(',')) {
    const tag = part.split(';')[0].trim().toLowerCase();
    if (tag.startsWith('zh')) return 'zh-Hant';
    if (tag.startsWith('en')) return 'en';
    if (tag.startsWith('ja')) return 'ja';
  }
  return 'zh-Hant';
}

export function translate(lang, key, values = {}) {
  const text = messages[key][Math.max(0, languages.indexOf(lang))];
  return text.replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
}

/** Returns every message in one language, for the settings page script. */
export function messagesFor(lang) {
  return Object.fromEntries(Object.keys(messages).map(key => [key, translate(lang, key)]));
}

/** Reads a catalog value that is either a plain string or a { 'zh-Hant', en, ja } object. */
export function localized(value, lang) {
  return typeof value === 'string' ? value : value?.[lang] ?? value?.['zh-Hant'] ?? '';
}
