const GREATER_THAN = {
  key: 'greater_than',
  label: 'greater than',
  comparisonString: true,
  comparisonRange: false,
};

const LESS_THAN = {
  key: 'less_than',
  label: 'less than',
  comparisonString: true,
  comparisonRange: false,
};

const TEXT_MODES = [
  {
    key: 'contains',
    label: 'containing',
    comparisonString: true,
    comparisonRange: false,
  },
  {
    key: 'begins_with',
    label: 'beginning with',
    comparisonString: true,
    comparisonRange: false,
  },
  {
    key: 'ends_with',
    label: 'ending with',
    comparisonString: true,
    comparisonRange: false,
  },
];

export const NUMERIC_MODES = [
  GREATER_THAN,
  LESS_THAN,
  {
    key: 'greater_than_or_equal_to',
    label: 'greater than or equal to',
    comparisonString: true,
    comparisonRange: false,
  },
  {
    key: 'less_than_or_equal_to',
    label: 'less than or equal to',
    comparisonString: true,
    comparisonRange: false,
  },
  {
    key: 'in_range',
    label: 'between',
    comparisonString: false,
    comparisonRange: true,
  },
];

const TEXT_AND_NUMERIC_MODES = [
  {
    key: 'any_value',
    label: 'with any value',
    comparisonString: false,
    comparisonRange: false,
  },
  {
    key: 'empty',
    label: 'with no value',
    comparisonString: false,
    comparisonRange: false,
  },
  {
    key: 'equals',
    label: 'equalling',
    comparisonString: true,
    comparisonRange: false,
  },
];

// preset
// after
// before
// between
// exactly
// on

const DATETIME_MODES = [
  {
    key: 'preset',
    label: 'preset value',
    comparisonString: false,
    comparisonRange: true,
  },
  {
    key: 'after',
    label: 'with value after',
    comparisonString: false,
    comparisonRange: true,
  },
  {
    key: 'before',
    label: 'with value before',
    comparisonString: false,
    comparisonRange: true,
  },
  {
    key: 'between',
    label: 'with values between',
    comparisonString: false,
    comparisonRange: true,
  },
  {
    key: 'exactly',
    label: 'with value exactly',
    comparisonString: false,
    comparisonRange: true,
  },
  {
    key: 'on',
    label: 'with value on',
    comparisonString: false,
    comparisonRange: true,
  },
];

export const TEXT_COMPARISON_MODES = [...TEXT_MODES, ...TEXT_AND_NUMERIC_MODES];

export const NUMERIC_COMPARISON_MODES = [
  ...NUMERIC_MODES,
  ...TEXT_AND_NUMERIC_MODES,
];

export const ALL_COMPARISON_MODES = [
  ...TEXT_MODES,
  ...NUMERIC_MODES,
  ...TEXT_AND_NUMERIC_MODES,
];

export const GROUPED_COMPARISON_MODES = [
  {
    label: 'Text and Numeric',
    options: TEXT_AND_NUMERIC_MODES.map(({ key, label }) => ({
      value: key,
      label,
    })),
  },
  {
    label: 'Text',
    options: TEXT_MODES.map(({ key, label }) => ({ value: key, label })),
  },
  {
    label: 'Numeric',
    options: NUMERIC_MODES.map(({ key, label }) => ({ value: key, label })),
  },
];

export const GROUPED_NUMERIC_COMPARISON_MODES = [
  {
    label: 'Text and Numeric',
    options: TEXT_AND_NUMERIC_MODES.map(({ key, label }) => ({
      value: key,
      label,
    })),
  },
  {
    label: 'Numeric',
    options: NUMERIC_MODES.map(({ key, label }) => ({ value: key, label })),
  },
];

export const ONLY_NUMERIC_COMPARISON_MODES = [
  {
    label: 'Numeric',
    options: NUMERIC_MODES.map(({ key, label }) => ({ value: key, label })),
  },
];
