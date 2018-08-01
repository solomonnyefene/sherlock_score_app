import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import GlobalFilter from 'features/score/components/global_filter';
import { DEFAULT_FILTER } from 'features/score/constants';
import Filters from 'models/filters';

@observer
class GlobalFilterContainer extends Component {
  static propTypes = {
    score: MobxTypes.observableObject.isRequired,
  };

  static contextTypes = {
    product: PropTypes.object.isRequired,
  };

  state = {
    error: null,
    loading: false,
  };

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
    const { score } = this.props;

    score.set({ filter });
  }

  // TODO: Remove when filters are in MobX
  _handleChange = filter => {
    const { score } = this.props;
    const rootNode = filter.getRootNode();

    if (rootNode.isValid()) {
      score.set({ filter: rootNode.toJSON() });
    }
  }

  render () {
    const { error, loading } = this.state;
    const { product } = this.context;
    const { score } = this.props;
    const hasFilter = !!score.filter;
    const filter = hasFilter ? Filters.parse(score.filter, product) : null;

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
