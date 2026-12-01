import { providerNames } from './providers.mjs';
import { messagesFor, translate } from './i18n.mjs';

const escapeHtml = value => String(value).replace(/[&<>"']/g, char => '&#' + char.charCodeAt(0) + ';');

export function renderSettings(config, message, page, theme, lang) {
  const t = (key, values) => translate(lang, key, values);
  const forms = Object.entries(providerNames).map(([id, label]) => {
    const entry = config[id];
    const model = /^[\w.-]{1,100}$/.test(entry?.model ?? '') ? entry.model : '';
    return '<form method="post"><fieldset><legend>' + label + ' · ' + t(entry ? 'configured' : 'notConfigured') + '</legend>' +
      '<input type="hidden" name="provider" value="' + id + '">' +
      '<label>' + t('apiKey') + '<input name="key" type="password" autocomplete="off" aria-describedby="key-status-' + id + '" ' +
      (entry ? 'placeholder="••••••••••••"' : 'placeholder="' + escapeHtml(t('keyPlaceholder')) + '" required') + '></label>' +
      '<p id="key-status-' + id + '" class="key-status' + (entry ? ' key-status-saved' : '') + '">' +
      (entry ? '<strong>' + t('keySaved') + '</strong> · ' + t('keySavedHint') : t('keyMissing')) + '</p>' +
      '<label>' + t('modelId') + '<select name="model" required>' +
      (model ? '<option value="' + model + '">' + t('currentModel', { model }) + '</option>' : '<option value="">' + t('loadModelsFirst') + '</option>') +
      '</select></label><button type="button" data-load-models>' + t('loadModels') + '</button>' +
      '<p class="model-status" role="status"></p>' +
      '<p class="model-details" hidden></p>' +
      '<button>' + t('save') + '</button> <button name="action" value="delete" formnovalidate' + (entry ? '' : ' disabled') + '>' + t('removeKey') + '</button></fieldset></form>';
  }).join('');
  return '<!doctype html><html lang="' + lang + '" data-theme="' + theme + '" data-messages="' + escapeHtml(JSON.stringify(messagesFor(lang))) + '">' +
    '<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>' + t('pageTitle') + '</title><link rel="stylesheet" href="./assets/css/settings.css"><script src="./assets/js/settings.js" defer></script>' +
    '<h1>' + t('pageTitle') + '</h1><p>' + t('intro') + '</p>' +
    (message ? '<p role="status">' + escapeHtml(message) + '</p>' : '') +
    forms + '<p><a href="' + page + '">' + t('back') + '</a></p></html>';
}
