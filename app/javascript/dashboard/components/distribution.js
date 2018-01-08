import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { times, invoke, reverse } from 'underscore';
import classNames from 'classnames';
import Header from './header';
import BarChart from 'components/bar_chart';
import InlineProgress from 'components/inline_progress';
import EmptyState from 'components/empty_state';
import withQueries from 'higher_orders/with_queries';
import { runQuery, queryCompleted, queryErrored, queryProgress } from 'query/component_interface';

import styles from './distribution.scss';

const LABELS = [
  'Least Engaged', // 0 - 24
  'Passive', // 25 - 49
  'Engaged', // 50 - 74
  'Most Engaged' // 75 -100
].reverse();

const QUANTILES = 'quantiles';
const QUANTILE_COUNTS = 'quantileCounts'
const NUM_QUANTILES = 4;
const NUM_BINS = 4;

const toPercent = (decimal, fixed = 0) => {
	return `${(decimal * 100).toFixed(fixed)}%`;
};

const getQuantilesQuery = score => ({
  params: {
    quantiles: NUM_QUANTILES,
    score
  },
  options: {
    sort: null,
    order: null,
    limit: 1000
  }
});

const getQuantilesCountQuery = (scoreRanges = [], score) => ({
  params: {
    scoreRanges,
    score
  }
});

const BAR_COLORS = [ '#f4aa33', '#f2e335', '#4a90e1', '#5ec29f'].reverse();

class Distribution extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  componentDidMount () {
    const { score } = this.props;
    const config = score.getConfig();

    runQuery(QUANTILES, getQuantilesQuery(config.toParams())).then(() => {
      const [{ quantile_ranges }] = this.props[QUANTILES].results.data;
      const [min, max] = this._getExtent(quantile_ranges);

      runQuery(QUANTILE_COUNTS, getQuantilesCountQuery(quantile_ranges, config.toParams()));
    });
  }

  _getExtent (quantiles) {
    return [quantiles[0][0], quantiles[NUM_QUANTILES - 1][1]];
  }

  _getBins (min, max) {
    const size = Math.ceil((max - min) / NUM_BINS);

    return times(NUM_BINS, index => {
      return [min + (index * size) - 1, ((index + 1) * size)];
    });
  }

  _renderEmptyResults () {
    return <EmptyState description="Your query returned no results." />;
  }

  _renderResults () {
    const [{ people = [] }] = this.props[QUANTILE_COUNTS].results.data.toJS();
    const totalPeople = people.reduce((s, v) => s + v, 0)
    const data = people.reverse().map((datum, index) => ({
      name: `${ LABELS[index] } (${ toPercent(datum / totalPeople, 1) })`,
      value: datum / totalPeople,
      fill: BAR_COLORS[index]
    }));

    return (
      <div>
        <h3>Active users</h3>
        <BarChart data={data} tickFormatter={toPercent} />
      </div>
    );
  }

  _renderCompleted () {
    const { [QUANTILE_COUNTS]: { results: { data = [] } } } = this.props;

    if (!data.length) {
      return this._renderEmptyResults();
    }

    return this._renderResults();
  }

  _renderError () {
    const message = this.props[QUANTILES].message || this.props[QUANTILE_COUNTS].message;

    return <div className={styles.errorContainer}><p>{message}</p></div>;
  }

  _renderProgress () {
    const quantileProgress = queryProgress(QUANTILES) || 0;
    const countsProgress = queryProgress(QUANTILE_COUNTS) || 0;
    const progress = 0.5 * (quantileProgress + countsProgress);

    return (
      <div className={styles.progressContainer}>
        <InlineProgress
          className={styles.progress}
          headline="Loading..."
          progress={progress}
          maxProgress={1.0}
        />
      </div>
    );
  }

  render () {
    let content = this._renderProgress();
    if (queryCompleted(QUANTILES) && queryCompleted(QUANTILE_COUNTS)) {
      content = this._renderCompleted();
    }

    if (queryErrored(QUANTILES) || queryErrored(QUANTILE_COUNTS)) {
      content = this._renderError();
    }

    return (
      <div className={classNames(styles.distribution, styles.cell)}>
        <Header styles={styles.header} label="Score distribution" />
        {content}
      </div>
    );
  }
}

export default withQueries([
  { name: QUANTILES },
  { name: QUANTILE_COUNTS }
])(Distribution);
