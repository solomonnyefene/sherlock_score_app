import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { debounce } from 'lodash';
import { injectStores } from 'lib/stores';
import GlobalFilter from 'features/score/components/global_filter';
import { DEFAULT_FILTER } from 'features/score/constants';
import Filters from 'models/filters';

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class GlobalFilterContainer extends Component {
  static propTypes = {
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    product: PropTypes.object.isRequired,
  };

  constructor (props) {
    super(props);

    const { scoresStore } = props;
    const score = scoresStore.currentScore;

    this.state = {
      error: null,
      loading: false,
    };
  }

  // TODO: Remove this once filters are in MobX
  componentDidMount () {
    const { product } = this.context;
    const promises = [];

    if (!product.getEvents().length) {
      promises.push(product.getEvents().fetch());
    }

    if (!product.getProperties().length) {
      promises.push(product.getProperties().fetch());
    }

    if (promises.length) {
      this.setState({ loading: true }, () => {
        Promise.all(promises).then(() => this.setState({ loading: false }));
      });
    }
  }

  _setFilter (filter) {
    const { scoresStore } = this.props;

    scoresStore.currentScore.set({ filter });
  }

  // TODO: Remove when filters are in MobX
  _handleChange = filter => {
    const { scoresStore } = this.props;
    const score = scoresStore.currentScore;
    const rootNode = filter.getRootNode();

    if (rootNode.isValid()) {
      score.set({ filter: rootNode.toJSON() });
    }
  }

  render () {
    const { filterJSON, error, loading } = this.state;
    const { product } = this.context;
    const { scoresStore } = this.props;
    const hasFilter = !!scoresStore.currentScore.filter;
    const filter = hasFilter ?
      Filters.parse(scoresStore.currentScore.filter, product) :
      null;

    return (
      <GlobalFilter
        createFilter={() => this._setFilter(DEFAULT_FILTER)}
        destroyFilter={() => this._setFilter(null)}
        hasFilter={hasFilter}
        filter={filter}
        onChange={this._handleChange}
        error={error}
        loading={loading}
      />
    );
  }
}

export default GlobalFilterContainer;
