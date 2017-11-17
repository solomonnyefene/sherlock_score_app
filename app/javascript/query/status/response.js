import QueryConfig from '../config';

function response (query) {
  const { response, type } = query;
  const { formatter, resultsClass } = QueryConfig[type] || // eslint-disable-next-line no-console
    console.warn(`No query configuration found for "${type}"`) ||
    QueryConfig.default;

  const state = {
    status: 'complete',
    results: formatter(response.toJS())
  };

  query.set(state).now();
}

export default response;
