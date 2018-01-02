export const SHARED_VALUE_FILTER_OPTIONS = [
  {
    key: 'any_value',
    name: 'with any value'
  },
  {
    key: 'empty',
    name: 'without a value'
  },
  {
    key: 'equals',
    name: 'equaling'
  }
];

export const STRING_ONLY_VALUE_FILTER_OPTIONS = [
  {
    key: 'contains',
    name: 'containing'
  },
  {
    key: 'begins_with',
    name: 'beginning with'
  },
  {
    key: 'ends_with',
    name: 'ending with'
  }
];

export const NUMBER_ONLY_VALUE_FILTER_OPTIONS = [
  {
    key: 'greater_than',
    name: 'greater than'
  },
  {
    key: 'less_than',
    name: 'less than'
  },
  {
    key: 'greater_than_or_equal_to',
    name: 'greater than or equal to'
  },
  {
    key: 'less_than_or_equal_to',
    name: 'less than or equal to'
  },
  {
    key: 'in_range',
    name: 'between'
  }
];

export const STRING_VALUE_FILTER_OPTIONS = [].concat(
  SHARED_VALUE_FILTER_OPTIONS,
  STRING_ONLY_VALUE_FILTER_OPTIONS
);

export const NUMBER_VALUE_FILTER_OPTIONS = [].concat(
  SHARED_VALUE_FILTER_OPTIONS,
  NUMBER_ONLY_VALUE_FILTER_OPTIONS
);

export const COMBINED_VALUE_FILTER_OPTIONS = [].concat(
  SHARED_VALUE_FILTER_OPTIONS,
  STRING_ONLY_VALUE_FILTER_OPTIONS,
  NUMBER_ONLY_VALUE_FILTER_OPTIONS
);
