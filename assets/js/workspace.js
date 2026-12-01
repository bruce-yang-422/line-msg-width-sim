const languageSelect = document.getElementById('languageSelect');
const languageKey = 'line-msg-width-sim:language';

function t(message, values = {}) {
  const localeIndex = ['en', 'ja'].indexOf(languageSelect.value);
  const translated = interfaceTranslations.get(message)?.[localeIndex] ?? message;
  return translated.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
}

function updateSettingsLink() {
  document.getElementById('aiSettingsLink').href = 'http://127.0.0.1:8787/settings?theme=' + theme + '&lang=' + languageSelect.value;
}

function applyLanguage() {
  document.documentElement.lang = languageSelect.value;
  updateSettingsLink();
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  for (const attr of ['aria-label', 'aria-description', 'title', 'placeholder']) {
    document.querySelectorAll(`[data-i18n-${attr}]`).forEach(el => {
      el.setAttribute(attr, t(el.getAttribute(`data-i18n-${attr}`)));
    });
  }
  draftButtons.querySelectorAll('button').forEach((button, index) => {
    button.textContent = t('文案 {index}', { index: index + 1 });
  });
  copyLabel.textContent = t('複製');
  draftStorageStatus.textContent = t(draftStorageMessage);
}

// 以下為公開展示用的虛構範例，不含真實人名、商家或作業資料。
const defaultSample = `📚 週末讀書會｜活動提醒

- 時間：12/12（六）14:30–16:00
- 集合：活動教室 A，請從一樓大廳右側的樓梯上樓

請提前 10 分鐘抵達，並準備一段想和大家分享的文字，可以是小說、散文或一首詩。

入場時請出示報名 QR Code。若會晚到，請在群組留言告知。🙌`;

const editorMore = document.getElementById('editorMore');
const editorMoreToggle = document.getElementById('editorMoreToggle');
editorMoreToggle.addEventListener('toggle', () => {
  editorMore.hidden = !editorMoreToggle.open;
  editorMore.classList.toggle('flex', editorMoreToggle.open);
});

const inputEditor = document.getElementById('inputEditor');
const bubblePreview = document.getElementById('bubblePreview');
const lineAnalysisList = document.getElementById('lineAnalysisList');
const summaryStats = document.getElementById('summaryStats');
const chkStrictMode = document.getElementById('chkStrictMode');
const currentDeviceLabel = document.getElementById('currentDeviceLabel');
const deviceBtns = document.querySelectorAll('.device-btn');
const draftButtons = document.getElementById('draftButtons');
const btnDeleteDraft = document.getElementById('btnDeleteDraft');
let draftStorageMessage = '草稿暫存在此瀏覽器';
const draftStorageStatus = document.getElementById('draftStorageStatus');
const draftStorageKey = 'line-msg-width-sim:drafts:v1';

let drafts = [defaultSample];
let activeDraft = 0;
const draftAiCache = [];

function loadDrafts() {
  try {
    const saved = JSON.parse(localStorage.getItem(draftStorageKey));
    if (Array.isArray(saved?.drafts) && saved.drafts.length &&
        saved.drafts.every(draft => typeof draft === 'string')) {
      drafts = saved.drafts;
      if (Number.isInteger(saved.activeDraft) && saved.activeDraft >= 0 && saved.activeDraft < drafts.length) {
        activeDraft = saved.activeDraft;
      }
    }
  } catch {
    draftStorageStatus.textContent = t(draftStorageMessage = '無法讀取瀏覽器草稿');
  }
}

function saveDrafts() {
  try {
    localStorage.setItem(draftStorageKey, JSON.stringify({ drafts, activeDraft }));
    draftStorageStatus.textContent = t(draftStorageMessage = '草稿暫存在此瀏覽器');
  } catch {
    draftStorageStatus.textContent = t(draftStorageMessage = '無法儲存草稿，關閉或重新整理頁面後可能遺失');
  }
}

