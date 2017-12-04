import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { last } from 'underscore';
import NumericalChangeIndicator from 'components/numerical_change_indicator';
import QueryBox from './query_box';
import { numeric, percentage, round, date } from 'util/format';

import Donut from 'components/donut';

import styles from './summary_tile.scss';

const DEFAULT_RESULT = {
  value: 0
};

class ActiveUsersTile extends Component {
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
      <div>
        <h3>Avg Engagement Score</h3>
        <Donut percent={Number(round(current.value, 0))} radius={100} strokeWidth={20} className={styles.donut} />
      </div>
    );
  }

  render () {
    return (
      <QueryBox title=" " {...this.props} renderer={this._renderResults} />
    );
  }
}

export default ActiveUsersTile;
