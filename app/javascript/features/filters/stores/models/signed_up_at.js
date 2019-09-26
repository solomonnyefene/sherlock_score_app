import { observable, computed, action, set } from 'mobx';
import { Model } from 'lib/stores';
import { omitBy, isNil, isInteger } from 'lodash';
import Period from 'features/date_picker/stores/models/period';
import { DEFAULT_DATE_RANGE } from '../../constants';

class SignedUpAt extends Model {
  @observable
  dateRange = new Period(null, DEFAULT_DATE_RANGE);
  @observable
  scoreId;

  constructor(props) {
    super(null, props);

    this.update(props);
  }

  @computed
  get requiresDateRange() {
    return true;
  }

  @computed
  get isValid() {
    return this.hasValidScoreId && this.hasValidDateRange;
  }

  @computed
  get hasValidScoreId() {
    return this.scoreId === null || isInteger(this.scoreId);
  }

  @computed
  get hasValidDateRange() {
    return this.dateRange.isValid;
  }

  @computed
  get errorMessages() {
    let errors = [];

    if (!this.hasValidScoreId) {
      errors.push('Please select a scoring profile.');
    }

    if (!this.hasValidDateRange) {
      errors = errors.concat(this.dateRange.errorMessages);
    }

    return [];
  }

  @computed
  get toObject() {
    const js = {
      date_range: this.dateRange.toObject,
      score_id: this.scoreId
    };

    return omitBy(js, isNil);
  }

  @action
  update = attributes => {
    const updatedAttributes = attributes;
    const { dateRange } = updatedAttributes || {};

    if (dateRange) {
      const js = dateRange instanceof Period ? dateRange.toObject : dateRange;

      updatedAttributes.dateRange = new Period(null, js);
    }

    set(this, updatedAttributes);
  };
}

export default SignedUpAt;
