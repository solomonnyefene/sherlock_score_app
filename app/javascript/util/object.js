import { reduce } from 'underscore';
import { map, isArray, isObject, camelCase, fromPairs, toPairs } from 'lodash';

export function deepCamelizeKeys(value) {
  if (isArray(value)) {
    return map(value, deepCamelizeKeys);
  }

  if (isObject(value)) {
    const mapped = map(toPairs(value), ([k, v]) => [
      camelCase(k),
      deepCamelizeKeys(v)
    ]);
    return fromPairs(mapped);
  }

  return value;
}

export function mapKeys(obj, keyMapping) {
  return reduce(
    obj,
    (memo, value, key) => {
      key = keyMapping[key] || key;
      memo[key] = value;
      return memo;
    },
    {}
  );
}

deepCamelizeKeys;
