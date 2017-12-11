import Period from 'models/period';

export const DEFAULT_DATE_RANGE = 'defaultDateRange';

const DateRangeMixin = {
  name: 'date_range',
  defaultAttributes: {
    dateRange (filter) {
      let json = filter.getOption(DEFAULT_DATE_RANGE);

      return Period.parse(json);
    }
  },
  parse (attrs) {
    attrs.dateRange = Period.parse(attrs.dateRange);
  },
  hasError () {
    const period = this.get('dateRange');

    if (!period.isValid()) {
      return period.validationError;
    }
  },
  attributes: {
    dateRange: {
      set (period) {
        if (period instanceof Period) {
          this._attributes.dateRange = period.clone();
          this.setOption(DEFAULT_DATE_RANGE, period.toJSON());
        }
      },
      serialize (hash) {
        if (this._attributes.dateRange) {
          hash.dateRange = this._attributes.dateRange.toJSON();
        }
      }
    }
  }
};

export default DateRangeMixin;
