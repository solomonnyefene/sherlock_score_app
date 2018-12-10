import _ from 'underscore';
import {
  LAST, TODAY, YESTERDAY, MONTH, EXACTLY, MORE_THAN, LESS_THAN, RANGE, BEFORE, AFTER, ON, BETWEEN, EVER
} from 'models/period_types';

const SCORE_PERIODS = [
  LAST,
  TODAY,
  YESTERDAY,
  MONTH,
  EXACTLY,
  MORE_THAN,
  LESS_THAN,
  RANGE,
  EVER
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
    'group_trait',
    'score',
    'score_trend',
    'signed_up_at'
  ],
  listTypes: ['and']
};

export default {
  showMixin: function (options, mixin) {
    return !_.contains(options.hideMixins, mixin);
  },

  // option types
  DEFAULT: DEFAULT_OPTIONS,

  PEOPLE_SEARCH: _.defaults({
    listDateRangePicker: true,
    calculatedProperties: true,
    periods: SCORE_PERIODS
  }, DEFAULT_OPTIONS),

  GLOBAL_FILTER: _.defaults({
    periods: SCORE_PERIODS,
    filterTypes: [
      'event',
      'property',
      'group_trait',
      'signed_up_at'
    ],
  }, DEFAULT_OPTIONS),
};
