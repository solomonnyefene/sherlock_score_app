import { action, computed, observable, runInAction } from 'mobx';
import { CRUDTransport } from 'lib/transports';
import PersistedModel from './persisted_model';

class Collection {
  static Model = PersistedModel;
  @observable
  registry = observable.map();

  @observable
  syncing = false;
  @observable
  error = '';
  isInitialized = false;

  @observable
  created = null;
  @observable
  cloned = null;

  @computed
  get items() {
    return Array.from(this.registry.values());
  }

  constructor({ api, endpoints, idPropMapping } = {}) {
    this.transportLayer = new CRUDTransport({ api, endpoints });
    this.idPropMapping = idPropMapping;
  }

  initialize(/* props */) {
    if (this.isInitialized) {
      return;
    }

    this.load();
    this.isInitialized = true;
  }

  onInject(props) {
    this.initialize(props);
  }

  set(id, data = {}) {
    this.registry.set(String(id), data);
  }

  get(id) {
    return this.registry.get(String(id));
  }

  remove(id) {
    this.registry.delete(String(id));
  }

  replace(data) {
    const registry = {};

    data.forEach(model => {
      const id = this.idPropMapping ? this.idPropMapping(model) : model.id;
      registry[String(id)] = this.initModel(model);
    });

    this.registry.replace(registry);
  }

  initModel(data) {
    const { Model } = this.constructor;
    return new Model(this, data);
  }

  @action
  reset() {
    this.created = null;
    this.cloned = null;
    this.error = '';
  }

  @action
  load(params = {}) {
    this.reset();
    this.syncing = true;

    return this.transportLayer
      .fetch(params)
      .then(this.loadSuccess)
      .catch(this.syncError);
  }

  @action
  create(body = {}, options = {}) {
    this.reset();

    return this.transportLayer
      .create(body, options)
      .then(this.mutateSuccess, this.syncError)
      .then(item => {
        runInAction(() => {
          this.created = item;
        });
        return Promise.resolve(item);
      });
  }

  @action
  update(id, body = {}, options = {}) {
    return this.transportLayer
      .update(id, body, options)
      .then(this.updateSuccess)
      .catch(error => Promise.reject(String(error)));
  }

  @action
  delete(id, options = {}) {
    this.reset();

    return this.transportLayer
      .delete(id, options)
      .then(() => this.deleteSuccess(id), this.syncError);
  }

  @action
  clone(id) {
    return this.transportLayer
      .clone(id)
      .then(this.mutateSuccess, this.syncError)
      .then(item => {
        runInAction(() => {
          this.cloned = item;
        });
        return Promise.resolve(item);
      });
  }

  @action
  getAction(id, actionName, params) {
    return this.transportLayer.getAction(id, actionName, params);
  }

  @action
  postAction(id, actionName, params) {
    return this.transportLayer.postAction(id, actionName, params);
  }

  @action.bound
  loadSuccess(data) {
    this.replace(data);
    this.syncing = false;

    return Promise.resolve(this.items);
  }

  @action.bound
  mutateSuccess(data) {
    const item = this.initModel(data);
    this.set(data.id, item);

    return this.get(data.id);
  }

  @action.bound
  updateSuccess(response) {
    const model = this.get(response.id);

    return Promise.resolve(model);
  }

  @action.bound
  deleteSuccess(id) {
    this.remove(id);
    return Promise.resolve(String(id));
  }

  @action.bound
  syncError(error) {
    this.error = String(error);
    this.syncing = false;

    return Promise.reject(this.error);
  }
}

export default Collection;
