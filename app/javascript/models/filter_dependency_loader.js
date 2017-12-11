import $ from 'jquery';

export const loadFilterDependenciesForProduct = product => {
  return $.when(
    product.getEvents().load(),
    product.getProperties().load()
  ).then(() => {
    // need to load campaigns and messages after events/properties are loaded
    return $.when(
      product.getCampaigns().load(),
      product.getMessages().load()
    );
  }).then(() => product.getFilters().load());
};
