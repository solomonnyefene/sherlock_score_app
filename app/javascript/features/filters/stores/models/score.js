import { observable, computed, action, set, } from 'mobx';
import { Model, } from 'lib/stores';
import { find, omitBy, isUndefined, isNull, isInteger, isBoolean, } from 'lodash';
import {
  DEFAULT_SCORE_FILTER_COMPARISON_MODE, DEFAULT_SCORE_FILTER_COMPARISON_STRING,
  DEFAULT_COMPARISON_RANGE_MIN, DEFAULT_COMPARISON_RANGE_MAX,
} from 'features/filters/constants/defaults';
import { NUMERIC_MODES } from 'features/filters/constants/comparison_modes';
import ScoresStore from 'features/score/stores/stores';

class Score extends Model {
  @observable negate = false;
  @observable comparisonMode = DEFAULT_SCORE_FILTER_COMPARISON_MODE;
  @observable comparisonString = DEFAULT_SCORE_FILTER_COMPARISON_STRING;
  @observable comparisonRangeMin;
  @observable comparisonRangeMax;
  @observable scoreId;

  constructor (props) {
    super(null, props);

    this.update(props);
  }

  @computed get requiresDateRange () {
    return false;
  }

  @computed get isValid () {
    return (
      this.hasValidNegate &&
      this.hasValidComparisonMode &&
      (this.hasValidComparisonString || this.hasValidComparisonRange) &&
      this.hasValidScoreId
    );
  }

  @computed get requiresComparisonRange () {
    return this.comparisonMode === 'in_range';
  }

  @computed get requiresComparisonString () {
    return !this.requiresComparisonRange;
  }

  @computed get hasValidComparisonMode () {
    return !!find(NUMERIC_MODES, { key: this.comparisonMode });
  }

  @computed get hasValidComparisonString () {
    return this.requiresComparisonString && isInteger(this.comparisonString);
  }

  @computed get hasValidComparisonRange () {
    return (
      this.requiresComparisonRange &&
      isInteger(this.comparisonRangeMin) &&
      isInteger(this.comparisonRangeMax) &&
      this.comparisonRangeMin < this.comparisonRangeMax
    );
  }

  @computed get hasValidNegate () {
    return isBoolean(this.negate);
  }

  @computed get hasValidScoreId () {
    return isInteger(this.scoreId);
  }

  @computed get errorMessages () {
    let errors = [];

    if (!this.hasValidScoreId) {
      errors.push('Please select a scoring profile.');
    }

    if (!this.hasValidComparisonMode) {
      errors.push('Please select a valid comparison mode.');
    }

    if (!this.hasValidComparisonString && !this.hasValidComparisonRange) {
      errors.push('Please enter valid comparison values.');
    }

    return errors;
  }

  @computed get toObject () {
    const js = {
      negate: this.negate,
      comparison_mode: this.comparisonMode,
      score_id: this.scoreId,
    };

    if (this.requiresComparisonString) {
      js.comparison_string = this.comparisonString;
    }

    if (this.requiresComparisonRange) {
      js.comparison_range_min = this.comparisonRangeMin;
      js.comparison_range_max = this.comparisonRangeMax;
    }

    return omitBy(js, value => isNull(value) || isUndefined(value));
  }

  updateComparisonMode = comparisonMode => {
    if (comparisonMode === 'in_range') {
      this.update({
        comparisonMode,
        comparisonRangeMin: DEFAULT_COMPARISON_RANGE_MIN,
        comparisonRangeMax: DEFAULT_COMPARISON_RANGE_MAX,
      });
    } else {
      this.update({
        comparisonMode,
        comparisonString: DEFAULT_SCORE_FILTER_COMPARISON_STRING,
      });
    }
  };

  @action update = (attributes) => {
    set(this, attributes);
  };
}

export default Score;
