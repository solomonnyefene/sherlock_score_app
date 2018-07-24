import { inject, observer, PropTypes as MobxTypes, } from 'mobx-react';
import React from 'react';
import { find, get, isFunction, mapValues, pick, } from 'lodash';

const STATUS_ATTRS = {
  error: '',
  syncing: false,
};

/**
 * Decorator which injects stores into container components. Specified by
 * an object with propName keys and storePath (lodash) strings
 * Will call 'onInject' on any object (store or otherwise) that it adds
 * to the component props, other than the status attributes
 *
 * Status attributes are just the first truthy value returned by returned objects
 *
 * Example:
 * const stores = {
 *   storeName: 'path.to.store',
 *   populations: 'populationsStore.populations',
 * };
 *
 * @injectStores(stores)
 * @observer
 * class ConcernComponent extends Component {}
 */

const loadStores = storeProps => (stores, props) => (
  mapValues(storeProps, (pathString) => {
    const store = get(stores, pathString);

    if (isFunction(store.onInject)) {
      store.onInject(props);
    }

    return store;
  })
);

function getStatus(storeProps, attr) {
  const target = find(storeProps, store => store[attr]) || {};
  return target[attr];
}

const injectStores = storeDescription => (Component) => {
  const loadedStores = loadStores(storeDescription);

  @inject(loadedStores) @observer
  class Injector extends React.Component {
    static displayName = `injectStore-${Component.name}`;
    static propTypes = mapValues(storeDescription, () => (
      MobxTypes.objectOrObservableObject
    ));

    getStatusProps() {
      const storeProps = pick(this.props, Object.keys(storeDescription));

      return mapValues(STATUS_ATTRS, (fallback, status) => (
        getStatus(storeProps, status) || fallback
      ));
    }

    render() {
      return (
        <Component
          {...this.getStatusProps()}
          {...this.props}
        />
      );
    }
  }

  return Injector;
};

export default injectStores;
