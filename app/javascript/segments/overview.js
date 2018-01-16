import PropTypes from 'prop-types';
import React, { Component } from 'react';
import styles from './overview.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import EditFilterButton from 'views/filters/edit_filter_button';
import getSegments from 'components/decorators/get_segments';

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
];

@getSegments()
class Overview extends Component {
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
