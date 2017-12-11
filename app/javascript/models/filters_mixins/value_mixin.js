import _ from 'underscore';

export const VALUE_COMPARISON_MODES = [
  'any_value',
  'empty',
  'contains',
  'equals',
  'begins_with',
  'ends_with',
  'in_range',
  'greater_than',
  'less_than',
  'greater_than_or_equal_to',
  'less_than_or_equal_to'
];

function valueNotEmpty (value) {
  if (_.isEmpty(value)) {
    return 'no comparison value provided';
  }
}

function isNumber (messagePrefix, value) {
  var tester = /^\s*([$+-]*(?:\d|\.\d)[0-9,.]*)$/,
      noValueError = valueNotEmpty(value);

  if (noValueError) {
    return noValueError;
  }

  if (!tester.test(value)) {
    return messagePrefix + ' value must be a number';
  }
}

export const MODE_VALIDATIONS = {
  in_range: function inRangeValidation () {
    var min = this.get('comparisonRangeMin'),
        max = this.get('comparisonRangeMax'),
        maxError,
        minError;

    if (!min && !max) {
      return 'no minimum and maximum values provided';
    }
    if (!min) {
      return 'no minimum value provided';
    }
    if (!max) {
      return 'no maximum value provided';
    }

    minError = isNumber('min', min);
    if (minError) {
      return minError;
    }

    maxError = isNumber('max', max);
    if (maxError) {
      return maxError;
    }
  },
  greater_than: _.partial(isNumber, 'greater than'),
  less_than: _.partial(isNumber, 'less than'),
  greater_than_or_equal_to: _.partial(isNumber, 'greater than or equal to'),
  less_than_or_equal_to: _.partial(isNumber, 'less than or equal to'),
  empty: _.noop,
  any_value: _.noop
};

const valueMixinEnabled = node => (
  !node.hasMixin('event_with_property') || !!node.get('withProperty')
);

const ValueMixin = {
  name: 'value',
  defaultAttributes: {
    comparisonMode: 'any_value'
  },
  parse: function (attrs) {
    /**
     * We cannot set a default value here other than "any_value", because the
     * omission of a comparison mode is interpreted as allowing all values
     **/
    if (!attrs.comparisonMode) {
      attrs.comparisonMode = 'any_value';
    }
  },
  hasError: function () {
    if (this.hasMixin('event_with_property') && !this.get('withProperty')) {
      return false;
    }

    var validation = MODE_VALIDATIONS[this.get('comparisonMode')] || valueNotEmpty;

    return validation.call(this, this.get('comparisonString'));
  },
  attributes: {
    comparisonMode: {
      enabled: valueMixinEnabled,
      set: function (value) {
        if (_.contains(VALUE_COMPARISON_MODES, value)) {
          this._attributes.comparisonMode = value;
        }
      }
    },
    comparisonString: {
      enabled: valueMixinEnabled
    },
    comparisonRangeMin: {
      enabled: valueMixinEnabled,
      serialize: function (hash) {
        const bound = this._attributes.comparisonRangeMin;

        if (bound) {
          hash.comparisonRangeMin = parseFloat(bound);
        }
      }
    },
    comparisonRangeMax: {
      enabled: valueMixinEnabled,
      serialize: function (hash) {
        const bound = this._attributes.comparisonRangeMax;

        if (bound) {
          hash.comparisonRangeMax = parseFloat(bound);
        }
      }
    }
  }
};

export default ValueMixin;
