import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { withRouter } from 'react-router-dom';
import { any, debounce } from 'underscore';
import PopupInput from 'components/core/popup_input';
import { get } from 'util/request_helpers';
import getScore from 'components/decorators/get_score';

import styles from './globosearch.scss';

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

  _renderResult ({ user_id, email }) {
    const path = `/user/${user_id}`;

    return (
      <div key={user_id} className={styles.result}>
        <a href={path} onClick={() => history.push(path)}>{email}</a>
      </div>
    );
  }

  _renderResults () {
    const { results, querying } = this.state;

    if (querying) {
      return <div className={styles.searching}>Searching…</div>;
    } else if (any(results)) {
      return results.map(this._renderResult);
    } else {
      return <div className={styles.noResults}>No results</div>;
    }
  }

  render () {
    return (
      <div>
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
