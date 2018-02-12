import { contains, find, isFinite } from 'underscore';
import { Model } from 'backbone';
import moment from 'moment';
import { ALL, LAST, FIRST } from 'models/period_types';
import { date, pluralize, humanize, titleize, dateRange } from 'util/format';
import { mapKeys } from 'util/object';

const VALID_TYPE = ['after', 'before', 'between', 'on', 'last', 'first', 'preset'];
const VALID_PRESET = ['ever', 'today', 'yesterday', 'this_month_to_date'];
const DURATION = /^-P(\d+)D(\/-P\d+D)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const LAST_X_DAYS = /^last_(\d+)_days$/i;
const FIRST_X_DAYS = /^first_(\d+)_days$/i;
const LEGACY_MAPPINGS = {
  any_time: { type: 'preset', preset: 'ever' },
  today: { type: 'preset', preset: 'today' },
  yesterday: { type: 'preset', preset: 'yesterday' },
  this_month_to_date: { type: 'preset', preset: 'this_month_to_date' },
  last_7_days: { type: 'preset', preset: 'last_7_days' },
  last_30_days: { type: 'preset', preset: 'last_30_days' },
  last_60_days: { type: 'preset', preset: 'last_60_days' },
  last_90_days: { type: 'preset', preset: 'last_90_days' },
  custom: { type: 'between' },
  last_month: { type: 'preset', preset: 'last_month' },
  last_month_to_date: { type: 'preset', preset: 'last_month_to_date' },
  last_quarter: { type: 'preset', preset: 'last_quarter' },
  last_quarter_to_date: { type: 'preset', preset: 'last_quarter_to_date' },
  this_quarter_to_date: { type: 'preset', preset: 'this_quarter_to_date' }
};
const LEGACY_KEYS = {
  date_range_id: 'dateRangeId',
  start_date: 'startDate',
  end_date: 'endDate'
};
const DEPRECATED_PRESETS = [
  'last_month',
  'last_month_to_date',
  'last_quarter',
  'last_quarter_to_date',
  'this_quarter_to_date'
];

/**
 *  There are four different types of periods:
 *    - Presets: these are options that we define for the user ahead of time, e.g.
 *      "today", "ever", etc.  They may be rolling ("today") or static ("ever").
 *    - Durations: these are options that specify rolling periods from a certain
 *      number of days ago, e.g. "before 3 days ago".  We represent durations
 *      in ISO 8601 duration format, e.g. "before P3D" is before a period of 3
 *      days ago.
 *    - Static: these are options that have a single static ISO 8601 date, e.g.
 *      "before 2017-01-15".
 *    - Intervals: the between option allows a user to specify a start and end
 *      date, which we encode in ISO 8601 interval format, e.g. "between
 *      2017-01-01/2017-01-15".
 *
 *   When communicating with the server, the JSON used for each is:
 *     - Presets:   { type: 'preset', preset: 'today' }
 *     - Durations: { type: 'before', date: 'P2D' }
 *     - Static:    { type: 'before', date: '2017-01-15' }
 *     - Intervals: { type: 'between', date: '2017-01-01/2017-01-15' }
 **/
