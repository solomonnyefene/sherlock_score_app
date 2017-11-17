import React, { Component } from 'react';

/**
 * withStores
 * - Attaches listeners to freezer.js instance
 * - Attaches store data to ConcernedComponent
 *
 * Initialization:
 * import { ProperNameStore } from 'stores/proper_name_store'
 * withStores({ ProperNameStore })
 *
 * Usage: (note difference in casing)
 * this.props.properNameStoreData
 *
 * @param {Object} stores - named freezer.js instances
 */
const withStores = stores => ConcernedComponent => class extends Component {
  componentWillMount () {
    Object.keys(stores).forEach(storeName => {
      const store = stores[storeName];
      store.on('update', this._boundForceUpdate);
    });
  }

  componentWillUnmount () {
    Object.keys(stores).forEach(storeName => {
      const store = stores[storeName];
      store.off('update', this._boundForceUpdate);
    });
  }

  _boundForceUpdate = () => this.forceUpdate();

  _getStoreData = () => {
    const data = {};

    Object.keys(stores).forEach(store => {
      const key = store.charAt(0).toLowerCase() + store.slice(1);
      data[`${key}Data`] = stores[store].get();
    });

    return data;
  };

  render () {
    return (
      <ConcernedComponent
        {...this._getStoreData()}
        {...this.props}
      />
    );
  }
};

export default withStores;
