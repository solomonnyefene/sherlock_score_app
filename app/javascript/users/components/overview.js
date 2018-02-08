import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import { numeric, round } from 'util/format';
import lookup from 'decorators/lookup'
import { omit, keys } from 'lodash';
import LoadingTable from 'components/loading_table';

import styles from './overview.scss';


const NON_EVENT_COLUMNS = ['id', 'email', 'user_id', 'score'];
const COLUMNS = [
  {
    id: 'identity',
    name: 'Identity',
    type: 'identity',
    width: 280,
    render: ({ id, email }) => ({ id, email })
  },
  {
    id: 'score',
    name: 'Score',
    type: 'donut',
    width: 100,
    render: ({ score }) => round(score * 100, 1)
  }
];
const LOADER_EVENTS = [
  {
    name: 'Event A'
  },
  {
    name: 'Event B'
  },
  {
    name: 'Event C'
  },
  {
    name: 'Event D'
  }
];

@lookup({
  id: 'users',
  path: '/users',
  sortBy: 'score',
  sortDirection: 'DESC',
  loader: <LoadingTable rows={20} columns={[...COLUMNS, ...LOADER_EVENTS]} fixedColumn={true} />
})
export default class Overview extends Component {
  static propTypes = {
    users: PropTypes.array.isRequired,
    eventNames: PropTypes.array.isRequired,
    onSort: PropTypes.func.isRequired
  };

  render() {
    const { data, onSort, ...paginator } = this.props;
    const { users = [] } = data

    const [result = {}] = users;
    const eventNames = keys(omit(result, NON_EVENT_COLUMNS));

    const columns = [
      ...COLUMNS,
      ...eventNames.map(name => ({
        id: name,
        name,
        type: 'number',
        width: 150,
        render: row => round(row[name], 0)
      }))
    ];

    return (
      <div>
        <Table
          onSort={onSort}
          initialSortBy="score"
          initialSortDirection="DESC"
          data={users}
          columns={columns}
          fixedColumn={true}
        />
        <div className={styles.footer}>
          <Paginator {...paginator} />
        </div>
      </div>
    );
  }
}
