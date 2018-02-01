import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import { numeric, round } from 'util/format';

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

export default class Overview extends Component {
  static propTypes = {
    users: PropTypes.array.isRequired,
    eventNames: PropTypes.array.isRequired,
    onSort: PropTypes.func.isRequired
  };

  componentDidMount () {
    const { onSort } = this.props;
    onSort({
      sortBy: 'score',
      sortDirection: 'DESC'
    });
  }

  render() {
    const { eventNames, users, onSort } = this.props;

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
      <Table
        onSort={onSort}
        initialSortBy="score"
        initialSortDirection="DESC"
        data={users}
        columns={columns}
        fixedColumn={true}
      />
    );
  }
}
