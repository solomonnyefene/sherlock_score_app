import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import Paginator from 'components/paginator';
import { numeric, round } from 'util/format';
import lookup from 'decorators/lookup'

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
    width: 150,
    render: ({ score }) => round(score * 100, 1)
  }
];

@lookup({
  id: 'users',
  path: '/users'
})
export default class Overview extends Component {
  static propTypes = {
    users: PropTypes.array.isRequired,
    eventNames: PropTypes.array.isRequired,
    onSort: PropTypes.func.isRequired
  };

  componentDidMount () {
    console.log(this.props)
    const { onSort } = this.props;
    onSort({
      sortBy: 'score',
      sortDirection: 'DESC'
    });
  }

  render() {
    const { eventNames, data, onSort, ...paginator } = this.props;
    const { users } = data

    const columns = [
      ...COLUMNS,
      ...eventNames.map(name => ({
        id: name,
        name,
        width: 150,
        render: row => numeric(row[name])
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
        fixedColumn={true} />
        <Paginator {...paginator} />
      </div>
    );
  }
}
