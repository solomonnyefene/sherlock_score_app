import { computed, set, action } from 'mobx';
import { isString } from 'lodash';
import PersistedModel from 'lib/stores/persisted_model';

class Registration extends PersistedModel {
  constructor(props) {
    super(props);
  }

  @computed
  get isValid() {
    return this.hasValidRole && this.hasValidCompanyName;
  }

  @computed
  get hasValidRole() {
    return isString(this.role) && !!this.role.length;
  }

  @computed
  get hasValidCompamyName() {
    return isString(this.companyName) && !!this.companyName.length;
  }

  @computed
  get errorMessage() {
    if (!this.hasValidRole) {
      return 'Role cannot be blank';
    }

    if (!this.hasValidCompanyName) {
      return 'Company name cannot be blank';
    }
  }

  @action
  set(body) {
    set(this, body);
  }
}

export default Registration;
