import { createServer } from 'node:http';
import { readFile, mkdir, writeFile, rename, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { randomUUID } from 'node:crypto';
import { listProviderModels, providerNames as names, requestWrap } from './providers.mjs';
import { renderSettings } from './settings-view.mjs';
import { recommendModels } from './model-recommendations.mjs';

const host = '127.0.0.1';
const directory = join(homedir(), '.line-msg-width-sim');
const contentTypes = { css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', html: 'text/html' };
const page = '/index.html';
const legacyPage = '/LINE_Msg_Width_Spec.html';
async function loadConfig(configPath) {
  try {
    const saved = JSON.parse(await readFile(configPath, 'utf8'));
    return saved.providers ?? (Object.hasOwn(names, saved.provider) ? { [saved.provider]: saved } : {});
  } catch (error) {
    if (error.code === 'ENOENT') return {};
    throw error;
  }
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
  res.end(body);
}

async function readBody(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > 65536) throw new Error('Request too large');
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

let settingsQueue = Promise.resolve();

function saveSettings(form, configDirectory, configPath) {
  const pending = settingsQueue.then(async () => {
    const config = await loadConfig(configPath);
    const provider = form.get('provider');
    if (!Object.hasOwn(names, provider)) return { config, status: 400, message: '請選擇有效的服務。' };
    const deleting = form.get('action') === 'delete';
    if (deleting) {
      delete config[provider];
    } else {
      const model = form.get('model')?.trim() ?? '';
      const key = form.get('key')?.trim() || config[provider]?.key || '';
      if (!/^[\w.-]{1,100}$/.test(model) || !/^[\x21-\x7e]{1,512}$/.test(key)) {
        return { config, status: 400, message: '請提供有效的模型 ID 與金鑰。' };
      }
      config[provider] = { provider, model, key };
    }
    await mkdir(configDirectory, { recursive: true, mode: 0o700 });
    const temporary = configPath + '.' + randomUUID();
    try {
      await writeFile(temporary, JSON.stringify({ providers: config }), { mode: 0o600, flag: 'wx' });
      await rename(temporary, configPath);
    } finally {
      await rm(temporary, { force: true });
    }
    return { config, status: 200, message: deleting ? '已移除該服務的金鑰。' : '已儲存該服務的設定。' };
  });
  settingsQueue = pending.catch(() => {});
  return pending;
}

export function startServer({ configDirectory = directory, providerFetch = fetch, port = 8787 } = {}) {
  const configPath = join(configDirectory, 'byok.json');
  const origin = 'http://' + host + ':' + port;
  return createServer(async (req, res) => {
    const json = (status, payload) => send(res, status, 'application/json', JSON.stringify(payload));
    try {
      if (req.headers.host !== host + ':' + port || (req.method === 'POST' && req.headers.origin !== origin)) {
        return json(403, { error: 'Forbidden' });
      }
      const requestUrl = new URL(req.url, origin);
      const path = requestUrl.pathname;
      if (path === '/settings' && ['GET', 'POST'].includes(req.method)) {
        res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'self'; script-src 'self'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'");
        const chosenTheme = requestUrl.searchParams.get('theme');
        const theme = ['light', 'dark'].includes(chosenTheme) ? chosenTheme : 'system';
        if (req.method === 'POST') {
          const result = await saveSettings(new URLSearchParams(await readBody(req)), configDirectory, configPath);
          return send(res, result.status, 'text/html', renderSettings(result.config, result.message, page, theme));
        }
        return send(res, 200, 'text/html', renderSettings(await loadConfig(configPath), '', page, theme));
      }
      if (path === '/api/providers' && req.method === 'GET') {
        const config = await loadConfig(configPath);
        return json(200, Object.keys(names).map(id => ({ id, label: names[id], model: config[id]?.model ?? '' })));
      }
      if (path === '/api/models' && req.method === 'POST') {
        if (req.headers['content-type'] !== 'application/json') return json(415, { error: 'JSON required' });
        const { provider, key: enteredKey } = JSON.parse(await readBody(req));
        if (typeof provider !== 'string' || !Object.hasOwn(names, provider) || typeof enteredKey !== 'string') {
          return json(400, { error: '請選擇有效的 AI 服務。' });
        }
        const key = enteredKey.trim() || (await loadConfig(configPath))[provider]?.key;
        if (!/^[\x21-\x7e]{1,512}$/.test(key ?? '')) return json(400, { error: '請先輸入 API 金鑰。' });
        try {
          const models = await listProviderModels(provider, key, providerFetch);
          return json(200, { models: recommendModels(provider, models) });
        } catch (error) {
          const detail = /^API HTTP \d{3}$/.test(error.message) ? '（' + error.message + '）' : '';
          return json(502, { error: '無法載入模型清單，請確認金鑰權限或稍後再試。' + detail });
        }
      }
      if (path === '/api/wrap' && req.method === 'POST') {
        if (req.headers['content-type'] !== 'application/json') return json(415, { error: 'JSON required' });
        const { text, limit, provider } = JSON.parse(await readBody(req));
        if (typeof provider !== 'string' || !Object.hasOwn(names, provider)) return json(400, { error: '請選擇一個 AI 服務。' });
        const config = (await loadConfig(configPath))[provider];
        if (!config) return json(409, { error: '請先儲存該服務的金鑰。' });
        if (typeof text !== 'string' || !text.trim() || text.length > 6000 || ![26, 30, 36].includes(limit)) {
          return json(400, { error: '請輸入 1 至 6000 個 UTF-16 字元。' });
        }
        res.writeHead(200, { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' });
        const event = payload => res.write(JSON.stringify(payload) + '\n');
        try {
          const result = await requestWrap(config, text, limit, providerFetch, () => event({ state: 'receiving' }));
          event({ state: 'done', text: result });
        } catch (error) {
          const safe = /^(API HTTP \d+|AI 修改了原文或回應不完整，已略過結果。)$/.test(error.message);
          event({ state: 'failed', error: safe ? error.message : 'AI 服務連線失敗或逾時。' });
        }
        return res.end();
      }
      if (req.method !== 'GET') return json(404, { error: 'Not found' });
      const asset = path === '/' ? page : path;
      if (asset !== page && asset !== legacyPage && !/^\/assets\/(?:css|js|icons)\/[\w-]+\.(?:css|js|svg)$/.test(asset)) return json(404, { error: 'Not found' });
      const content = await readFile(new URL('..' + asset, import.meta.url), 'utf8');
      return send(res, 200, contentTypes[asset.split('.').at(-1)], content);
    } catch (error) {
      return json(error.code === 'ENOENT' ? 404 : 500, { error: '本機服務無法完成請求。' });
    }
  }).listen(port, host);
}
