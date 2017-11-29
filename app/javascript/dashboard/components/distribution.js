import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import BarChart from 'components/bar_chart';
import InlineProgress from 'components/inline_progress';
import EmptyState from 'components/empty_state';
import withQueries from 'higher_orders/with_queries';
import { runQuery, queryCompleted, queryErrored, queryProgress } from 'query/component_interface';

import styles from './distribution.scss';

const QUANTILES = 'quantiles';
const QUANTILE_COUNTS = 'quantileCounts'
const NUM_QUANTILES = 5;

const DEFAULT_FILTER = {
  type: 'event',
  event: 'ran report',
  date_range: {
    type: 'preset',
    preset: 'last_30_days'
  }
};

const DEFAULT_SCORE = {
  event_weights: [
    {
      weight: 1,
      filter: DEFAULT_FILTER
    }
  ],
  lookback: 604800000
};

const getQuantilesQuery = config => ({
  params: {
    quantiles: NUM_QUANTILES,
    global_filter: {
      type: 'or',
      operands: [
        DEFAULT_FILTER
      ]
    },
    score: DEFAULT_SCORE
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

const LABELS = ['Highly Engaged', 'Engaged', 'Passive', 'Unengaged', 'In Danger'];
const BAR_COLORS = ['#5ec29f', '#4a90e1', '#f2e335', '#f4aa33', '#ea4049'];

class Distribution extends Component {
  componentDidMount () {
    const { config } = this.props; // TODO: pass config in

    runQuery(QUANTILES, getQuantilesQuery(config)).then(() => {
      const [{ quantile_ranges }] = this.props[QUANTILES].results.data;

      runQuery(QUANTILE_COUNTS, getQuantilesCountQuery(quantile_ranges, DEFAULT_SCORE));
    });
  }

  _renderEmptyResults () {
    return <EmptyState description="Your query returned no results." />;
  }

  _renderResults () {
    const [{ people = [] }] = this.props[QUANTILE_COUNTS].results.data;
    const data = people.map((datum, index) => ({
      name: LABELS[index],
      value: datum,
      fill: BAR_COLORS[index]
    }));

    return (
      <div className={classNames(styles.distribution, styles.cell)}>
        <Header label="Score distribution" />
        <h3>Active users</h3>
        <BarChart data={data} />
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
      <div className={classNames(styles.distribution, styles.cell)}>
        <Header label="Score distribution" />
        <div className={styles.progressContainer}>
          <InlineProgress
            className={styles.progress}
            headline="Loading..."
            progress={progress}
            maxProgress={1.0}
          />
        </div>
      </div>
    );
  }

  render () {
    if (queryCompleted(QUANTILES) && queryCompleted(QUANTILE_COUNTS)) {
      return this._renderCompleted();
    }

    if (queryErrored(QUANTILES) || queryErrored(QUANTILE_COUNTS)) {
      return this._renderError();
    }

    return this._renderProgress();
  }
}

export default withQueries([
  { name: QUANTILES },
  { name: QUANTILE_COUNTS }
])(Distribution);
