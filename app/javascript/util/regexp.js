const REGEXP_OPERATORS = '^$.|?*+(){}[]\\';
const REGEXP_OPERATORS_REGEXP = new RegExp(
  `([\\${REGEXP_OPERATORS.split('').join('\\')}])`,
  'g'
);

export function escape(string) {
  return String(string).replace(REGEXP_OPERATORS_REGEXP, '\\$1');
}
