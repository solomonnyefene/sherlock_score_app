import { observable, computed, action, set } from 'mobx';
import {
  find,
  omitBy,
  isNil,
  isInteger,
  isBoolean,
  isString,
  isEmpty
} from 'lodash';

import { Model } from 'lib/stores';
import {
  DEFAULT_FREQUENCY_COMPARISON_STRING,
  DEFAULT_ACTIVATION_FILTER_COMPARISON_MODE,
  DEFAULT_FREQUENCY_COMPARISON_RANGE_MIN,
  DEFAULT_FREQUENCY_COMPARISON_RANGE_MAX
} from 'features/filters/constants/defaults';
import { NUMERIC_COMPARISON_MODES } from 'features/filters/constants/comparison_modes';

class Frequency extends Model {
  @observable
  negate = false;
  @observable
  comparisonMode = DEFAULT_ACTIVATION_FILTER_COMPARISON_MODE;
  @observable
  comparisonString = DEFAULT_FREQUENCY_COMPARISON_STRING;
  @observable
  comparisonRangeMin;
  @observable
  comparisonRangeMax;
  @observable
  scoreId;

  constructor(props) {
    super(null, props);

    this.update(props);
  }

  @computed
  get requiresDateRange() {
    return false;
  }

  @computed
  get isValid() {
    return (
      this.hasValidNegate &&
      this.hasValidComparisonMode &&
      this.hasValidComparisonString &&
      this.hasValidComparisonRange &&
      this.hasValidScoreId
    );
  }

  @computed
  get hasValidComparisonMode() {
    return !!find(NUMERIC_COMPARISON_MODES, { key: this.comparisonMode });
  }

  @computed
  get hasValidComparisonString() {
    return (
      !this.requiresComparisonString ||
      (isString(this.comparisonString) &&
        !isEmpty(this.comparisonString) &&
        isInteger(parseInt(this.comparisonString, 10)))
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
  get comparisonModeDefinition() {
    return find(NUMERIC_COMPARISON_MODES, { key: this.comparisonMode });
  }

  @computed
  get hasValidNegate() {
    return isBoolean(this.negate);
  }

  @computed
  get hasValidScoreId() {
    return isInteger(this.scoreId);
  }

  @computed
  get errorMessages() {
    let errors = [];

    if (!this.hasValidScoreId) {
      errors.push('Please select a scoring profile.');
    }

    if (!this.hasValidComparisonMode) {
      errors.push('Please select a valid comparison mode.');
    }

    if (!(this.hasValidComparisonString && this.hasValidComparisonRange)) {
      errors.push('Please enter valid comparison values.');
    }

    return errors;
  }

  @computed
  get toObject() {
    const js = {
      negate: this.negate,
      comparison_mode: this.comparisonMode,
      score_id: this.scoreId
    };

    if (this.requiresComparisonString) {
      js.comparison_string = parseInt(this.comparisonString, 10);
    }

    if (this.requiresComparisonRange) {
      js.comparison_range_min = this.comparisonRangeMin;
      js.comparison_range_max = this.comparisonRangeMax;
    }

    return omitBy(js, isNil);
  }

  updateComparisonMode = comparisonMode => {
    this.update({
      comparisonMode,
      comparisonString: this.comparisonString,
      comparisonRangeMin: DEFAULT_FREQUENCY_COMPARISON_RANGE_MIN,
      comparisonRangeMax: DEFAULT_FREQUENCY_COMPARISON_RANGE_MAX
    });
  };

  @action
  update = attributes => {
    if (isInteger(attributes.comparisonString)) {
      attributes.comparisonString = `${attributes.comparisonString}`;
    }

    set(this, attributes);
  };
}

export default  Frequency;
