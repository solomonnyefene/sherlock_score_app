import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './overview.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import EditFilterButton from 'views/filters/edit_filter_button';
import getSegments from 'components/decorators/get_segments';
import getEvents from 'components/decorators/get_events';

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

@getSegments({ loader: <h1>Loading...</h1> })
@getEvents({ loader: <h1>Loading...</h1> })
class Overview extends Component {
  static propTypes = {
    product: PropTypes.object.isRequired,
    segments: PropTypes.array.isRequired,
    events: PropTypes.object.isRequired
  };

  render () {
    const { segments } = this.props;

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
