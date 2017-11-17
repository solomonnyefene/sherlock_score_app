import PropTypes from 'prop-types';
import React, { Component } from 'react';
import withQueries from 'higher_orders/with_queries';

const QUERY_NAME = 'people';

class QueryComponent extends Component {
  static propTypes = {
    runQuery: PropTypes.func.isRequired,
    queryProgress: PropTypes.func.isRequired,
    queryCompleted: PropTypes.func.isRequired,
    queryCancelled: PropTypes.func.isRequired,
    queryErrored: PropTypes.func.isRequired
  };

  componentDidMount () {
    const { runQuery } = this.props;

    runQuery(QUERY_NAME, {
      params: {
        conditions: {
          type: 'event',
          event: 'visited site'
        }
      }
    });
  }

  _renderResults () {
    const { [QUERY_NAME]: { results: { data: [{ count }] } } } = this.props;

    return <p>{count} people</p>;
  }

  _renderCancellationMessage () {
    return <p>This query was cancelled.</p>;
  }

  _renderErrorMessage () {
    const { [QUERY_NAME]: { message } } = this.props;

    return <p>{message}</p>;
  }

  _renderProgress () {
    const { [QUERY_NAME]: { progress } } = this.props;

    return <p>{progress * 100}%</p>;
  }

  render () {
    const { queryProgress, queryCompleted, queryCancelled, queryErrored } = this.props;

    if (queryCompleted(QUERY_NAME)) {
      return this._renderResults();
    }

    if (queryCancelled(QUERY_NAME)) {
      return this._renderCancellationMessage();
    }

    if (queryErrored(QUERY_NAME)) {
      return this._renderErrorMessage();
    }

    if (queryProgress(QUERY_NAME)) {
      return this._renderProgress();
    }

    return null;
  }
}

export default withQueries([
  {
    name: QUERY_NAME,
    properties: ['results', 'progress', 'status', 'message']
  }
])(QueryComponent);
