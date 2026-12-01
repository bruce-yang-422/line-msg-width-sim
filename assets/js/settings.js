const messages = JSON.parse(document.documentElement.dataset.messages || '{}');
const lang = document.documentElement.lang || 'zh-Hant';

function t(key, values = {}) {
  return (messages[key] ?? key).replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
}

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
    const rates = price => t('rates', { input: money(price.input), output: money(price.output) });
    const scope = item.maxInputTokensAtRate
      ? t('rateScope', { tokens: item.maxInputTokensAtRate.toLocaleString(t('numberLocale')) })
      : '';
    const changes = (item.priceChanges ?? []).map(change => t('priceChange', { date: change.effectiveOn, rates: rates(change) })).join('');
    details.textContent = t('modelDetails', {
      description: item.description,
      released: item.releasedOn,
      rates: rates(item.price),
      scope,
      changes,
      verified: item.verifiedOn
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

  button.addEventListener('click', async () => {
    const revision = keyRevision;
    button.disabled = true;
    status.textContent = t('findingModels');
    try {
      const response = await fetch('/api/models?lang=' + encodeURIComponent(lang), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider: provider.value, key: key.value })
      });
      const data = await response.json();
      if (revision !== keyRevision) return;
      if (!response.ok) throw new Error(data.error);
      const previous = model.value;
      loadedModels = data.models;
      model.replaceChildren(new Option(t('chooseModel'), ''));
      for (const item of data.models) {
        const label = item.label === item.id ? item.id : item.label + ' · ' + item.id;
        model.add(new Option(t('modelOption', { tier: item.tierLabel, model: label }), item.id));
      }
      if (data.models.some(item => item.id === previous)) model.value = previous;
      else if (previous && savedOptions.some(option => option.value === previous)) {
        model.add(new Option(t('savedModelOption', { model: previous }), previous));
        model.value = previous;
      }
      status.textContent = data.models.length ? t('modelsLoaded', { count: data.models.length }) : t('noModels');
      showModelDetails();
    } catch (error) {
      if (revision === keyRevision) status.textContent = error.message || t('modelsLoadFailed');
    } finally {
      button.disabled = false;
    }
  });
});
