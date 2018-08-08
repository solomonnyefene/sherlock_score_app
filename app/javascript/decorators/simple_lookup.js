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

      state = {
        lookup: null,
      };

      componentDidMount () {
        this._performLookup();
      }

      componentDidUpdate (prevProps) {
        if (prevProps.currentScore.id !== this.props.currentScore.id) {
          this.setState({ lookup: null }, () => this._performLookup());
        }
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
