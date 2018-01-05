import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './overview.scss';
import Heading from 'components/layout/heading';
import queryMount from 'query/mount';
import { runQuery, queryCompleted, queryErrored, queryProgress } from 'query/component_interface';
import InlineProgress from 'components/inline_progress';
import EmptyState from 'components/empty_state';
import withQueries from 'higher_orders/with_queries';
import Table from 'components/table/simple';
import { titleize, numeric } from 'util/format';
import getScore from 'components/decorators/get_score';
import mountQueries from 'components/decorators/mount_queries';
import EditFilterButton from 'views/filters/edit_filter_button';

const NUM_QUANTILES = 5;
const BINS = 'bins';
const QUANTILES = 'quantiles';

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
    score: score.toJSON(),
    global_filter: {
      type: 'or',
      operands: score.getFilters().map(filter => {
        const json = filter.toJSON();
        json.date_range = score.getLookbackAsPeriodJSON();

        return json;
      })
    }
  }
});

const DESCRIPTORS = [
  {
    field: 'name',
    label: 'Quantile',
    render ({ name }) {
      return titleize(name);
    }
  },
  {
    field: 'value',
    label: 'Active Users',
    numeric: true,
    formatter: numeric,
    render ({ value }) {
      return numeric(value);
    }
  },
];

const COLUMNS = [
  {
    name: 'Segment'
  },
  {
    name: 'Active Users'
  }
]

const LABELS = ['Highly Engaged', 'Engaged', 'Passive', 'Unengaged', 'In Danger'];

@getScore({ loader: 'Loading score...' })
@mountQueries([
  [ BINS, 'score_quantiles' ],
  [ QUANTILES, 'score_counts' ]
])
@withQueries([
  { name: QUANTILES },
  { name: BINS }
])
class Overview extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired,
    product: PropTypes.object.isRequired
  };

  componentDidMount () {
    const { score } = this.props;
    const config = score.getConfig();

    runQuery(BINS, getQuantilesQuery(config.toJSON())).then(() => {
      const [{ quantile_ranges }] = this.props[BINS].results.data;

      runQuery(QUANTILES, getQuantilesCountQuery(quantile_ranges, config));
    });
  }

  _renderEmptyResults () {
    return <EmptyState description="Your query returned no results." />;
  }

  _renderResults () {
    const [{ people = [] }] = this.props[QUANTILES].results.data;
    const data = people.map((value, index) => {
      return [LABELS[index], value];
    });

    return (
      <Table columns={COLUMNS} data={data} />
    );
  }

  _renderCompleted () {
    const { [QUANTILES]: { results: { data = [] } } } = this.props;

    if (!data.length) {
      return this._renderEmptyResults();
    }

    return this._renderResults();
  }

  _renderError () {
    const message = this.props[QUANTILES].message || this.props[BINS].message;

    return <div className={styles.errorContainer}><p>{message}</p></div>;
  }

  _renderProgress () {
    const quantileProgress = queryProgress(QUANTILES) || 0;
    const countsProgress = queryProgress(BINS) || 0;
    const progress = 0.5 * (quantileProgress + countsProgress);

    return (
      <InlineProgress
        className={styles.progress}
        headline="Loading..."
        progress={progress}
        maxProgress={1.0}
      />
    );
  }

  render () {
    let content = this._renderProgress();

    if (queryCompleted(QUANTILES) && queryCompleted(BINS)) {
      content = this._renderCompleted();
    }

    if (queryErrored(QUANTILES) || queryErrored(BINS)) {
      content = this._renderError();
    }

    return (
      <div>
        <Heading>
          Segments
          <div className={styles.editContainer}>
            <EditFilterButton />
          </div>
        </Heading>
        <div className={styles.content}>
          <div className={styles.segments}>
            {content}
          </div>
        </div>
      </div>
    );
  }
}

export default Overview;
