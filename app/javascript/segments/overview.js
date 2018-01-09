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

const LABELS = ['Most Engaged', 'Engaged', 'Passive', 'Least Engaged'];

class Overview extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired,
    product: PropTypes.object.isRequired
  };

  constructor () {
    super();
    this.state = {
      segments: []
    };
  }

  componentDidMount () {
    let token = document.querySelector('[name=csrf-token]').getAttribute('content');

    fetch('http://localhost:3000/segment_counts', {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        'X-CSRF-Token': token
      },
      credentials: 'same-origin'
    }).then(results => {
        return results.json();
      })
      .then(data => {
        let segments = data.segments.map((segment, index) => {
          return [
            LABELS[index],
            segment
          ]
        });

        this.setState({ segments });
      });
  }

  render () {
    const { segments } = this.state;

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
            <Table columns={COLUMNS} data={segments} />
          </div>
        </div>
      </div>
    );
  }
}

export default Overview;
