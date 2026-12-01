// AI 拆行設定頁：在瀏覽器內管理各家服務的金鑰與模型。
const languageKey = 'line-msg-width-sim:language';
const themeKey = 'line-msg-width-sim:theme';
const pageStatus = document.getElementById('pageStatus');

function readPreference(key, allowed, fallback) {
  try {
    const value = localStorage.getItem(key);
    return allowed.includes(value) ? value : fallback;
  } catch {
    return fallback;
  }
}

const lang = readPreference(languageKey, ['zh-Hant', 'en', 'ja'], 'zh-Hant');
document.documentElement.lang = lang;
document.documentElement.dataset.theme = readPreference(themeKey, ['system', 'light', 'dark'], 'system');

function t(message, values = {}) {
  const localeIndex = ['en', 'ja'].indexOf(lang);
  const translated = interfaceTranslations.get(message)?.[localeIndex] ?? message;
  return translated.replace(/\{(\w+)\}/g, (_, key) => String(values[key]));
}

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function describeError(error) {
  if (!/^API HTTP \d{3}$/.test(error.message)) return t('無法連線到 AI 服務，請確認網路或稍後再試。');
  // 有供應商說明時直接顯示，例如帳單欠款或金鑰無效；沒有時才用通用提示。
  return error.detail
    ? t('無法載入模型清單（{code}）：{detail}', { code: error.message, detail: error.detail })
    : t('無法載入模型清單，請確認金鑰權限或稍後再試。') + t('（{code}）', { code: error.message });
}

document.title = t('AI 拆行設定');
document.querySelectorAll('[data-i18n]').forEach(node => { node.textContent = t(node.dataset.i18n); });

function renderForms() {
  const config = loadAiConfig();
  const forms = Object.entries(aiProviderNames).map(([id, label]) => renderForm(id, label, config[id]));
  document.getElementById('providerForms').replaceChildren(...forms);
}

function renderForm(id, label, entry) {
  const key = element('input', { name: 'key', type: 'password', autocomplete: 'off', required: !entry,
    placeholder: entry ? '••••••••••••' : t('輸入 API 金鑰') });
  key.setAttribute('aria-describedby', 'key-status-' + id);
  const keyStatus = element('p', { id: 'key-status-' + id, className: 'key-status' + (entry ? ' key-status-saved' : '') },
    ...(entry ? [element('strong', {}, t('金鑰已儲存')), ' · ' + t('留空沿用，輸入新金鑰可更換。')] : [t('尚未儲存金鑰。')]));
  const model = element('select', { name: 'model', required: true });
  model.add(entry ? new Option(t('目前：{model}', { model: entry.model }), entry.model) : new Option(t('請先載入推薦模型'), ''));
  const loadButton = element('button', { type: 'button', className: 'secondary' }, t('載入推薦模型'));
  const status = element('p', { className: 'model-status', role: 'status' });
  const details = element('p', { className: 'model-details', hidden: true });
  const saveButton = element('button', { type: 'submit', className: 'primary' }, t('儲存'));
  const removeButton = element('button', { type: 'button', className: 'secondary', disabled: !entry }, t('移除金鑰'));
  const form = element('form', {},
    element('fieldset', {},
      element('legend', {}, label + ' · ' + t(entry ? '已設定' : '未設定')),
      element('label', {}, t('API 金鑰'), key), keyStatus,
      element('label', {}, t('模型 ID'), model), loadButton, status, details,
      saveButton, ' ', removeButton));

  const savedOptions = [...model.options].map(option => option.cloneNode(true));
  let loadedModels = [];
  let keyRevision = 0;

  function showModelDetails() {
    const item = loadedModels.find(candidate => candidate.id === model.value);
    details.hidden = !item;
    if (!item) return;
    const money = value => 'US$' + value.toFixed(2);
    const rates = price => t('輸入 {input}／輸出 {output}', { input: money(price.input), output: money(price.output) });
    const locale = { en: 'en-US', ja: 'ja-JP' }[lang] ?? 'zh-TW';
    const scope = item.maxInputTokensAtRate
      ? t('（輸入不超過 {tokens} tokens）', { tokens: item.maxInputTokensAtRate.toLocaleString(locale) })
      : '';
    const changes = (item.priceChanges ?? []).map(change => t('。{date} 起：{rates}', { date: change.effectiveOn, rates: rates(change) })).join('');
    details.textContent = t('{description}發布：{released}。每百萬文字 tokens：{rates}{scope}{changes}。費率查核：{verified}。', {
      description: item.description, released: item.releasedOn, rates: rates(item.price), scope, changes, verified: item.verifiedOn
    });
  }

  model.addEventListener('change', showModelDetails);
  key.addEventListener('input', () => {
    keyRevision++;
    model.replaceChildren(...savedOptions.map(option => option.cloneNode(true)));
    loadedModels = [];
    showModelDetails();
    status.textContent = '';
  });

  loadButton.addEventListener('click', async () => {
    const revision = keyRevision;
    const apiKey = key.value.trim() || entry?.key;
    if (!/^[\x21-\x7e]{1,512}$/.test(apiKey ?? '')) {
      status.textContent = t('請先輸入 API 金鑰。');
      return;
    }
    loadButton.disabled = true;
    status.textContent = t('正在查詢可用的低成本、快速模型…');
    try {
      const models = recommendModels(id, await listProviderModels(id, apiKey), lang);
      if (revision !== keyRevision) return;
      const previous = model.value;
      loadedModels = models;
      model.replaceChildren(new Option(t('請選擇推薦模型'), ''));
      for (const item of models) {
        const name = item.label === item.id ? item.id : item.label + ' · ' + item.id;
        model.add(new Option(t('{tier}｜{model}', { tier: item.tierLabel, model: name }), item.id));
      }
      if (models.some(item => item.id === previous)) model.value = previous;
      else if (previous && savedOptions.some(option => option.value === previous)) {
        model.add(new Option(t('目前已儲存｜{model}', { model: previous }), previous));
        model.value = previous;
      }
      status.textContent = models.length ? t('已載入 {count} 個推薦模型。', { count: models.length }) : t('這組金鑰目前沒有可用的推薦模型。');
      showModelDetails();
    } catch (error) {
      if (revision === keyRevision) status.textContent = describeError(error);
    } finally {
      loadButton.disabled = false;
    }
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    const apiKey = key.value.trim() || entry?.key || '';
    if (!/^[\w.-]{1,100}$/.test(model.value) || !/^[\x21-\x7e]{1,512}$/.test(apiKey)) {
      pageStatus.textContent = t('請提供有效的模型 ID 與金鑰。');
      return;
    }
    persist(() => saveAiConfig(id, { model: model.value, key: apiKey }), '已儲存該服務的設定。');
  });
  removeButton.addEventListener('click', () => persist(() => saveAiConfig(id, null), '已移除該服務的金鑰。'));
  return form;
}

function persist(change, message) {
  try {
    change();
    pageStatus.textContent = t(message);
  } catch {
    pageStatus.textContent = t('無法寫入瀏覽器儲存空間，請確認未使用無痕模式或封鎖網站資料。');
  }
  renderForms();
}

renderForms();
