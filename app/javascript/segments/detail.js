import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { first, omit, keys } from 'underscore';
import { Link } from 'react-router-dom';
import styles from './detail.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import getScore from 'components/decorators/get_score';
import { get } from 'util/request_helpers';
import { round } from 'util/format';

const NON_EVENT_COLUMNS = ['user_id', 'email', 'score'];

const BUCKET_NAMES = [
  'Less Engaged',
  'Passive',
  'Engaged',
  'Most Engaged'
];

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round(score * 100, 1)
  }
];

@getScore({ loader: <h1>Loading...</h1> })
class SegmentsDetail extends Component {
  state = {
    count: 0,
    segment: [],
    eventNames: []
  };

  static propTypes = {
    score: PropTypes.object.isRequired
  };

  componentWillMount() {
    const { bucket, score } = this.props;

    get(`/scores/${score.id}/segments/${bucket}`, ({ count, segment }) => {
      const user = first(segment) || {};
      const eventNames = keys(omit(user, NON_EVENT_COLUMNS));

      this.setState({ count, segment, eventNames });
    });
  }

  render() {
    const { bucket } = this.props;
    const { count, segment, eventNames } = this.state;
    const bucketName = BUCKET_NAMES[bucket - 1];
    const columns = [
      ...COLUMNS,
      ...eventNames.map(name => ({ name, render: row => row[name] }))
    ];

    return (
      <div>
        <Heading><Link to="/segments">Segments</Link> / {bucketName}</Heading>
        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <h1>{count} Active Users</h1>
            <Table data={segment} columns={columns} fixedColumn={true} />
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
