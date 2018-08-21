import { compact, isFunction, } from 'lodash';
import Api from 'api';

class CRUDTransport {
  constructor({ api = Api, endpoints, }) {
    this.api = api;
    this.endpoints = endpoints;
  }

  fetch(options = {}) {
    return this.api.get(this.loadEndpoint(options));
  }

  create(params = {}, options = {}) {
    return this.api.post(this.mutateEndpoint(null, null, options), params);
  }

  delete(id, options = {}) {
    return this.api.delete(this.mutateEndpoint(id, null, options));
  }

  update(id, params = {}, options = {}) {
    return this.api.put(this.mutateEndpoint(id, null, options), params);
  }

  clone(id, options = {}) {
    return this.api.post(this.mutateEndpoint(id, 'clone', options));
  }

  getAction(id, action, params = {}, options = {}) {
    return this.api.get(this.mutateEndpoint(id, action, options), { params, });
  }

  postAction(id, action, params = {}) {
    return this.api.post(this.mutateEndpoint(id, action), params);
  }

  mutateEndpoint(id, verb, options = {}) {
    const { mutate, } = this.endpoints;
    return compact([
      isFunction(mutate) ? mutate(options) : mutate,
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