function showDraft(focusTab = false) {
  wrapPreview = false;
  draftButtons.replaceChildren();
  drafts.forEach((draft, index) => {
    const button = document.createElement('button');
    const selected = index === activeDraft;
    button.type = 'button';
    button.textContent = t('文案 {index}', { index: index + 1 });
    button.setAttribute('aria-pressed', String(selected));
    button.className = 'min-h-9 shrink-0 whitespace-nowrap px-3 bg-slate-100 text-slate-700 hover:bg-slate-200';
    button.addEventListener('click', () => {
      activeDraft = index;
      showDraft(true);
      saveDrafts();
    });
    draftButtons.append(button);
    if (selected && focusTab) button.focus();
  });
  btnDeleteDraft.disabled = drafts.length === 1;
  inputEditor.value = drafts[activeDraft];
  updateSimulation();
}

function updateDraft() {
  wrapPreview = false;
  drafts[activeDraft] = inputEditor.value;
  saveDrafts();
  updateSimulation();
}

document.getElementById('btnAddDraft').addEventListener('click', () => {
  drafts.push('');
  draftAiCache.push(new Map());
  activeDraft = drafts.length - 1;
  showDraft();
  saveDrafts();
  inputEditor.focus();
});

btnDeleteDraft.addEventListener('click', () => {
  if (drafts.length === 1) return;
  if (drafts[activeDraft] && !window.confirm(t('確定刪除目前這份文案？'))) return;
  drafts.splice(activeDraft, 1);
  draftAiCache.splice(activeDraft, 1);
  activeDraft = Math.min(activeDraft, drafts.length - 1);
  showDraft(true);
  saveDrafts();
});

let activeSafeLimit = 26.0;
let activeWidthPx = 210;
let wrapPreview = false;
let wrapMode = 'auto';
const wrapActions = document.getElementById('wrapActions');
const editorActions = document.getElementById('editorActions');
const wrapTarget = document.getElementById('wrapTarget');
const wrapStatus = document.getElementById('wrapStatus');

function getWrapResult(text, strictMode) {
  if (wrapMode === 'ai') return wrapMessage(aiResult.text, activeSafeLimit, strictMode, false);
  return wrapMessage(text, activeSafeLimit, strictMode, wrapMode === 'auto');
}

