import { observable, computed, action, set } from 'mobx';
import { Model } from 'lib/stores';
import {
  find,
  omitBy,
  isNil,
  isInteger,
  isBoolean,
  isString,
  isEmpty
} from 'lodash';
import {
  DEFAULT_SCORE_FILTER_COMPARISON_MODE,
  DEFAULT_NUMERIC_COMPARISON_STRING,
  DEFAULT_COMPARISON_RANGE_MIN,
  DEFAULT_COMPARISON_RANGE_MAX
} from 'features/filters/constants/defaults';
import { NUMERIC_MODES } from 'features/filters/constants/comparison_modes';
import ScoresStore from 'features/score/stores/stores';

class Score extends Model {
  @observable
  negate = false;
  @observable
  compareTo = null;
  @observable
  comparisonMode = DEFAULT_SCORE_FILTER_COMPARISON_MODE;
  @observable
  comparisonString = DEFAULT_NUMERIC_COMPARISON_STRING;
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
      this.hasValidCompareTo &&
      this.hasValidComparisonMode &&
      this.hasValidComparisonString &&
      this.hasValidComparisonRange &&
      this.hasValidScoreId
    );
  }

  @computed
  get hasValidComparisonMode() {
    return !!find(NUMERIC_MODES, { key: this.comparisonMode });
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
    return find(NUMERIC_MODES, { key: this.comparisonMode });
  }

  @computed
  get hasValidNegate() {
    return isBoolean(this.negate);
  }

  @computed
  get hasValidCompareTo() {
    return (
      this.compareTo === null ||
      this.compareTo === 1 ||
      this.compareTo === 7 ||
      this.compareTo === 30
    );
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
      score_id: this.scoreId,
      compare_to: this.compareTo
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
      comparisonString: DEFAULT_NUMERIC_COMPARISON_STRING,
      comparisonRangeMin: DEFAULT_COMPARISON_RANGE_MIN,
      comparisonRangeMax: DEFAULT_COMPARISON_RANGE_MAX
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

export default Score;
