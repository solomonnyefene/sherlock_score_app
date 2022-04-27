import { observable, computed, action, set } from 'mobx';
import { Model } from 'lib/stores';
import Period from 'features/date_picker/stores/models/period';
import {
  find,
  omitBy,
  isNil,
  isEmpty,
  isString,
  isInteger,
  isBoolean,
} from 'lodash';
import {
  ALL_COMPARISON_MODES,
  DEFAULT_COMPARISON_MODE,
  DEFAULT_NUMERIC_COMPARISON_STRING,
  DEFAULT_TEXT_COMPARISON_STRING,
  DEFAULT_COMPARISON_RANGE_MIN,
  DEFAULT_COMPARISON_RANGE_MAX,
  NUMERIC_MODES,
  DEFAULT_DATE_RANGE,
} from '../../constants';
import traitsStore from 'features/traits/stores/traits';

class Property extends Model {
  @observable
  negate = false;
  @observable
  property;
  @observable
  comparisonMode = DEFAULT_COMPARISON_MODE;
  @observable
  comparisonString = DEFAULT_TEXT_COMPARISON_STRING;
  @observable
  comparisonRangeMin = DEFAULT_COMPARISON_RANGE_MIN;
  @observable
  comparisonRangeMax = DEFAULT_COMPARISON_RANGE_MAX;
  @observable
  dateRange = new Period(null, DEFAULT_DATE_RANGE);

  constructor(props) {
    super(null, props);

    this.update(props);
  }

  @computed
  get isValid() {
    return this.getIsValid();
  }

  // Uncomputed b/c inherited, see: https://github.com/mobxjs/mobx/issues/527
  getIsValid() {
    return (
      this.hasValidProperty &&
      this.hasValidNegate &&
      this.hasValidComparisonMode &&
      this.hasValidComparisonString &&
      this.hasValidComparisonRange
    );
  }

  @computed
  get hasValidProperty() {
    return (
      isString(this.property) && !!traitsStore.traits.findByName(this.property)
    );
  }

  @computed
  get dataType() {
    var trait = traitsStore.traits.findByName(this.property);
    return (trait && trait.data_type) || 'string';
  }

  @computed
  get hasValidNegate() {
    return isBoolean(this.negate);
  }

  @computed
  get hasValidComparisonMode() {
    return !!find(ALL_COMPARISON_MODES, { key: this.comparisonMode });
  }

  @computed
  get hasValidComparisonString() {
    return (
      !this.requiresComparisonString ||
      (isString(this.comparisonString) && !isEmpty(this.comparisonString))
    );
  }

  @computed
  get requiresComparisonString() {
    return this.comparisonModeDefinition.comparisonString;
  }

  @computed
  get requiresComparisonRange() {
    return this.comparisonModeDefinition.comparisonRange;
  }

  @computed
  get hasValidComparisonRangeMin() {
    return !this.requiresComparisonRange || isInteger(this.comparisonRangeMin);
  }

  @computed
  get hasValidComparisonRangeMax() {
    return !this.requiresComparisonRange || isInteger(this.comparisonRangeMax);
  }

  @computed
  get hasValidComparisonRange() {
    return (
      !this.requiresComparisonRange ||
      (this.hasValidComparisonRangeMin &&
        this.hasValidComparisonRangeMax &&
        this.comparisonRangeMin < this.comparisonRangeMax)
    );
  }

  @computed
  get requiresDateRange() {
    if (this.dataType === 'datetime') {
      return true;
    }
    return false;
  }

  @computed
  get errorMessages() {
    return this.getErrorMessages();
  }

  // Uncomputed b/c inherited, see: https://github.com/mobxjs/mobx/issues/527
  getErrorMessages() {
    const errors = [];

    if (!this.hasValidComparisonString) {
      errors.push('Please provide a comparison value.');
    }

    if (!this.hasValidComparisonRangeMin) {
      errors.push('Please provide a minimum value.');
    }

    if (!this.hasValidComparisonRangeMax) {
      errors.push('Please provide a maximum value.');
    }

    if (
      this.hasValidComparisonRangeMin &&
      this.hasValidComparisonRangeMax &&
      !this.hasValidComparisonRange
    ) {
      errors.push('Maximum value must be greater than mininum value.');
    }

    return errors;
  }

  @computed
  get toObject() {
    return this.getObject();
  }

  // Uncomputed b/c inherited, see: https://github.com/mobxjs/mobx/issues/527
  getObject() {
    const js = {
      negate: Boolean(this.negate),
      property: this.property,
      comparison_mode: this.comparisonMode,
    };

    if (this.requiresComparisonString) {
      js.comparison_string = this.comparisonString;
    }

    if (this.requiresComparisonRange) {
      js.comparison_range_min = this.comparisonRangeMin;
      js.comparison_range_max = this.comparisonRangeMax;
    }
    if (this.requiresDateRange) {
      js.date_range = this.dateRange;
    }

    return omitBy(js, isNil);
  }

  @computed
  get comparisonModeDefinition() {
    return find(ALL_COMPARISON_MODES, { key: this.comparisonMode });
  }

  @action
  update = (attributes) => {
    if (attributes === 'datetime') {
      set(this, attributes);
    } else {
      const updatedAttributes = attributes;
      const { dateRange } = updatedAttributes || {};

      if (dateRange) {
        const js = dateRange instanceof Period ? dateRange.toObject : dateRange;

        updatedAttributes.dateRange = new Period(null, js);
      }

      set(this, updatedAttributes);
    }
  };
  updateDateRange = () => {
    this.update({ data_type: 'datetime' });
  };

  @action
  updateComparisonMode = (comparisonMode) => {
    const comparisonString = find(NUMERIC_MODES, { key: comparisonMode })
      ? DEFAULT_NUMERIC_COMPARISON_STRING
      : DEFAULT_TEXT_COMPARISON_STRING;

    this.update({
      comparisonMode,
      comparisonString,
      comparisonRangeMin: DEFAULT_COMPARISON_RANGE_MIN,
      comparisonRangeMax: DEFAULT_COMPARISON_RANGE_MAX,
    });
  };
}

export default Property;
