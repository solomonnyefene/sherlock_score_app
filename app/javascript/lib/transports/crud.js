import { compact, isFunction, } from 'lodash';
import Api from 'api';

class CRUDTransport {
  constructor({ api = Api, endpoints, }) {
    this.api = api;
    this.endpoints = endpoints;
  }

  fetch(params = {}) {
    return this.api.get(this.loadEndpoint(params));
  }

  create(params = {}) {
    return this.api.post(this.mutateEndpoint(), params);
  }

  delete(id) {
    return this.api.delete(this.mutateEndpoint(id));
  }

  update(id, params) {
    return this.api.put(this.mutateEndpoint(id), params);
  }

  clone(id) {
    return this.api.post(this.mutateEndpoint(id, 'clone'));
  }

  getAction(id, action, params = {}) {
    return this.api.get(this.mutateEndpoint(id, action), { params, });
  }

  postAction(id, action, params = {}) {
    return this.api.post(this.mutateEndpoint(id, action), params);
  }

  mutateEndpoint(id, verb) {
    const { mutate, } = this.endpoints;
    return compact([
      mutate,
      id,
      verb,
    ]).join('/');
  }

  loadEndpoint(params = {}) {
    const { load, } = this.endpoints;
    return isFunction(load) ? load(params) : load;
  }
}

export default CRUDTransport;
