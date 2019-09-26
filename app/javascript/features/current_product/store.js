import { observable } from 'mobx';
import { setter } from 'mobx-decorators';

class CurrentProductStore {
  @setter
  @observable
  id;
}

export { CurrentProductStore };
export default new CurrentProductStore();
