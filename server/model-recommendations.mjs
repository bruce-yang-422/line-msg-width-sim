import catalog from './data/model-catalog.json' with { type: 'json' };
import { localized } from './i18n.mjs';

export function recommendModels(provider, available, lang = 'zh-Hant') {
  const availableIds = new Set(available.map(model => model.id));
  return (catalog.providers[provider] ?? [])
    .filter(model => availableIds.has(model.id))
    .map(model => ({
      ...model,
      description: localized(model.description, lang),
      tierLabel: localized(catalog.tiers[model.tier], lang),
      verifiedOn: catalog.verifiedOn
    }));
}
