import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import { any, debounce } from 'underscore';
import PopupInput from 'components/core/popup_input';
import Table from 'components/table/simple';
import { get } from 'util/request_helpers';
import { round } from 'util/format';
import getScore from 'components/decorators/get_score';

import styles from './globosearch.scss';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round((score * 100), 1)
  },
  {
    name: 'Change',
    type: 'scoreChange',
    render: ({ score_change, score_last_period, score }) => ({ score_change, score_last_period, score })
  }
]

@getScore()
class Globosearch extends Component {
  state = {
    results: [],
    querying: false
  };

  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired,
    history: PropTypes.object.isRequired
  };

  _search (query) {
    const { score } = this.props;
    const escapedQuery = window.encodeURIComponent(query);
    const url = `/scores/${score.id}/globosearches/${escapedQuery}`;

    this.setState({ querying: true }, () => {
      get(url, ({ results }) => this.setState({ results, querying: false }));
    });
  }

  _renderResults () {
    const { results, querying } = this.state;

    if (querying) {
      return <div className={styles.searching}>Searching…</div>;
    } else if (any(results)) {
      return <Table data={results} columns={COLUMNS} />;
    } else {
      return <div className={styles.noResults}>No results</div>;
    }
  }

  render () {
    return (
      <div className={styles.container}>
        <PopupInput
          placeholder="Search email or name"
          onSubmit={(_, query) => this._search(query)}
          inline
        >
          <div className={styles.results}>{this._renderResults()}</div>
        </PopupInput>
      </div>
    );
  }
}

export default withRouter(Globosearch);
