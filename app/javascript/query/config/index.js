import { mapObject, identity } from 'underscore';

const QUERY_CONFIGS = {
  default: {},
  people_count: {
    formatter: ({ data }) => ({ data })
  },
  people_search: {
    formatter: ({ data, metadata, pagination }) => ({ pagination, data, metadata })
  }
};

const defaultConfig = {
  settings: {
    pollInterval: 1000
  },
  options: {
    sort: 1,
    order: 'desc',
    limit: 20
  },
  validator: (/* queryRef.toJS */) => ({
    valid: true,
    message: undefined
  }),
  params: {},
  formatter: response => response // response.toJS
};

function extendQueryConfig (config) {
  return Object.assign({}, defaultConfig, config);
}

export default mapObject(QUERY_CONFIGS, config => extendQueryConfig(config));
