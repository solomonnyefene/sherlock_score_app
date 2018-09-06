import { observable, computed, } from 'mobx';
import { find, omitBy, isUndefined, isNull, isInteger, isBoolean, } from 'lodash';
// import { EVENTS, } from 'constants/index';
import Property from './property';
import { FREQUENCIES, } from '../../constants';

class Event extends Property {
  @observable event;
  @observable frequencyOccurrence = 'at_least';
  @observable frequencyValue = 1;
  @observable withProperty = false;
  @observable firstEver = false;

  @computed get isValid() {
    return (
      this.hasValidEvent &&
      this.hasValidNegate &&
      this.hasValidFrequencyOccurrence &&
      this.hasValidFrequencyValue &&
      this.hasValidWithProperty &&
      this.hasValidFirstEver &&
      this.hasValidDateRange &&
      (this.withProperty ? super.getIsValid() : true)
    );
  }

  @computed get hasValidEvent() {
    // TODO: use event store
    // return !!find(EVENTS, { key: this.event, });
    return false
  }

  @computed get hasValidFrequencyOccurrence() {
    return !!find(FREQUENCIES, { key: this.frequencyOccurrence, });
  }

  @computed get hasValidFrequencyValue() {
    if (this.frequencyOccurrence === 'top_percent') {
      return (
        isInteger(this.frequencyValue) &&
        this.frequencyValue >= 0 &&
        this.frequencyValue <= 100
      );
    }

    return isInteger(this.frequencyValue) && this.frequencyValue >= 0;
  }

  @computed get hasValidWithProperty() {
    return isBoolean(this.withProperty);
  }

  @computed get hasValidFirstEver() {
    return isBoolean(this.firstEver);
  }

  @computed get errorMessages() {
    let errors = [];

    if (this.frequencyOccurrence === 'top_percent' && !this.hasValidFrequencyValue) {
      errors.push('Percentage must be between 1-100.');
    }

    if (this.frequencyOccurrence !== 'top_percent' && !this.hasValidFrequencyValue) {
      errors.push('Please provide a valid frequency value.');
    }

    if (this.withProperty) {
      errors = errors.concat(super.getErrorMessages());
    }

    if (!this.hasValidDateRange) {
      errors = errors.concat(this.dateRange.errorMessages);
    }

    return errors;
  }

  @computed get toObject() {
    const propertyJS = super.getObject();
    const eventJS = {
      negate: Boolean(this.negate),
      event: this.event,
      frequency_occurrence: this.frequencyOccurrence,
      frequency_value: this.frequencyValue,
      first_ever: this.firstEver,
      with_property: this.withProperty,
      date_range: this.dateRange.toObject,
    };
    const js = this.withProperty ? { ...eventJS, ...propertyJS, } : eventJS;

    return omitBy(js, value => isNull(value) || isUndefined(value));
  }
}

export default Event;
