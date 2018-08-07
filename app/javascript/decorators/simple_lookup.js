import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { get } from 'util/request_helpers';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore',
};

const lookup = options => (
  ComposedComponent => (
    @injectStores(stores)
    @observer
    class Lookup extends Component {
      static propTypes = {
        scoresStore: MobxTypes.observableObject.isRequired,
      };

      state = {
        lookup: null,
      };

      componentDidMount () {
        this._performLookup();
      }

      _performLookup () {
        get(options.path(this.props), response => {
          this.setState({ lookup: response });
        });
      }

      render () {
        const { lookup } = this.state;

        return <ComposedComponent {...this.props} lookup={lookup} />;
      }
    }
  )
);

export default lookup;