// 轉義 HTML 防止 XSS
function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// 更新畫面渲染與逐行分析
function updateSimulation() {
  const strictMode = chkStrictMode.checked;
  const original = inputEditor.value;
  updateAiControls();
  const text = wrapPreview ? getWrapResult(original, strictMode) : original;
  const hasChanges = wrapPreview && text !== original;
  editorActions.classList.toggle('hidden', hasChanges);
  editorActions.classList.toggle('flex', !hasChanges);
  wrapActions.classList.toggle('hidden', !hasChanges);
  wrapActions.classList.toggle('flex', hasChanges);
  if (hasChanges) {
    editorMoreToggle.open = false;
    wrapTarget.textContent = t(wrapMode === 'ai' ? 'AI 拆行預覽 · {units} 單位' : '拆行預覽 · {units} 單位', { units: activeSafeLimit });
  }
  if (!wrapPreview || hasChanges) {
    wrapStatus.textContent = '';
  } else {
    wrapStatus.textContent = wrapMode === 'ai'
      ? t('AI 未建議新增換行')
      : wrapMode === 'all' ? t('目前各行都符合目標寬度') : t('沒有超寬的條列或資料列。若要拆分一般段落，可用「全文拆行」。');
  }

  // 1. 更新右側氣泡預覽
  bubblePreview.textContent = text || t('（空白訊息）');

  // 2. 分析每一行
  const lines = text.split(/\r\n|\r|\n/);
  let maxWidth = 0;
  let html = '';

  lines.forEach((line, idx) => {
    const w = calcLineVisualWidth(line, strictMode);
    if (w > maxWidth) maxWidth = w;

    const fullWidthEq = (w / 2).toFixed(1).replace(/\.0$/, '');
    let badgeClass = 'bg-emerald-100 text-emerald-800 border-emerald-200';
    let barColor = 'bg-emerald-500';
    let statusText = t('安全');

    if (w > Math.max(30, activeSafeLimit)) {
      badgeClass = 'bg-rose-100 text-rose-800 border-rose-200';
      barColor = 'bg-rose-500';
      statusText = t('必折行');
    } else if (w > activeSafeLimit) {
      badgeClass = 'bg-amber-100 text-amber-800 border-amber-200';
      barColor = 'bg-amber-400';
      statusText = t('窄版折行');
    }

    const percent = Math.min(100, Math.round((w / 32) * 100));
    const displayContent = line.length === 0
      ? `<span class="text-slate-300 italic">${t('(空行)')}</span>`
      : escapeHtml(line);

    html += `
      <div class="py-2 px-2.5 hover:bg-slate-50 rounded-lg flex items-center justify-between gap-3 text-xs">
        <div class="flex items-center gap-2.5 min-w-0 flex-1">
          <span class="text-slate-400 font-mono w-5 text-right shrink-0">${idx + 1}</span>
          <div class="truncate font-mono text-slate-700">${displayContent}</div>
        </div>
        <div class="flex items-center gap-2.5 shrink-0">
          <div class="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
            <div class="h-full ${barColor}" style="width: ${percent}%"></div>
          </div>
          <span class="font-mono text-slate-600 w-24 text-right">
            <strong>${w.toFixed(1)}</strong> <span class="text-slate-400">(${t('{count}全', { count: fullWidthEq })})</span>
          </span>
          <span class="px-1.5 py-0.5 rounded-md border text-[11px] font-medium w-16 text-center ${badgeClass}">
            ${statusText}
          </span>
        </div>
      </div>
    `;
  });

  lineAnalysisList.innerHTML = html;
  summaryStats.textContent = t('{lines} 行 ｜ 最大單行寬度：{width} 單位（約 {full} 全形字）', { lines: lines.length, width: maxWidth.toFixed(1), full: (maxWidth / 2).toFixed(1) });
  currentDeviceLabel.textContent = t('模擬氣泡內寬 {px}px（約 {units} 單位）', { px: activeWidthPx, units: activeSafeLimit });
}

// 裝置寬度切換
deviceBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    deviceBtns.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));

    const px = btn.dataset.width;
    bubblePreview.style.setProperty('--bubble-inner-width', `${px}px`);
    activeSafeLimit = Number(btn.dataset.units);
    activeWidthPx = Number(px);

    updateSimulation();
  });
});

// 一鍵將全形標點轉半形（省空間神器）
document.getElementById('btnFormatPunctuation').addEventListener('click', () => {
  let text = inputEditor.value;
  text = text
    .replace(/：\s*/g, ': ')
    .replace(/（/g, '(')
    .replace(/）/g, ')')
    .replace(/，\s*/g, ', ')
    .replace(/【/g, '[')
    .replace(/】/g, ']');
  inputEditor.value = text;
  updateDraft();
});

// 載入預設範例
document.getElementById('btnLoadSample').addEventListener('click', () => {
  inputEditor.value = defaultSample;
  updateDraft();
});

// 複製文字
const copyLabel = document.getElementById('copyLabel');
let copyFeedbackTimer;
document.getElementById('btnCopyText').addEventListener('click', async () => {
  clearTimeout(copyFeedbackTimer);
  try {
    await navigator.clipboard.writeText(inputEditor.value);
    copyLabel.textContent = t('已複製');
  } catch {
    copyLabel.textContent = t('複製失敗');
  }
  copyFeedbackTimer = setTimeout(() => { copyLabel.textContent = t('複製'); }, 1500);
});

// 監聽輸入與模式切換
inputEditor.addEventListener('input', updateDraft);
chkStrictMode.addEventListener('change', updateSimulation);

