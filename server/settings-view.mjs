import { providerNames } from './providers.mjs';

export function renderSettings(config, message, page, theme) {
  const forms = Object.entries(providerNames).map(([id, label]) => {
    const entry = config[id];
    const model = /^[\w.-]{1,100}$/.test(entry?.model ?? '') ? entry.model : '';
    return '<form method="post"><fieldset><legend>' + label + (entry ? ' · 已設定' : ' · 未設定') + '</legend>' +
      '<input type="hidden" name="provider" value="' + id + '">' +
      '<label>API 金鑰<input name="key" type="password" autocomplete="off" aria-describedby="key-status-' + id + '" ' +
      (entry ? 'placeholder="••••••••••••"' : 'placeholder="輸入 API 金鑰" required') + '></label>' +
      '<p id="key-status-' + id + '" class="key-status' + (entry ? ' key-status-saved' : '') + '">' +
      (entry ? '<strong>金鑰已儲存</strong> · 留空沿用，輸入新金鑰可更換。' : '尚未儲存金鑰。') + '</p>' +
      '<label>模型 ID<select name="model" required>' +
      (model ? '<option value="' + model + '">目前：' + model + '</option>' : '<option value="">請先載入推薦模型</option>') +
      '</select></label><button type="button" data-load-models>載入推薦模型</button>' +
      '<p class="model-status" role="status"></p>' +
      '<p class="model-details" hidden></p>' +
      '<button>儲存</button> <button name="action" value="delete" formnovalidate' + (entry ? '' : ' disabled') + '>移除金鑰</button></fieldset></form>';
  }).join('');
  return '<!doctype html><html lang="zh-Hant" data-theme="' + theme + '"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>AI 拆行設定</title><link rel="stylesheet" href="./assets/css/settings.css"><script src="./assets/js/settings.js" defer></script>' +
    '<h1>AI 拆行設定</h1><p>金鑰存放在本機使用者目錄。執行 AI 拆行時，文案會傳給選定的服務，並可能產生費用。</p>' +
    (message ? '<p role="status">' + message + '</p>' : '') +
    forms + '<p><a href="' + page + '">返回訊息排版</a></p></html>';
}