const Period = Model.extend({

  // Methods common to all periods

  getType () {
    return this.get('type');
  },

  isRolling () {
    return this.hasDuration() || (this.isPreset() && this.getPreset() !== 'ever');
  },

  getDefinition () {
    if (this.isLastXDays()) {
      return LAST;
    }

    if (this.isFirstXDays()) {
      return FIRST;
    }

    return find(ALL, ({ type, rolling, preset }) => (
      type === this.getType() &&
      rolling === this.isRolling() &&
      preset === this.getPreset()
    ));
  },

  humanize () {
    if (this.isPreset() && !this.isLastXDays() && !this.isFirstXDays()) {
      return humanize(this.getPreset());
    }
    const { label, unit, units, suffix } = this.getDefinition() || {};
    const date = this.humanizeDate();
    const unitLabel = pluralize(date, unit, units);

    return `${label} ${date} ${unitLabel} ${suffix}`.trim();
  },

  humanizeDate () {
    if (this.isInterval() && this.hasDuration()) {
      const [start, end] = this.getIntervalAsDays();

      return `from ${end}-${start}`;
    }

    if (this.isInterval() && !this.hasDuration()) {
      return dateRange(...this.getInterval());
    }

    if (this.isLastXDays()) {
      return this.getLastXDays();
    }

    if (this.isFirstXDays()) {
      return this.getFirstXDays();
    }

    if (this.hasDuration()) {
      return this.toDays();
    }

    return date(this.getDate());
  },

  // Methods for presets

  isPreset () {
    return this.getType() === 'preset';
  },

  getPreset () {
    return this.get('preset');
  },

  // Methods for static periods

  getDate () {
    return this.get('date');
  },

  setDate (date) {
    this.set({ date });
  },

  // Methods for durations

  hasDuration () {
    return DURATION.test(this.getDate());
  },

  toDays () {
    if (this.hasDuration()) {
      const numberOfDays = this.getDate().match(DURATION)[1];

      return parseInt(numberOfDays, 10);
    }
  },

  // Methods for interval periods

  isInterval () {
    return this.getType() === 'between';
  },

  getInterval () {
    const interval = this.getDate() || '/';

    return interval.split('/');
  },

  setInterval (newInterval) {
    const [currentStart, currentEnd] = this.getInterval();
    const { start = currentStart, end = currentEnd } = newInterval;

    this.setDate(`${start}/${end}`);
  },

  getIntervalAsDays () {
    if (this.hasDuration() && this.isInterval()) {
      return this.getInterval().map(duration => {
        const numberOfDays = duration.match(DURATION)[1];

        return parseInt(numberOfDays, 10);
      });
    }
  },

  // Methods for last x days

  isLastXDays () {
    return this.isPreset() && LAST_X_DAYS.test(this.getPreset());
  },

  getLastXDays () {
    if (!this.isLastXDays()) {
      return 0;
    }

    const preset = this.getPreset() || '';
    const numberOfDays = preset.match(LAST_X_DAYS)[1];

    return parseInt(numberOfDays, 10);
  },

  setLastXDays (numberOfDays) {
    const x = parseInt(numberOfDays, 10);

    this.set('preset', `last_${x}_days`);
  },

  isFirstXDays () {
    return this.isPreset() && FIRST_X_DAYS.test(this.getPreset());
  },

  getFirstXDays () {
    if (!this.isFirstXDays()) {
      return 0;
    }

    const preset = this.getPreset() || '';
    const numberOfDays = preset.match(FIRST_X_DAYS)[1];

    return parseInt(numberOfDays, 10);
  },

  setFirstXDays (numberOfDays) {
    const x = parseInt(numberOfDays, 10);

    this.set('preset', `first_${x}_days`);
  },

  isEver () {
    return this.isPreset() && this.getPreset() === 'ever';
  },

  toDates (startDay = null, endDay = null) {
    const dates = [];

    if (this.isLastXDays()) {
      const daysAgo = this.getLastXDays();

      dates.push(moment().subtract(daysAgo, 'days').startOf('day'));
      dates.push(moment().endOf('day'));

      return dates;
    }

    if (this.isFirstXDays()) {
      const daysAfter = this.getFirstXDays();

      dates.push(moment(startDay).startOf('day'));
      dates.push(moment(startDay).add(daysAfter, 'days').endOf('day'));

      return dates;
    }

    if (this.isEver()) {
      dates.push(moment(startDay).startOf('day'));
      dates.push(moment(endDay).endOf('day'));

      return dates;
    }

    return 'toDates not supported for this period';
  },
  // General Backbone methods

  validate ({ type, preset, date }) {
    const isPreset = type === 'preset';
    const isInterval = type === 'between';

    if (!contains(VALID_TYPE, type)) {
      return 'Please select a date range';
    }

    if (isPreset && contains(DEPRECATED_PRESETS, preset)) {
      const selection = titleize(humanize(preset));

      return `${selection} is no longer supported`;
    }

    if (isPreset && !contains(VALID_PRESET, preset) && !this.isLastXDays()) {
      return 'Please select a date range';
    }

    if (!isPreset) {
      if (!date) {
        return 'Please provide a valid date';
      }

      if (!isInterval && !(DATE.test(date) || DURATION.test(date))) {
        return 'Please provide a valid date';
      }
    }

    if (isInterval) {
      const [startDate, endDate] = date.split('/');
      const isDuration = DURATION.test(startDate);

      if (!startDate || !endDate) {
        return 'Please provide a valid date';
      }

      if (isDuration) {
        if (!DURATION.test(endDate)) {
          return 'Please provide a valid end date';
        }

        const startDaysAgo = parseInt(startDate.match(DURATION)[1], 10);
        const endDaysAgo = parseInt(endDate.match(DURATION)[1], 10);

        if (startDaysAgo <= endDaysAgo) {
          return 'Start date must precede end date';
        }
      }

      if (!isDuration) {
        if (!DATE.test(startDate) || !DATE.test(endDate)) {
          return 'Please provide a valid date';
        }

        if (moment(startDate, 'YYYY-MM-DD') >= moment(endDate, 'YYYY-MM-DD')) {
          return 'Start date must precede end date';
        }
      }
    }
  },

  toJSON () {
    if (this.isPreset()) {
      return {
        type: this.getType(),
        preset: this.getPreset()
      };
    }

    return {
      type: this.getType(),
      date: this.getDate()
    };
  }
}, {
  parse (json = {}) {
    if (typeof json === 'string') {
      json = { dateRangeId: json };
    }

    const { dateRangeId, startDate = '', endDate = '', type, preset, date } = mapKeys(json, LEGACY_KEYS);
    const attrs = LEGACY_MAPPINGS[dateRangeId] || LEGACY_MAPPINGS.yesterday;

    if (type) {
      return new this({ type, preset, date });
    }

    if (dateRangeId === 'custom') {
      attrs.date = `${startDate}/${endDate}`;
    }

    return new this(attrs);
  },

  between (start, end) {
    const period = new Period({ type: 'between' });
    period.setInterval({ start, end });
    return period;
  },

  lastXDays (num) {
    if (isFinite(num) && num >= 0) {
      return new this({ type: 'preset', preset: `last_${num}_days` });
    }
  },

  ever () {
    return { type: 'preset', preset: 'ever' };
  }
});

export default Period;