document.getElementById('btnWrapPreview').addEventListener('click', () => {
  wrapMode = 'auto';
  wrapPreview = true;
  updateSimulation();
  if (!wrapActions.classList.contains('hidden')) document.getElementById('btnApplyWrap').focus();
});
document.getElementById('btnFullWrapPreview').addEventListener('click', () => {
  wrapMode = 'all';
  editorMoreToggle.open = false;
  wrapPreview = true;
  updateSimulation();
  if (!wrapActions.classList.contains('hidden')) document.getElementById('btnApplyWrap').focus();
  else editorMoreToggle.querySelector('summary').focus();
});
document.getElementById('btnApplyWrap').addEventListener('click', () => {
  if (!wrapPreview) return;
  inputEditor.value = getWrapResult(inputEditor.value, chkStrictMode.checked);
  if (wrapMode === 'ai') draftAiCache[activeDraft].set(inputEditor.value, { ...aiResult, text: inputEditor.value });
  updateDraft();
  inputEditor.focus();
});
document.getElementById('btnCancelWrap').addEventListener('click', () => {
  wrapPreview = false;
  updateSimulation();
  if (wrapMode !== 'auto') editorMoreToggle.querySelector('summary').focus();
  else document.getElementById('btnWrapPreview').focus();
});

const aiButton = document.getElementById('btnAiWrap');
const aiRegenerate = document.getElementById('btnRegenerateAiWrap');
const aiClear = document.getElementById('btnClearAiWrap');
const aiProviderSelect = document.getElementById('aiProviderSelect');
const aiStatus = document.getElementById('aiStatus');
const localAi = location.origin === 'http://127.0.0.1:8787';
const providerPreference = 'line-msg-width-sim:ai-provider';
let aiProviders = [];
let aiResult;
let aiBusy = false;

function selectedProvider() {
  return aiProviders.find(provider => provider.id === aiProviderSelect.value && provider.model);
}

function setAiStatus(message, values) {
  aiStatus.textContent = t(message, values);
}

async function loadAiProviders() {
  aiProviderSelect.hidden = false;
  setAiStatus('正在讀取 AI 設定…');
  try {
    const response = await fetch('/api/providers');
    if (!response.ok) throw new Error();
    aiProviders = await response.json();
    aiProviderSelect.replaceChildren(new Option(t('選擇 AI 服務'), ''));
    for (const provider of aiProviders) {
      const option = new Option(provider.label + ' · ' + (provider.model || t('未設定')), provider.id);
      option.disabled = !provider.model;
      aiProviderSelect.add(option);
    }
    try {
      const saved = localStorage.getItem(providerPreference);
      if (aiProviders.some(provider => provider.id === saved && provider.model)) aiProviderSelect.value = saved;
    } catch {}
    showAiReady();
  } catch {
    setAiStatus('無法讀取本機 AI 設定');
  }
}

function showAiReady() {
  const provider = selectedProvider();
  if (provider) setAiStatus('AI 已就緒 · {provider}', { provider: provider.label });
  else setAiStatus(aiProviders.some(item => item.model) ? '請選擇一個 AI 服務' : 'AI 未啟用 · 請先設定金鑰');
  updateAiControls();
}

function updateAiControls() {
  const cached = localAi && draftAiCache[activeDraft]?.has(inputEditor.value);
  aiButton.hidden = !localAi;
  aiRegenerate.hidden = aiClear.hidden = !cached;
  aiButton.disabled = aiBusy || (!cached && !selectedProvider());
  aiRegenerate.disabled = aiBusy || !selectedProvider();
  aiClear.disabled = aiProviderSelect.disabled = aiBusy;
}

function previewAi(result) {
  aiResult = result;
  wrapMode = 'ai';
  wrapPreview = true;
  updateSimulation();
  if (!wrapActions.classList.contains('hidden')) document.getElementById('btnApplyWrap').focus();
}

