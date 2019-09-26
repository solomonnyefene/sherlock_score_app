import { action, computed, observable } from 'mobx';
import BaseModel from './model';

class ArrayCollection {
  static Model = BaseModel;
  @observable
  registry = observable.array();

  @computed
  get items() {
    return this.registry;
  }

  populate(data = []) {
    const registry = data.map(model => this.initModel(model));
    this.registry.replace(registry);
  }

  initModel(data) {
    const { Model } = this.constructor;
    return new Model(this, data);
  }

  @action
  add(index, data) {
    const model = this.initModel(data);
    this.registry.splice(index, 0, model);
  }

  @action
  remove(value) {
    this.registry.remove(value);
  }
}

export default ArrayCollection;
