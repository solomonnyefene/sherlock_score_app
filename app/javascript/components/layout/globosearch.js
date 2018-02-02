import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { any, debounce } from 'underscore';
import PopupInput from 'components/core/popup_input';
import { get } from 'util/request_helpers';
import getScore from 'components/decorators/get_score';

import styles from './globosearch.scss';

@getScore({ loader: <h1>Loading…</h1> })
class Globosearch extends Component {
  state = {
    results: [],
    querying: false
  };

  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired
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
    return (
      <li key={user_id}>
        <Link to={`/user/${user_id}`}>{email}</Link>
      </li>
    );
  }

  _renderResults () {
    const { results, querying } = this.state;

    if (querying) {
      return <li className={styles.searching}>Searching…</li>;
    } else if (any(results)) {
      return results.map(this._renderResult);
    } else {
      return <li className={styles.noResults}>No results</li>;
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
          <ul className={styles.results}>{this._renderResults()}</ul>
        </PopupInput>
      </div>
    );
  }
}

export default Globosearch;
