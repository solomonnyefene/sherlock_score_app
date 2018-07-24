import { uniqueId, } from 'lodash';
import { observable, set, } from 'mobx';

class Model {
  static attributes = {};

  @observable cid = uniqueId('cid_');

  constructor(collection, props) {
    const { attributes, } = this.constructor;
    const modelAttrs = Object.assign({}, attributes, props);

    this.collection = collection;

    set(this, modelAttrs);
  }
}

export default Model;
