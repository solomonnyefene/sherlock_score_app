import React, { Component } from 'react';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { get } from 'util/request_helpers';
import { isNumber } from 'lodash';
import { injectStores } from 'lib/stores';

const stores = {
  scoresStore: 'scoresStore',
  currentScore: 'scoresStore.currentScore',
};

const lookup = options => (
  ComposedComponent => (
    @injectStores(stores)
    @observer
    class LookupWithPagination extends Component {
      static propTypes = {
        scoresStore: MobxTypes.observableObject.isRequired,
        currentScore: MobxTypes.observableObject.isRequired,
      };

      constructor (props) {
        super(props);

        this.state = {
          lookup: null,
          ...options.defaults()
        }
      }

      state = {
        lookup: null,
      };

      componentDidMount () {
        this._performLookup();
      }

      componentDidUpdate (prevProps) {
        if (options.shouldUpdate(prevProps, this.props)) {
          this.setState({ lookup: null }, () => this._performLookup());
        }
      }

      _performLookup (state) {
        get(options.path(state || { ...this.props, ...this.state }), response => {
          this.setState({ lookup: response });
        });
      }

      _paginate (attributes) {
        this.setState(attributes, () => this._performLookup());
      }

      render () {
        const { lookup } = this.state;

        return (
          <ComposedComponent
            {...this.props}
            lookup={lookup}
            order={this.state.order}
            by={this.state.by}
            limit={this.state.limit}
            offset={this.state.offset}
            handlePagination={props => this._paginate(props)}
            handleSort={({ order, by }) => this._paginate({ order, by })}
            handleOrder={order => this._paginate({ order })}
            handleOrderBy={by => this._paginate({ by })}
            handleLimit={limit => this._paginate({ limit })}
            handleOffset={offset => this._paginate({ offset })}
            reload={(state) => this._performLookup(state)}
          />
        );
      }
    }
  )
);

export default lookup;
