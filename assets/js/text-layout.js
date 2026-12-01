const graphemeSegmenter = new Intl.Segmenter('zh-TW', { granularity: 'grapheme' });
const wordSegmenter = new Intl.Segmenter('zh-TW', { granularity: 'word' });

function wrapMessage(text, limit, strictMode, structuredOnly = true) {
  return text.split(/(\r\n|\r|\n)/).map((line, index) => {
    if (index % 2) return line;
    // 短橫線與點號編號需要空格，避免把日期、負數或小數當成條列。
    const marker = line.match(/^[ \t　]*(?:[-*+][ \t　]+|[•・●▪◦][ \t　]*|[0-9０-９]+[.．][ \t　]+|[0-9０-９一二三四五六七八九十]+[、)）][ \t　]*|[(（][0-9０-９一二三四五六七八九十]+[)）][ \t　]*)/u);
    // 資料列可由欄位分隔符，或空格後的末尾識別碼辨識。
    const record = /\S(?:\t+| {2,}|　+)\S/u.test(line) ||
      /\S[ \t　]+(?:[0-9０-９]{6,}|[A-Z]{1,8}[-_]?[0-9]{3,}[A-Z0-9_-]*)[ \t　]*$/iu.test(line);
    if ((structuredOnly && !marker && !record) || calcLineVisualWidth(line, strictMode) <= limit) return line;

    const parts = [...graphemeSegmenter.segment(line)];
    const wordStarts = new Set([...wordSegmenter.segment(line)].map(part => part.index));
    const protectedCuts = new Set();
    for (const match of line.matchAll(/(?:https?:\/\/[^\s\u3000-\uffff]+|[A-Za-z0-9０-９@][A-Za-z0-9０-９@_.:/+%*-]*)/gi)) {
      if (calcLineVisualWidth(match[0], strictMode) > limit) continue;
      for (let i = match.index + 1; i < match.index + match[0].length; i++) protectedCuts.add(i);
    }
    const widths = parts.map(part => calcLineVisualWidth(part.segment, strictMode));
    const costs = Array(parts.length + 1).fill(Infinity);
    const next = Array(parts.length);
    costs[parts.length] = 0;

    for (let start = parts.length - 1; start >= 0; start--) {
      let width = 0;
      for (let end = start + 1; end <= parts.length; end++) {
        width += widths[end - 1];
        if (width > limit) break;
        const lastLine = end === parts.length;
        let cost = lastLine ? Math.max(0, limit * .4 - width) ** 2 * 3 : (limit - width) ** 2 + 20;
        if (!lastLine) {
          const before = parts[end - 1].segment;
          const after = parts[end].segment;
          const offset = parts[end].index;
          if (marker && offset <= marker[0].length) cost += 10000;
          if (protectedCuts.has(offset)) cost += 10000;
          if (/^[，。！？；：、,.!?;:）》」』】〕〉…]/u.test(after) || /[（《「『【〔〈(]$/u.test(before)) cost += 4000;
          if (!/[，。！？；：、,.!?;:\s]$/u.test(before)) {
            cost += 400;
            if (!wordStarts.has(offset)) cost += 120;
          }
        }
        if (cost + costs[end] < costs[start]) {
          costs[start] = cost + costs[end];
          next[start] = end;
        }
      }
    }

    const lines = [];
    for (let start = 0; start < parts.length; start = next[start]) {
      lines.push(line.slice(parts[start].index, parts[next[start]]?.index ?? line.length));
    }
    return lines.join('\n');
  }).join('');
}

// 核心演算法：計算單行視覺寬度
function calcLineVisualWidth(line, strictMode = false) {
  if (!line) return 0;
  const graphemes = [...graphemeSegmenter.segment(line)].map(s => s.segment);

  let width = 0;
  for (const g of graphemes) {
    if (/\p{Extended_Pictographic}/u.test(g)) {
      width += 2.0;
    } else if (/[^\x00-\xff]/.test(g)) {
      width += 2.0;
    } else if (!strictMode && /^[ ilI1:.\-\/]$/.test(g)) {
      width += 0.5;
    } else {
      width += 1.0;
    }
  }
  return width;
}
