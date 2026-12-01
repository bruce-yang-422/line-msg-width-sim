// Tailwind CSS v3 設定：掃描頁面與腳本中用到的 class，編譯成 assets/css/tailwind.css。
// 修改 index.html 或 assets/js 的 Tailwind class 後，請執行 npm run build:css。
module.exports = {
  content: ['./index.html', './assets/js/**/*.js'],
  theme: { extend: {} },
  plugins: []
};
