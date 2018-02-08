import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { Link } from 'react-router-dom';
import styles from './overview.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import EditFilterButton from 'views/filters/edit_filter_button';
import getSegments from 'components/decorators/get_segments';
import LoadingTable from 'components/loading_table';

const NAME_TO_BUCKET = {
  'Least Engaged': 1,
  'Passive': 2,
  'Engaged': 3,
  'Most Engaged': 4,
};

const COLUMNS = [
  {
    name: 'Segment',
    render: ({ name }) => <Link to={`/segments/${NAME_TO_BUCKET[name]}`}>{name}</Link>
  },
  {
    name: 'Active Users',
    render: ({ count }) => count
  },
  {
    name: 'Avg Score',
    type: 'donut',
    render: ({ average_score }) => average_score
  }
];

const Loading = () => (
  <div>
    <Heading>
      Segments
    </Heading>
    <div className={styles.content}>
      <div className={styles.segments}>
        <LoadingTable columns={COLUMNS} rows={4} />
      </div>
    </div>
  </div>
);

@getSegments({ loader: <Loading /> })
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
