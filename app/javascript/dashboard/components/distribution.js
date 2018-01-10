import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { times, invoke } from 'underscore';
import classNames from 'classnames';
import Header from './header';
import BarChart from 'components/bar_chart';
import EmptyState from 'components/empty_state';
import QueryBox from 'views/query_boxes/query_box';
import { percentage } from 'util/format';

import styles from './distribution.scss';

const LABELS = [
  'Most Engaged',
  'Engaged',
  'Passive',
  'Least Engaged'
];

const QUANTILE_COUNTS = 'quantileCounts';
const SCORE_RANGES = [[1, 24], [25, 49], [50, 74], [75, 100]];
const BAR_COLORS = [ '#5ec29f', '#4a90e1', '#f2e335', '#f4aa33' ];

const getQuantilesCountQuery = (scoreRanges = [], score) => ({
  params: {
    scoreRanges,
    score
  }
});

class Distribution extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  _renderEmptyResults = () => {
    return <EmptyState description="Your query returned no results." />;
  }

  _renderResults = ([{ people = [] }]) => {
    const totalPeople = people.reduce((s, v) => s + v, 0)
    const data = people.reverse().map((datum, index) => ({
      name: `${ LABELS[index] } (${ percentage(datum / totalPeople, 1) })`,
      value: datum / totalPeople,
      fill: BAR_COLORS[index]
    }));

    return (
      <div>
        <h3>Active users</h3>
        <BarChart data={data} tickFormatter={percentage} />
      </div>
    );
  }

  _renderCompleted = ({ name, [name]: { results: { data = [] } } }) => {

    if (!data.length || (data.people && !data.people.length)) {
      return this._renderEmptyResults();
    }

    return this._renderResults(data.toJS());
  }

  render () {
    const { score } = this.props;
    const config = score.getConfig();

    return (
      <div className={classNames(styles.distribution, styles.cell)}>
        <Header styles={styles.header} label="Score distribution" />
        <QueryBox name={QUANTILE_COUNTS} query={getQuantilesCountQuery(SCORE_RANGES, config.toParams())} renderer={this._renderCompleted} />
      </div>
    );
  }
}

export default Distribution
