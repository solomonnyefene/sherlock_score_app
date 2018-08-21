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
    class LookupWithPagination extends Component {
      static propTypes = {
        scoresStore: MobxTypes.observableObject.isRequired,
        currentScore: MobxTypes.observableObject.isRequired,
      };

      state = {
        lookup: null,
        order: null,
        by: null,
        limit: 10,
        offset: 0,
      };

      componentDidMount () {
        this._performLookup();
      }

      componentDidUpdate (prevProps) {
        if (options.shouldUpdate(prevProps, this.props)) {
          this.setState({ lookup: null }, () => this._performLookup());
        }
      }

      _performLookup () {
        get(options.path({ ...this.props, ...this.state }), response => {
          this.setState({ lookup: response });
        });
      }

      _order (order) {
        this.setState({ order });
        this._performLookup();
      }

      _by (by) {
        this.setState({ by });
        this._performLookup();
      }

      _limit (limit) {
        this.setState({ limit });
        this._performLookup();
      }

      _offset (offset) {
        this.setState({ offset });
        this._performLookup();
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
            currentOrder={this.state.order}
            currentOrderBy={this.state.by}
            currentLimit={this.state.limit}
            currentOffset={this.state.offset}
            handleOrder={order => this._paginate({ order })}
            handleOrderBy={by => this._paginate({ by })}
            handleLimit={limit => this._paginate({ limit })}
            handleOffset={offset => this._paginate({ offset })}
          />
        );
      }
    }
  )
);

export default lookup;
