import { observable, computed, action, set } from 'mobx';
import { Model } from 'lib/stores';
import { omitBy, isNil, isInteger, isString, isEmpty, find } from 'lodash';
import {
  DEFAULT_NUMERIC_COMPARISON_MODE,
  DEFAULT_NUMERIC_COMPARISON_STRING,
  DEFAULT_COMPARISON_RANGE_MIN,
  DEFAULT_COMPARISON_RANGE_MAX,
  NUMERIC_COMPARISON_MODES,
} from '../../constants';

const VALID_AMBITS = ['total', 'active', 'active_user_percentage'];

class Count extends Model {
  @observable
  scoreId;
  @observable
  ambit = VALID_AMBITS[0];
  @observable
  comparisonMode = DEFAULT_NUMERIC_COMPARISON_MODE;
  @observable
  comparisonString = DEFAULT_NUMERIC_COMPARISON_STRING;
  @observable
  comparisonRangeMin = DEFAULT_COMPARISON_RANGE_MIN;
  @observable
  comparisonRangeMax = DEFAULT_COMPARISON_RANGE_MAX;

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
      this.hasValidScoreId &&
      this.hasValidAmbit &&
      this.hasValidComparisonMode &&
      this.hasValidComparisonString &&
      this.hasValidComparisonRange
    );
  }

  @computed
  get hasValidScoreId() {
    return isInteger(this.scoreId);
  }

  @computed
  get hasValidAmbit() {
    return VALID_AMBITS.includes(this.ambit);
  }

  @computed
  get hasValidComparisonMode() {
    return !!find(NUMERIC_COMPARISON_MODES, { key: this.comparisonMode });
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
  get comparisonModeDefinition() {
    return find(NUMERIC_COMPARISON_MODES, { key: this.comparisonMode });
  }

  @computed
  get errorMessages() {
    let errors = [];

    if (!this.hasValidScoreId) {
      errors.push('Please select a scoring profile.');
    }

    if (!this.hasValidAmbit) {
      errors.push(`Please select ${VALID_AMBITS.join(' or ')} users.`);
    }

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

    return [];
  }

  @computed
  get toObject() {
    const js = {
      score_id: this.scoreId,
      ambit: this.ambit,
      comparison_mode: this.comparisonMode,
    };

    if (this.requiresComparisonString) {
      js.comparison_string = this.comparisonString;
    }

    if (this.requiresComparisonRange) {
      js.comparison_range_min = this.comparisonRangeMin;
      js.comparison_range_max = this.comparisonRangeMax;
    }

    return omitBy(js, isNil);
  }

  @action
  update = (attributes) => {
    set(this, attributes);
  };

  @action
  updateComparisonMode = (comparisonMode) => {
    this.update({
      comparisonMode,
      comparisonString: DEFAULT_NUMERIC_COMPARISON_STRING,
      comparisonRangeMin: DEFAULT_COMPARISON_RANGE_MIN,
      comparisonRangeMax: DEFAULT_COMPARISON_RANGE_MAX,
    });
  };
}

export default Count;
