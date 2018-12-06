import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { get } from 'util/request_helpers';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore',
  currentScore: 'scoresStore.currentScore',
};

const lookup = options => (
  ComposedComponent => (
    @injectStores(stores)
    @observer
    class Lookup extends Component {
      static propTypes = {
        scoresStore: MobxTypes.observableObject.isRequired,
        currentScore: MobxTypes.observableObject.isRequired,
      };

      state = {};

      componentDidMount () {
        this._performLookup();
      }

      componentDidUpdate (prevProps) {
        if (options.shouldUpdate(prevProps, this.props)) {
          this.setState({ lookup: undefined }, () => this._performLookup());
        }
      }

      _performLookup (state) {
        return get(options.path(state || this.props), response => {
          this.setState({ lookup: response });
        });
      }

      render () {
        const { lookup } = this.state;

        return (
          <ComposedComponent
            {...this.props}
            lookup={lookup}
            reload={state => this._performLookup(state)}
          />
        );
      }
    }
  )
);

export default lookup;
