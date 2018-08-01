import { observe, extendObservable, } from 'mobx';
import { pick, } from 'lodash';

class BrowserStore {
  storageKey = null;

  constructor(storageKey, attributes) {
    const attributeKeys = Object.keys(attributes);
    const getAttributes = (object = {}) => pick(object, attributeKeys);

    if (!storageKey) {
      throw new Error('Browser storage requires a key');
    }

    this.storageKey = storageKey;

    const data = Object.assign({}, attributes, getAttributes(this.fetch()));

    extendObservable(this, data);

    observe(this, ({ object, }) => {
      this.onUpdate(getAttributes(object));
    });
  }

  fetch() {
    throw new Error(`${this.storageKey} must define initial fetch behavior`);
  }

  onUpdate(/* toJS(this) */) {
    throw new Error(`${this.storageKey} must define onUpdate interface`);
  }
}

export default BrowserStore;
