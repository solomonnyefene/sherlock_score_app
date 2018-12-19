import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import { observer, PropTypes as MobxTypes, } from 'mobx-react';
import { any, debounce } from 'underscore';
import PopupInput from 'components/core/popup_input';
import Table from 'components/table/simple';
import { get } from 'util/request_helpers';
import { round } from 'util/format';
import { injectStores } from 'lib/stores';

import styles from './globosearch.scss';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email, tracking_id }) => ({ id, email, tracking_id })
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
];

const stores = {
  scoresStore: 'scoresStore',
};

@injectStores(stores)
@observer
class Globosearch extends Component {
  state = {
    results: [],
    querying: false
  };

  static propTypes = {
    product: PropTypes.object.isRequired,
    scoresStore: MobxTypes.observableObject.isRequired,
  };

  _search (query) {
    const { scoresStore } = this.props;
    const escapedQuery = window.encodeURIComponent(query);
    const url = `/app/scores/${scoresStore.currentScoreId}/globosearches/${escapedQuery}`;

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
    const { scoresStore } = this.props;

    if (!scoresStore.currentScoreId) {
      return null;
    }

    return (
      <div className={styles.container}>
        <PopupInput
          placeholder="Search email or name"
          onSubmit={(_, query) => this._search(query)}
          inline
        >
          <div className={styles.results}>{this._renderResults()}</div>
          <div className={styles.results}>{this._renderResults()}</div>
          <div className={styles.results}>{this._renderResults()}</div>
        </PopupInput>
      </div>
    );
  }
}

export default Globosearch;
