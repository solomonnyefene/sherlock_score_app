import PropTypes from 'prop-types';
import React, { Component } from 'react';
import { first, omit, keys } from 'underscore';
import { Link } from 'react-router-dom';
import styles from './detail.scss';
import Heading from 'components/layout/heading';
import Table from 'components/table/simple';
import getScore from 'components/decorators/get_score';
import lookup from 'decorators/lookup';
import { get } from 'util/request_helpers';
import { round } from 'util/format';
import Paginator from 'components/paginator';

const NON_EVENT_COLUMNS = ['user_id', 'email', 'score', 'id', 'score_change', 'score_yesterday', 'score_last_period'];

const BUCKET_NAMES = [
  'Least Engaged',
  'Passive',
  'Engaged',
  'Most Engaged'
];

const COLUMNS = [
  {
    id: 'id',
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email }) => ({ id, email })
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    render: ({ score }) => round(score * 100, 1)
  },
  {
    id: 'score_change',
    name: 'Change',
    type: 'scoreChange',
    render: ({ score, score_change, score_last_period }) => ({ score, score_change, score_last_period })
  }
];

@getScore()
@lookup({
  id: 'activity',
  path: ({ bucket }) => `/segments/${ bucket }`,
  params: ({ segmentType }) => ({ [segmentType]: '' })
})
class SegmentsDetail extends Component {
  static propTypes = {
    score: PropTypes.object.isRequired
  };

  render() {
    const { bucket, total, segment, onSort } = this.props;
    const bucketName = BUCKET_NAMES[bucket - 1];
    const user = first(segment) || {};
    const eventNames = keys(omit(user, NON_EVENT_COLUMNS));
    const columns = [
      ...COLUMNS,
      ...eventNames.map(name => ({ name, id: name, render: row => row[name] }))
    ];

    return (
      <div>
        <Heading><Link to="/segments">Segments</Link> / {bucketName}</Heading>
        <div className={styles.container}>
          <div className={styles.activeUsers}>
            <h1>{total} Active Users</h1>
            <Table onSort={onSort} data={segment} columns={columns} fixedColumn={true} />
            <Paginator {...this.props} />
          </div>
        </div>
      </div>
    )
  }
}

export default SegmentsDetail
