import { contains, isBoolean } from 'underscore';

export const OCCURRENCES = ['at_least', 'at_most', 'exactly'];

const parseValue = value => parseInt(value, 10);

const FrequencyMixin = {
  name: 'frequency',
  defaultAttributes: {
    frequencyValue: 1,
    frequencyOccurrence: 'at_least'
  },
  hasError: function () {
    const value = parseValue(this.get('frequencyValue'));

    if (isNaN(value)) {
      return 'must provide a numeric frequency';
    } else if (value < 1) {
      return 'frequency must be greater than 0';
    }
  },
  attributes: {
    frequencyValue: {
      set (value) {
        value = parseValue(value);

        if (!isNaN(value)) {
          this._attributes.frequencyValue = value;
        } else {
          this._attributes.frequencyValue = '';
        }
      }
    },
    frequencyOccurrence: {
      set (occurrence) {
        if (contains(OCCURRENCES, occurrence)) {
          this._attributes.frequencyOccurrence = occurrence;
        }
      }
    },
    firstEver: {
      set (boolean) {
        if (isBoolean(boolean) && boolean) {
          this._attributes.firstEver = boolean;
        }
      }
    }
  }
};

export default FrequencyMixin;
