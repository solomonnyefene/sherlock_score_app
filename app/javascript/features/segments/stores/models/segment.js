import { computed, set, action } from 'mobx';
import { isObject, isArray, isString, isEmpty } from 'lodash';
import PersistedModel from 'lib/stores/persisted_model';

const VALID_SCOPES = [
  'user',
  'account',
];

class Segment extends PersistedModel {
  @computed get isValid () {
    return (
      this.hasValidName &&
      this.hasValidScope &&
      this.hasValidFilterDefinition
    );
  }

  @computed get hasValidScope () {
    return isString(this.scope) && VALID_SCOPES.includes(this.scope);
  }

  @computed get hasValidName () {
    return isString(this.name) && !isEmpty(this.name);
  }

  // TODO: actual validation when filters are in MobX
  @computed get hasValidFilterDefinition () {
    return (
      isObject(this.filter_definition) &&
      this.filter_definition.type === 'and' &&
      isArray(this.filter_definition.operands) &&
      !!this.filter_definition.operands.length
    );
  }

  @computed get errorMessage () {
    if (!this.hasValidName) {
      return 'Name cannot be blank';
    }

    if (!this.hasValidScope) {
      return 'Please select a valid scope';
    }

    if (!this.hasValidFilterDefinition) {
      return 'This segment is missing conditions or has invalid conditions';
    }
  }

  @computed get isUpdating () {
    return this.status === 'enqueued' || this.status === 'in_progress';
  }

  @computed get hasCrashed () {
    return this.status === 'cancelled' || this.status === 'errored';
  }

  @action set (body) {
    set(this, body);
  }

  @action load () {
    return this.getAction().then(response => this.parse(response));
  }
}

export default Segment;
