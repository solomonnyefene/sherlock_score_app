import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { last } from 'underscore';
import NumericalChangeIndicator from 'components/numerical_change_indicator';
import QueryBox from './query_box';
import { numeric, percentage, round, date } from 'util/format';

import styles from './query_tile.scss';

const DEFAULT_RESULT = {
  value: 0
};

class OverTimeTile extends Component {
  static propTypes = {
    name: PropTypes.string.isRequired,
    query: PropTypes.object,
    description: PropTypes.string
  };

  _renderResults ({ name, description, [name]: { results: { data } } }) {
    const [previous = DEFAULT_RESULT] = data;
    const current = last(data) || DEFAULT_RESULT;
    const change = (current.value - previous.value) / (previous.value || 1);

    return (
      <div className={styles.tile}>
        <p className={styles.caps}>{description}</p>
        <p className={styles.result}>{numeric(round(current.value))}</p>
        <p className={styles.change}>
          <NumericalChangeIndicator value={change} formatter={percentage} />
        </p>
        <p className={styles.caps}>vs {date(previous.name)}</p>
      </div>
    );
  }

  render () {
    return (
      <QueryBox title=" " {...this.props} renderer={this._renderResults} />
    );
  }
}

export default OverTimeTile;
