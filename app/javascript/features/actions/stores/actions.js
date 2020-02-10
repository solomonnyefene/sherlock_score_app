import { observable } from 'mobx';
import Actions from './collections/actions';

class ActionsStore {
  @observable
  actions = new Actions({});
}

export default new ActionsStore();
