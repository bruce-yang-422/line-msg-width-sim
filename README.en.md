# LINE Message Layout

[繁體中文](./README.md) | **English**

[![Try it at bubble.stack-base.com](https://img.shields.io/badge/Try%20it-bubble.stack--base.com-222222?logo=github)](https://bubble.stack-base.com)
[![API keys stay in your browser](https://img.shields.io/badge/BYOK-browser-087D48)](./docs/LINE_Msg_Width_Spec.md)
[![Local preview needs Node.js 22 or later](https://img.shields.io/badge/Node.js-22%2B-339933?logo=nodedotjs&logoColor=white)](./package.json)

Preview LINE plain-text messages as chat bubbles, find lines that are likely to wrap, and adjust line breaks before you send.

## Features

- **Bubble preview**: Three bubble widths (narrow, standard, wide) that update as you type.
- **Per-line width analysis**: Estimates each line's width by grapheme cluster, accounting for mixed CJK and Latin text, full-width punctuation, and compound emoji. Lines that may or will wrap are flagged.
- **Rule-based line breaking**: "Smart wrap" targets lists and data rows; "Wrap all" handles every overlong line. While previewing, the editor shows the result as read-only; click "Save" to replace the original, or "Cancel" to restore it.
- **Multiple drafts**: Add, switch, and delete drafts. Content is saved in the current browser.
- **Optional AI line breaking**: Bring your own Gemini, OpenAI GPT, or Claude API key to decide line breaks for announcements, articles, poems, and ads. Keys stay in your browser.
- **Interface settings**: Traditional Chinese, English, and Japanese (including the AI settings page), with system, light, and dark themes.

## Why use it

LINE bubbles are narrow. A sentence that wraps only after it's sent can make lists, prices, or order numbers hard to read. This tool shows roughly where lines will break before you send, and inserts only the line breaks that are needed without changing your text or punctuation.

Widths are estimates. Actual wrapping in LINE still depends on the device, font, font size, and available screen space.

## Getting started

1. Open <https://bubble.stack-base.com>, or download the repository and open [index.html](./index.html) in a browser.
2. Paste your message and choose the width closest to your actual bubble.
3. Click "Smart wrap", or open the more menu (⋯) and choose "Wrap all" for regular paragraphs.
4. Review the preview, click "Save", then click "Copy".

Your browser must support `Intl.Segmenter`. Tailwind CSS is precompiled into [tailwind.css](./assets/css/tailwind.css) instead of loading a script from a CDN, and rule-based wrapping runs entirely in the browser with no API key.

### Optional AI line breaking

1. Open the more menu (⋯) and choose "AI settings". Enter an API key, click "Load recommended models", pick a model, and save. The settings page uses the same language as the editor.
2. Back in the editor, choose an AI provider from the more menu, then click "AI wrap".

> [!IMPORTANT]
> API keys are stored in plain text in this browser's `localStorage` and are never uploaded to this site. AI wrap sends the draft straight from your browser to the selected provider and may incur API charges. Don't save keys on a shared computer, and click "Remove key" on the settings page when you're done. A dedicated key with a low spending limit is recommended.

### Local preview (optional)

Install Node.js 22 or later, run the following command in the repository root, then open <http://127.0.0.1:8787/>. No npm packages are required.

```sh
npm start
```

### Publishing on GitHub Pages

Set the publishing source to the root of a branch and keep the HTML and `assets/` in their relative locations. Copy uses the Clipboard API, so serve the page over HTTPS. The [CNAME](./CNAME) file in the repository root maps the site to `bubble.stack-base.com`. If you fork and publish your own copy, delete it or replace it with your own domain.

## Project structure

| Path | Purpose |
| --- | --- |
| [index.html](./index.html) | Message layout workspace |
| [settings.html](./settings.html) | AI wrap settings page |
| [assets/](./assets/) | Styles, UI scripts, layout algorithm, AI integration, and SVG icons |
| [local-server.mjs](./local-server.mjs) | Static file server for local preview |
| [docs/](./docs/) | Design and technical notes |

## Documentation

For the width formula, line-breaking algorithm, preview styles, and key management, see the [technical specification](./docs/LINE_Msg_Width_Spec.md) (Traditional Chinese).

## Getting help and contributing

Report bugs or suggest features in [GitHub Issues](https://github.com/bruce-yang-422/line-msg-width-sim/issues). Pull requests are welcome. When you change interface text, update every language in [translations.js](./assets/js/translations.js); model descriptions live in [model-catalog.js](./assets/js/model-catalog.js). After changing Tailwind classes in the HTML or JS, run `npm run build:css` and commit the rebuilt CSS. When you change a README, update the [Traditional Chinese version](./README.md) as well.

This project is maintained by [@bruce-yang-422](https://github.com/bruce-yang-422).
