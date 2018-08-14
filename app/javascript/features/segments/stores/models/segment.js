import { computed, set, action } from 'mobx';
import PersistedModel from 'lib/stores/persisted_model';

class Segment extends PersistedModel {
  // @computed get isValid () {
  //   return false;
  // }

  // @computed get errorMessage () {
  //   if (!this.isValid) {
  //     return 'Segment model has no validation logic';
  //   }
  // }

  @action set (body) {
    set(this, body);
  }

  @action load () {
    return this.getAction().then(response => this.parse(response));
  }
}

export default Segment;
