import { mapObject, identity } from 'underscore';
import ScoreOverTime from './score_over_time';
import SegmentOverTime from './segment_over_time';

const QUERY_CONFIGS = {
  default: {},
  activity: {
    formatter: ({ data = [], metadata, pagination }) => {
      const results = (data[0] || {}).results || [];

      results.forEach((result, index) => result.index = index);

      return { pagination, metadata, data: results };
    }
  },
  people_count: {
    formatter: ({ data }) => ({ data })
  },
  people_search: {
    formatter: ({ data, metadata, pagination }) => ({ pagination, data, metadata })
  },
  segment_over_time: SegmentOverTime,
  score_over_time: ScoreOverTime,
  score_quantiles: {
    formatter: ({ data, metadata, pagination }) => ({ pagination, data, metadata })
  },
  score_counts: {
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
  var result = Object.assign({}, defaultConfig, config);
  // cache_max_age is one day unless otherwise specified
  result.options.cache_max_age = result.options.cache_max_age || 24 * 60 * 60;
  return result;
}

export default mapObject(QUERY_CONFIGS, config => extendQueryConfig(config));
