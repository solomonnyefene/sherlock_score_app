import QueryConfig from '../config';
import SessionStorage from 'lib/session_storage';

function prepare (query) {
  const { valid, message } = validate(query);

  if (!valid) {
    return query.set({
      status: 'invalid',
      message
    }).now();
  }

  const { cached, response } = checkCache(query);

  if (cached) {
    return query.set({
      status: 'response',
      response
    }).now();
  }

  query.set('status', 'initialize').now();
}

function validate (query) {
  const { validator } = QueryConfig[query.type] || // eslint-disable-next-line no-console
    console.warn(`No query configuration found for "${query.type}"`) ||
    QueryConfig.default;

  return validator(query.toJS());
}

function checkCache (query) {
  const { cacheKey } = query.settings;
  const cached = false;

  if (!cacheKey) {
    return { cached };
  }

  const storage = SessionStorage.forKey(query.type);
  const response = storage.get(cacheKey);

  if (response) {
    return {
      cached: true,
      response
    };
  }

  return { cached };
}

export default prepare;
