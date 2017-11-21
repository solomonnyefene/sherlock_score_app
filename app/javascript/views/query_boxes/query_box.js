import PropTypes from 'prop-types';
import React, { Component } from 'react';
import InlineProgress from 'components/inline_progress';
import EmptyState from 'components/empty_state';
import Well from 'components/well';
import withDynamicQuery from 'higher_orders/with_dynamic_query';

import styles from './query_box.scss';

class QueryBox extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
    query: PropTypes.object,
    title: PropTypes.string,
    progressText: PropTypes.string,
    autoRun: PropTypes.bool,
    renderer: PropTypes.func.isRequired,
    runQuery: PropTypes.func.isRequired,
    queryCompleted: PropTypes.func.isRequired,
    queryErrored: PropTypes.func.isRequired
  };

  static defaultProps = {
    autoRun: true,
    query: {},
    progressText: 'Searching...'
  };

  componentDidMount () {
    const { runQuery, autoRun, name, query } = this.props;

    if (autoRun && runQuery) {
      runQuery(name, query);
    }
  }

  _renderProgress () {
    const { progressText, name, [name]: { progress = 0 } } = this.props;

    return (
      <div className={styles.progressContainer}>
        <InlineProgress
          className={styles.progress}
          headline={progressText}
          progress={progress}
          maxProgress={1.0}
        />
      </div>
    );
  }

  _renderEmptyResults () {
    return <EmptyState description="Your query returned no results." />;
  }

  _renderResults () {
    const { name, renderer, [name]: { results: { data = [] } } } = this.props;

    if (!data.length) {
      return this._renderEmptyResults();
    }

    return renderer(this.props);
  }

  _renderError () {
    const { name, [name]: { message } } = this.props;

    return <div className={styles.errorContainer}><p>{message}</p></div>;
  }

  _renderQueryState () {
    const { name, queryCompleted, queryErrored } = this.props;

    if (queryCompleted(name)) {
      return this._renderResults();
    }

    if (queryErrored(name)) {
      return this._renderError();
    }

    return this._renderProgress();
  }

  render () {
    const { header, title } = this.props;

    return (
      <div className={styles.queryBox}>
        <Well title={title} header={header}>
          {this._renderQueryState()}
        </Well>
      </div>
    );
  }
}

export default withDynamicQuery(QueryBox);
