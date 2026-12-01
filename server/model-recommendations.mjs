import catalog from './data/model-catalog.json' with { type: 'json' };

export function recommendModels(provider, available) {
  const availableIds = new Set(available.map(model => model.id));
  return (catalog.providers[provider] ?? [])
    .filter(model => availableIds.has(model.id))
    .map(model => ({
      ...model,
      tierLabel: catalog.tiers[model.tier],
      verifiedOn: catalog.verifiedOn
    }));
}
