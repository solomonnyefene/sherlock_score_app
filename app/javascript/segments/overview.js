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

const COLUMNS = [
  {
    name: 'Segment'
  },
  {
    name: 'Active Users'
  },
  {
    name: 'Avg Score',
    type: 'donut'
  }
]

const LABELS = ['Most Engaged', 'Engaged', 'Passive', 'Least Engaged'];

class Overview extends Component {
  static propTypes = {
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
            segment.count,
            segment.average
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
