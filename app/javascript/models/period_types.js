import moment from 'moment';

const now = moment().format('YYYY-MM-DD');

// Rolling Period Definitions
export const EXACTLY = {
  key: 'exactly',
  type: 'on',
  date: '-P2D',
  label: 'exactly',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago',
  tooltip: 'periodExactly'
};
export const MORE_THAN = {
  key: 'more_than',
  type: 'before',
  date: '-P2D',
  label: 'more than',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago',
  tooltip: 'periodMoreThan'
};
export const LESS_THAN = {
  key: 'less_than',
  type: 'after',
  date: '-P2D',
  label: 'less than',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago',
  tooltip: 'periodLessThan'
};
export const TODAY = {
  key: 'today',
  type: 'preset',
  preset: 'today',
  label: 'today',
  rolling: true,
  unit: '',
  units: '',
  suffix: '',
  tooltip: 'periodToday'
};
export const YESTERDAY = {
  key: 'yesterday',
  type: 'preset',
  preset: 'yesterday',
  label: 'yesterday',
  rolling: true,
  unit: '',
  units: '',
  suffix: '',
  tooltip: 'periodYesterday'
};
export const LAST = {
  key: 'last',
  type: 'preset',
  preset: 'last_7_days',
  label: 'last',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: '',
  tooltip: 'periodLastXDays'
};
export const LAST_60 = {
  key: 'last',
  type: 'preset',
  preset: 'last_60_days',
  label: 'last',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: '',
  tooltip: 'periodLastXDays'
};
export const FIRST = {
  key: 'first',
  type: 'preset',
  preset: 'first_60_days',
  label: 'first',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: '',
  tooltip: 'periodFirstXDays'
};
export const MONTH = {
  key: 'this_month_to_date',
  type: 'preset',
  preset: 'this_month_to_date',
  label: 'this month to date',
  rolling: true,
  unit: '',
  units: '',
  suffix: ''
};
export const RANGE = {
  key: 'range',
  type: 'between',
  date: '-P7D/-P1D',
  label: 'range',
  rolling: true,
  unit: 'day',
  units: 'days',
  suffix: 'ago' // "from now" supported by QAPI. UI constrained to "ago" per PMs
};

// Static Period Definitions
export const BEFORE = {
  key: 'before',
  type: 'before',
  date: now,
  label: 'before',
  rolling: false,
  unit: '',
  units: '',
  suffix: ''
};
export const AFTER = {
  key: 'after',
  type: 'after',
  date: now,
  label: 'after',
  rolling: false,
  unit: '',
  units: '',
  suffix: ''
};
export const ON = {
  key: 'on',
  type: 'on',
  date: now,
  label: 'on',
  rolling: false,
  unit: '',
  units: '',
  suffix: ''
};
export const BETWEEN = {
  key: 'between',
  type: 'between',
  date: `${now}/${now}`,
  label: 'between',
  rolling: false,
  unit: '',
  units: '',
  suffix: ''
};
export const EVER = {
  key: 'ever',
  type: 'preset',
  preset: 'ever',
  label: 'ever',
  rolling: false,
  unit: '',
  units: '',
  suffix: ''
};

// Definitions for use as options in Period Pickers throughout the app.
// Report-specific periods belong in views/filters_v2/filter_options
export const DYNAMIC = [EXACTLY, MORE_THAN, LESS_THAN, TODAY, YESTERDAY, LAST, MONTH, RANGE];
export const FIXED = [BEFORE, AFTER, ON, BETWEEN, EVER];
export const ALL = [...DYNAMIC, ...FIXED];
