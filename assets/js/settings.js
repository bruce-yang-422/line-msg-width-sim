document.querySelectorAll('[data-load-models]').forEach(button => {
  const form = button.form;
  const { provider, key, model } = form.elements;
  const status = form.querySelector('.model-status');
  const details = form.querySelector('.model-details');
  const savedOptions = [...model.options].map(option => option.cloneNode(true));
  let loadedModels = [];
  let keyRevision = 0;

  function showModelDetails() {
    const item = loadedModels.find(candidate => candidate.id === model.value);
    details.hidden = !item;
    if (!item) return;
    const money = value => 'US$' + value.toFixed(2);
    const rates = price => '輸入 ' + money(price.input) + '／輸出 ' + money(price.output);
    const scope = item.maxInputTokensAtRate ? '（輸入不超過 ' + item.maxInputTokensAtRate.toLocaleString('zh-TW') + ' tokens）' : '';
    const changes = (item.priceChanges ?? []).map(change => '。' + change.effectiveOn + ' 起：' + rates(change)).join('');
    details.textContent = item.description + '發布：' + item.releasedOn + '。每百萬文字 tokens：' +
      rates(item.price) + scope + changes + '。費率查核：' + item.verifiedOn + '。';
  }

  model.addEventListener('change', showModelDetails);
  key.addEventListener('input', () => {
    keyRevision++;
    model.replaceChildren(...savedOptions.map(option => option.cloneNode(true)));
    loadedModels = [];
    showModelDetails();
    status.textContent = '';
  });

  button.addEventListener('click', async () => {
    const revision = keyRevision;
    button.disabled = true;
    status.textContent = '正在查詢可用的低成本、快速模型…';
    try {
      const response = await fetch('/api/models', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: provider.value, key: key.value })
      });
      const data = await response.json();
      if (revision !== keyRevision) return;
      if (!response.ok) throw new Error(data.error);
      const previous = model.value;
      loadedModels = data.models;
      model.replaceChildren(new Option('請選擇推薦模型', ''));
      for (const item of data.models) {
        const label = item.label === item.id ? item.id : item.label + ' · ' + item.id;
        model.add(new Option(item.tierLabel + '｜' + label, item.id));
      }
      if (data.models.some(item => item.id === previous)) model.value = previous;
      else if (previous && savedOptions.some(option => option.value === previous)) {
        model.add(new Option('目前已儲存｜' + previous, previous));
        model.value = previous;
      }
      status.textContent = data.models.length ? '已載入 ' + data.models.length + ' 個推薦模型。' : '這組金鑰目前沒有可用的推薦模型。';
      showModelDetails();
    } catch (error) {
      if (revision === keyRevision) status.textContent = error.message || '無法載入模型清單。';
    } finally {
      button.disabled = false;
    }
  });
});
