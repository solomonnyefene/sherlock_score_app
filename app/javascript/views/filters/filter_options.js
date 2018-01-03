import _ from 'underscore';
import {
  MORE_THAN, LESS_THAN, TODAY, YESTERDAY, LAST, MONTH, RANGE, FIXED
} from 'models/period_types';

const ANALYZE_PERIODS = [
  LAST,
  TODAY,
  YESTERDAY,
  MONTH,
  MORE_THAN,
  LESS_THAN,
  RANGE,
  ...FIXED
];

const DEFAULT_OPTIONS = {
  delete: true,
  negation: true,
  nesting: true,
  allowOperatorChange: false,
  calculatedProperties: false,
  listDateRangePicker: false,
  globalDateRange: false,
  preventFutureDates: true,
  filterTypes: [
    'event',
    'property',
    'first_value',
    'current_value',
    'population',
    'message_delivered',
    'message_received',
    'message_opened',
    'message_clicked',
    'message_bounce',
    'message_dropped',
    'message_converted'
  ],
  listTypes: [
    'or',
    'and',
    'then'
  ]
};

export default {
  showMixin: function (options, mixin) {
    return !_.contains(options.hideMixins, mixin);
  },

  // option types
  DEFAULT: DEFAULT_OPTIONS,

  GLOBAL_FILTER: _.defaults({
    channels: true,
    periods: ANALYZE_PERIODS
  }, DEFAULT_OPTIONS),

  GLOBAL_FILTER_FUNNEL: _.defaults({
    allowOperatorChange: true,
    channels: true,
    globalDateRange: true,
    filterTypes: [
      'event',
      'property'
    ],
    hideMixins: ['date_range'],
    periods: ANALYZE_PERIODS
  }, DEFAULT_OPTIONS),

  PEOPLE_SEARCH: _.defaults({
    listDateRangePicker: true,
    calculatedProperties: true,
    periods: ANALYZE_PERIODS
  }, DEFAULT_OPTIONS),

  PEOPLE_SEARCH_FUNNEL: _.defaults({
    allowOperatorChange: true,
    calculatedProperties: true,
    globalDateRange: true,
    filterTypes: [
      'event',
      'property'
    ],
    hideMixins: ['date_range'],
    periods: ANALYZE_PERIODS
  }, DEFAULT_OPTIONS),

  PEOPLE_SEARCH_CALCULATION_SUBJECT: _.defaults({
    nesting: false,
    calculatedProperties: true,
    hideMixins: ['frequency', 'value', 'first_ever'],
    periods: ANALYZE_PERIODS
  }, DEFAULT_OPTIONS)
};