async function readAiEvents(response, provider) {
  if (!response.ok) throw new Error((await response.json()).error);
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let pending = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) throw new Error(t('AI 回傳中斷'));
      const lines = (pending + value).split('\n');
      pending = lines.pop();
      for (const line of lines) {
        if (!line) continue;
        const data = JSON.parse(line);
        if (data.state === 'receiving') setAiStatus('{provider} 回傳中…', { provider: provider.label });
        if (data.state === 'failed') throw new Error(data.error);
        if (data.state === 'done' && typeof data.text === 'string') return data.text;
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

async function runAiWrap(regenerate = false) {
  if (!localAi || aiBusy) return;
  const text = inputEditor.value;
  if (!text.trim() || text.length > 6000) {
    setAiStatus('AI 拆行需要 1 至 6000 個字元');
    return;
  }
  const cache = draftAiCache[activeDraft];
  if (!regenerate && cache.has(text)) {
    const result = cache.get(text);
    setAiStatus('同文案已有 {provider} 結果，沿用快取；未再次呼叫。', { provider: result.provider });
    return previewAi(result);
  }
  const provider = selectedProvider();
  if (!provider) return showAiReady();
  if (!window.confirm(t('要將目前文案傳送給 {provider} 嗎？這可能產生 API 費用。', { provider: provider.label }))) return;
  const limit = activeSafeLimit;
  wrapPreview = false;
  aiBusy = true;
  updateSimulation();
  setAiStatus(regenerate ? '正在重新呼叫 {provider}…' : '正在呼叫 {provider}…', { provider: provider.label });
  try {
    const response = await fetch('/api/wrap?lang=' + languageSelect.value, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, limit, provider: provider.id })
    });
    const result = { text: await readAiEvents(response, provider), provider: provider.label };
    cache.set(text, result);
    setAiStatus('{provider} 已回傳 · 結果已暫存', { provider: provider.label });
    if (draftAiCache[activeDraft] === cache && inputEditor.value === text && !wrapPreview) previewAi(result);
  } catch (error) {
    setAiStatus('{provider} 呼叫失敗 · {reason}', { provider: provider.label, reason: error.message || t('AI 拆行失敗') });
  } finally {
    aiBusy = false;
    updateAiControls();
  }
}
aiButton.addEventListener('click', () => runAiWrap());
aiRegenerate.addEventListener('click', () => runAiWrap(true));
aiClear.addEventListener('click', () => {
  draftAiCache[activeDraft].clear();
  wrapPreview = false;
  updateSimulation();
  setAiStatus('已清除 AI 拆行結果');
  aiButton.focus();
});
aiProviderSelect.addEventListener('change', () => {
  try { localStorage.setItem(providerPreference, aiProviderSelect.value); } catch {}
  showAiReady();
});

// 初始化
const themeButtons = document.querySelectorAll('[data-theme]');
const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'line-msg-width-sim:theme';
let theme = 'system';

function applyTheme() {
  const dark = theme === 'dark' || (theme === 'system' && systemTheme.matches);
  document.documentElement.classList.toggle('theme-dark', dark);
  updateSettingsLink();
  themeButtons.forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.theme === theme));
  });
}

try {
  const savedTheme = localStorage.getItem(themeKey);
  if (['system', 'light', 'dark'].includes(savedTheme)) theme = savedTheme;
  const savedLanguage = localStorage.getItem(languageKey);
  if (['zh-Hant', 'en', 'ja'].includes(savedLanguage)) languageSelect.value = savedLanguage;
} catch {
  // 儲存不可用時仍可在當前頁面切換設定。
}
themeButtons.forEach(button => button.addEventListener('click', () => {
  theme = button.dataset.theme;
  applyTheme();
  try { localStorage.setItem(themeKey, theme); } catch {}
}));
languageSelect.addEventListener('change', () => {
  applyLanguage();
  updateSimulation();
  try { localStorage.setItem(languageKey, languageSelect.value); } catch {}
});
systemTheme.addEventListener('change', applyTheme);
applyTheme();

loadDrafts();
for (const draft of drafts) draftAiCache.push(new Map());
applyLanguage();
showDraft();
if (localAi) loadAiProviders();
