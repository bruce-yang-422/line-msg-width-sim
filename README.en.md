# LINE Message Layout

[繁體中文](./README.md) | **English**

[![Try it at bubble.stack-base.com](https://img.shields.io/badge/Try%20it-bubble.stack--base.com-222222?logo=github)](https://bubble.stack-base.com)
[![Node.js 22 or later](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](./package.json)
[![Local bring-your-own API key](https://img.shields.io/badge/BYOK-local-087D48)](./docs/LINE_Msg_Width_Spec.md)

Preview LINE plain-text messages as chat bubbles, find lines that are likely to wrap, and adjust line breaks before you send.

## Features

- **Bubble preview**: Three bubble widths (narrow, standard, wide) that update as you type.
- **Per-line width analysis**: Estimates each line's width by grapheme cluster, accounting for mixed CJK and Latin text, full-width punctuation, and compound emoji. Lines that may or will wrap are flagged.
- **Rule-based line breaking**: "Smart wrap" targets lists and data rows; "Wrap all" handles every overlong line. Results appear in the preview first and are applied only after you confirm.
- **Multiple drafts**: Add, switch, and delete drafts. Content is saved in the current browser.
- **Optional AI line breaking**: The local build lets you bring your own Gemini, OpenAI GPT, or Claude API key to decide line breaks for announcements, articles, poems, and ads.
- **Interface settings**: Traditional Chinese, English, and Japanese (including the AI settings page), with system, light, and dark themes.

## Why use it

LINE bubbles are narrow. A sentence that wraps only after it's sent can make lists, prices, or order numbers hard to read. This tool shows roughly where lines will break before you send, and inserts only the line breaks that are needed without changing your text or punctuation.

Widths are estimates. Actual wrapping in LINE still depends on the device, font, font size, and available screen space.

## Getting started

### Static build (no install)

1. Open <https://bubble.stack-base.com>, or download the repository and open [index.html](./index.html) in a browser.
2. Paste your message and choose the width closest to your actual bubble.
3. Click "Smart wrap", or open the more menu (⋯) and choose "Wrap all" for regular paragraphs.
4. Review the preview, click "Apply", then click "Copy".

Your browser must support `Intl.Segmenter`. The static build loads Tailwind CSS from a CDN, and rule-based wrapping runs entirely in the browser with no API key.

To publish on GitHub Pages, set the publishing source to the root of a branch and keep the HTML and `assets/` in their relative locations. Copy uses the Clipboard API, so serve the page over HTTPS. The [CNAME](./CNAME) file in the repository root maps the site to `bubble.stack-base.com`. If you fork and publish your own copy, delete it or replace it with your own domain.

### Local build (optional AI line breaking)

Install Node.js 22 or later and run the following command in the repository root. No npm packages are required.

```sh
npm start
```

1. Open <http://127.0.0.1:8787/>.
2. Open the more menu (⋯) and choose "AI settings". Enter an API key, click "Load recommended models", pick a model, and save. The settings page uses the same language as the editor.
3. Back in the editor, choose an AI provider from the more menu, then click "AI wrap".

> [!NOTE]
> AI wrap sends only the current draft to the selected provider and may incur API charges. Identical text reuses the page's in-memory cache, and you can regenerate manually. The local server listens only on `127.0.0.1`. API keys are stored in plain text at `.line-msg-width-sim/byok.json` in your user directory.

## Project structure

| Path | Purpose |
| --- | --- |
| [index.html](./index.html) | Static page entry point |
| [assets/](./assets/) | Styles, UI scripts, layout algorithm, and SVG icons |
| [server/](./server/) | Local HTTP server, key settings page, and AI provider integrations |
| [local-server.mjs](./local-server.mjs) | Local build entry point |
| [docs/](./docs/) | Technical specification |

## Documentation

For the width formula, line-breaking algorithm, preview styles, and key management, see the [technical specification](./docs/LINE_Msg_Width_Spec.md) (Traditional Chinese).

## Getting help and contributing

Report bugs or suggest features in [GitHub Issues](https://github.com/bruce-yang-422/line-msg-width-sim/issues). Pull requests are welcome. When you change interface text, update every language: the editor in [translations.js](./assets/js/translations.js), the AI settings page and local server messages in [server/i18n.mjs](./server/i18n.mjs), and model descriptions in [model-catalog.json](./server/data/model-catalog.json). When you change a README, update the [Traditional Chinese version](./README.md) as well.

This project is maintained by [@bruce-yang-422](https://github.com/bruce-yang-422).
