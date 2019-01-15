import { computed, observable, set, action, toJS } from 'mobx';
import { isString, isNull } from 'lodash';
import PersistedModel from 'lib/stores/persisted_model';

class Registrations extends PersistedModel {
  constructor(props) {
    super(props);
  };

  @computed get isValid () {
    return this.hasValidRole && this.hasValidCompanyName;
  }

  @computed get hasValidRole () {
    return isString(this.role) && !!this.role.length;
  }

  @computed get hasValidCompamyName () {
    return isString(this.companyName) && !!this.companyName.length;
  }

  @computed get errorMessage () {
    if (!this.hasValidRole) {
      return 'Role cannot be blank';
    }

    if (!this.hasValidCompanyName) {
      return 'Company name cannot be blank';
    }
  }

  @action set (body) {
    if (body.filter) {
      this.globalFilter = observable(Filter.parse(toJS(body.filter)));
    }

    if (isNull(body.filter)) {
      this.globalFilter = null;
    }

    set(this, body);
  }
}

export default Registrations;
