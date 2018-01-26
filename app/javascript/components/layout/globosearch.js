import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import { any, debounce } from 'underscore';
import { get } from 'util/request_helpers';
import getScore from 'components/decorators/get_score';
import styles from './globosearch.scss';

const DEBOUNCE_TIME = 500;

@getScore({ loader: <h1>Loading...</h1> })
class Globosearch extends Component {
  state = {
    results: []
  };

  static propTypes = {
    product: PropTypes.object.isRequired,
    score: PropTypes.object.isRequired
  };

  componentDidMount () {
    this._debouncedSearch = debounce(this._search, DEBOUNCE_TIME);
  }

  _search (query) {
    const { score } = this.props;
    const escapedQuery = window.encodeURIComponent(query);
    const url = `/scores/${score.id}/globosearches/${escapedQuery}`;

    get(url, ({ results }) => this.setState({ results }));
  }

  _renderResult ({ user_id, email }) {
    return (
      <li key={user_id}>
        <Link to={`/user/${user_id}`}>{email}</Link>
      </li>
    );
  }

  _renderResults () {
    const { results } = this.state;

    if (any(results)) {
      return (
        <ul className={styles.results}>
          {results.map(this._renderResult)}
        </ul>
      );
    }
  }

  render () {
    return (
      <div>
        <input
          type="text"
          placeholder="Search email or name"
          onChange={({ target: { value } }) => this._debouncedSearch(value)}
        />
        {this._renderResults()}
      </div>
    );
  }
}

export default Globosearch;
