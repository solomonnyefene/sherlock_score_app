import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Paginator from './paginator';
import withDynamicQuery from 'higher_orders/with_dynamic_query';
import { runQuery, queryCompleted } from 'query/component_interface';

class QueryPaginator extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired
  };

  _offset (page) {
    const { name } = this.props;
    const { limit } = this.props[name].results.pagination;

    runQuery(name, {
      options: {
        offset: (page - 1) * limit
      }
    });
  }

  _limit (limit) {
    const { name } = this.props;

    runQuery(name, {
      options: { limit }
    });
  }

  render () {
    const { name } = this.props;

    if (!queryCompleted(name)) {
      return null;
    }

    const { total = 0, limit = 10, offset = 0 } = this.props[name].results.pagination;

    if (total <= limit) {
      return null;
    }

    return (
      <Paginator
        currentPage={Math.ceil(offset / limit) + 1}
        totalPages={Math.ceil(total / limit) + 1}
        onPageChange={page => this._offset(page)}
        onPerPageChange={newLimit => this._limit(newLimit)}
        perPage={limit}
        total={total}
      />
    );
  }
}

export default withDynamicQuery(QueryPaginator);
