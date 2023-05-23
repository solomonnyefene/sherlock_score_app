import { observable, computed, action, set } from 'mobx';
import { Model } from 'lib/stores';
import { toInteger, find, omitBy, isNil } from 'lodash';
import moment from 'moment';
import { ALL, LAST, WITHIN_UPCOMING } from '../../constants';

const VALID_TYPES = ['preset', 'between', 'before', 'after', 'on'];
const VALID_PRESETS = [
  'today',
  'yesterday',
  'this_month_to_date',
  'ever',
  'score_lookback'
];

const DURATION = /^-P(\d+)D(\/-P\d+D)?$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

const LAST_X_DAYS = /^last_(\d+)_days$/i;
const UPCOMING_X_DAYS = /^upcoming_(\d+)_days$/i;


/**
 *  There are four different types of periods:
 *    - Presets: these are options that we define for the user ahead of time, e.g.
 *      "yesterday", "ever", etc.  They may be rolling ("yesterday") or static
 *      ("ever").
 *    - Durations: these are options that specify rolling periods from a certain
 *      number of days ago, e.g. "before 3 days ago".  We represent durations
 *      in ISO 8601 duration format, e.g. "-P3D" specifies 3 days ago.
 *    - Static: these are options that have a single static ISO 8601 date, e.g.
 *      "after 2017-01-15".
 *    - Intervals: the "between" type allows a user to specify a start and end
 *      date, which we encode in ISO 8601 interval format, e.g. "between
 *      2017-01-01/2017-01-15" or "between -P5D/-P3D".
 *
 *  The JSON representation for each is:
 *    - Presets:   { type: 'preset', preset: 'yesterday' }
 *    - Durations: { type: 'after', date: '-P2D' }
 *    - Static:    { type: 'after', date: '2017-01-15' }
 *    - Intervals: { type: 'between', date: '2017-01-01/2017-01-15' }
 */
class Period extends Model {
  @observable
  type;
  @observable
  date;
  @observable
  preset;

  @computed
  get isValid() {
    return this.hasValidType && this.hasValidPreset && this.hasValidDate;
  }

  @computed
  get hasValidType() {
    return VALID_TYPES.includes(this.type);
  }

  @computed
  get hasValidPreset() {
    return (
      !this.isPreset ||
      VALID_PRESETS.includes(this.preset) ||
      (LAST_X_DAYS.test(this.preset) && this.lastXDays > 0)
    );
  }

  @computed
  get hasValidDate() {
    if (this.isInterval) {
      return this.hasValidInterval;
    }

    return (
      this.isPreset ||
      this.hasISO8601Date ||
      (this.hasISO8601Duration && toInteger(this.date.match(DURATION)[1]) > 0)
    );
  }

  @computed
  get hasISO8601Date() {
    return DATE.test(this.date);
  }

  @computed
  get hasISO8601Duration() {
    return DURATION.test(this.date);
  }

  @computed
  get hasValidInterval() {
    return this.hasValidDurationInterval || this.hasValidDateInterval;
  }

  @computed
  get hasValidDateInterval() {
    const [startDate, endDate] = this.date.split('/');

    return (
      DATE.test(startDate) &&
      DATE.test(endDate) &&
      moment(startDate, 'YYYY-MM-DD') < moment(endDate, 'YYYY-MM-DD')
    );
  }

  @computed
  get hasValidDurationInterval() {
    const [startDate, endDate] = this.date.split('/');

    return (
      DURATION.test(startDate) &&
      DURATION.test(endDate) &&
      toInteger(startDate.match(DURATION)[1]) >
        toInteger(endDate.match(DURATION)[1]) &&
      toInteger(endDate.match(DURATION)[1]) > 0 &&
      toInteger(startDate.match(DURATION)[1]) > 1
    );
  }

  @computed
  get errorMessages() {
    const errors = [];

    if (this.isInterval && !this.hasValidInterval) {
      errors.push('Start date must be less than end date.');
    }

    if (!this.isInterval && !this.isValid) {
      errors.push('Invalid date range.');
    }

    return errors;
  }

  @computed
  get isRolling() {
    return this.hasDuration || (this.isPreset && this.preset !== 'ever');
  }

  @computed
  get definition() {
    if (this.isLastXDays) {
      return LAST;
    }
    if (this.isUpcomingXDays) {
      return WITHIN_UPCOMING;
    }

    const criteria = {
      type: this.type,
      rolling: this.isRolling,
      preset: this.preset
    };

    return find(ALL, omitBy(criteria, isNil));
  }

  // Methods for presets

  @computed
  get isPreset() {
    return this.type === 'preset';
  }

  @computed
  get isEver() {
    return this.isPreset && this.preset === 'ever';
  }

  // Methods for durations

  @computed
  get hasDuration() {
    return DURATION.test(this.date);
  }

  @computed
  get toDays() {
    if (this.hasDuration) {
      return toInteger(this.date.match(DURATION)[1]);
    }

    return undefined;
  }

  // Methods for intervals

  @computed
  get isInterval() {
    return this.type === 'between';
  }

  @computed
  get interval() {
    const interval = this.date || '/';

    return interval.split('/');
  }

  @computed
  get intervalAsDays() {
    if (this.hasDuration && this.isInterval) {
      return this.interval.map(duration =>
        toInteger(duration.match(DURATION)[1])
      );
    }
    return undefined;
  }

  // Methods for last x days

  @computed
  get isLastXDays() {
    return this.isPreset && LAST_X_DAYS.test(this.preset);
  }

  @computed
  get lastXDays() {
    if (!this.isLastXDays) {
      return 0;
    }

    return toInteger((this.preset || '').match(LAST_X_DAYS)[1]);
  }



  @computed
  get isUpcomingXDays() {
    return this.isPreset && UPCOMING_X_DAYS.test(this.preset);
  }

  @computed
  get upcomingXDays() {
    if (!this.isUpcomingXDays) {
      return 0;
    }

    return toInteger((this.preset || '').match(UPCOMING_X_DAYS)[1]);
  }


  @computed
  get toObject() {
    const js = { type: this.type };

    if (this.isPreset) {
      return { ...js, preset: this.preset };
    }

    return { ...js, date: this.date };
  }

  // Methods for updating

  @action
  updatePeriod = (period, attributes) => {
    set(period, attributes);
  };

  @action
  update = attributes => {
    set(this, attributes);
  };

  @action
  setLastXDays = numberOfDays => {
    this.preset = `last_${toInteger(numberOfDays)}_days`;
  };

  @action
  setUpcomingXDays = numberOfDays => {
    this.preset = `upcoming_${toInteger(numberOfDays)}_days`;
  };


  @action
  setInterval = newInterval => {
    const [currentStart, currentEnd] = this.interval;
    const { start = currentStart, end = currentEnd } = newInterval || {};

    this.date = `${start}/${end}`;
  };
}

export default Period;
