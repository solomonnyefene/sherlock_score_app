import { reduce } from 'underscore';

export function mapKeys (obj, keyMapping) {
  return reduce(obj, (memo, value, key) => {
    key = keyMapping[key] || key;
    memo[key] = value;
    return memo;
  }, {});
}
