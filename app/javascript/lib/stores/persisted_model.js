import { action, observable, set } from 'mobx';
import Model from './model';

class PersistedModel extends Model {
  @observable
  id = null;

  @action
  parse(response = {}) {
    set(this, response);
  }

  @action
  update(body = {}, options = {}) {
    return this.collection.update(this.id, body, options);
  }

  @action
  load() {
    return this.getAction();
  }

  getAction(actionName, params) {
    return this.collection.getAction(this.id, actionName, params);
  }

  postAction(actionName, params) {
    return this.collection.postAction(this.id, actionName, params);
  }
}

export default PersistedModel;
