import moment from 'moment';

const now = moment().format('YYYY-MM-DD');
const yesterday = moment().subtract(1, 'day').format('YYYY-MM-DD');

// Rolling Period Definitions
export const LAST = {
  key: 'last',
  value: 'last',
  type: 'preset',
  preset: 'last_7_days',
  label: 'last',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: '',
  definition: 'dynamic',
  comparisonString: false,
  comparisonRange: true,
};
export const TODAY = {
  key: 'today',
  value: 'today',
  type: 'preset',
  preset: 'today',
  label: 'today',
  rolling: true,
  unit: '',
  units: '',
  suffix: '',
  definition: 'dynamic',
};
export const YESTERDAY = {
  key: 'yesterday',
  value: 'yesterday',
  type: 'preset',
  preset: 'yesterday',
  label: 'yesterday',
  rolling: true,
  unit: '',
  units: '',
  suffix: '',
  definition: 'dynamic',
};
export const THIS_MONTH_TO_DATE = {
  key: 'this_month_to_date',
  value: 'this_month_to_date',
  type: 'preset',
  preset: 'this_month_to_date',
  label: 'month to date',
  rolling: true,
  unit: '',
  units: '',
  suffix: '',
  definition: 'dynamic',
};
export const MORE_THAN = {
  key: 'more_than',
  value: 'more_than',
  type: 'before',
  date: '-P2D',
  label: 'more than',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago',
  definition: 'dynamic',
};
export const LESS_THAN = {
  key: 'less_than',
  value: 'less_than',
  type: 'after',
  date: '-P2D',
  label: 'less than',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago',
  definition: 'dynamic',
};
export const RANGE = {
  key: 'range',
  value: 'range',
  type: 'between',
  date: '-P7D/-P1D',
  label: 'between',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago',
  definition: 'dynamic',
};
export const SCORE_LOOKBACK = {
  key: 'score_lookback',
  value: 'score_lookback',
  type: 'preset',
  preset: 'score_lookback',
  label: 'within scoring period',
  rolling: true,
  unit: '',
  units: '',
  suffix: '',
  definition: 'dynamic',
};
export const EXACTLY = {
  key: 'exactly',
  value: 'exactly',
  type: 'on',
  date: '-P2D',
  label: 'exactly',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago',
  definition: 'dynamic',
};
export const WITHIN_UPCOMING = {
  key: 'upcoming_x_days',
  value: 'upcoming_x_days',
  type: 'preset',
  preset: 'upcoming_x_days',
  label: 'within upcoming',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: '',
  definition: 'dynamic',
  comparisonString: false,
  comparisonRange: true,
};

// Static Period Definitions
export const AFTER = {
  key: 'after',
  value: 'after',
  type: 'after',
  date: now,
  label: 'after',
  rolling: false,
  unit: '',
  units: '',
  suffix: '',
  definition: 'static',
};
export const ON = {
  key: 'on',
  value: 'on',
  type: 'on',
  date: now,
  label: 'on',
  rolling: false,
  unit: '',
  units: '',
  suffix: '',
  definition: 'static',
};
export const BETWEEN = {
  key: 'between',
  value: 'between',
  type: 'between',
  date: `${yesterday}/${now}`,
  label: 'between',
  rolling: false,
  unit: '',
  units: '',
  suffix: '',
  definition: 'static',
};
export const EVER = {
  key: 'ever',
  value: 'ever',
  type: 'preset',
  preset: 'ever',
  label: 'ever',
  rolling: false,
  unit: '',
  units: '',
  suffix: '',
  definition: 'static',
};

// Definitions for use as options in Period Pickers throughout the app.
export const DYNAMIC = [
  EXACTLY,
  LAST,
  TODAY,
  YESTERDAY,
  THIS_MONTH_TO_DATE,
  MORE_THAN,
  LESS_THAN,
  WITHIN_UPCOMING,
  RANGE,
  SCORE_LOOKBACK,
];
export const FIXED = [AFTER, ON, BETWEEN, EVER];
export const ALL = [...DYNAMIC, ...FIXED];
