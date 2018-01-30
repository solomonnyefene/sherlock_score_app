import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';
import { numeric, round } from 'util/format';

const COLUMNS = [
  {
    name: 'Identity',
    type: 'identity',
    width: 280,
    render: ({ id, email }) => ({ id, email })
  },
  {
    name: 'Score',
    type: 'donut',
    width: 150,
    render: ({ score }) => round(score * 100, 1)
  }
];

export default class Overview extends Component {
  state = {
    sortBy: 'score',
    sortDirection: 'DESC',
    sortIndex: 1
  };

  static propTypes = {
    users: PropTypes.array.isRequired,
    eventNames: PropTypes.array.isRequired,
    onSort: PropTypes.func.isRequired
  };

  componentDidMount () {
    const { sortBy, sortDirection } = this.state;
    const { onSort, users } = this.props;

    if (!users.length) {
      onSort({ sortBy, sortDirection });
    }
  }

  componentDidUpdate (prevProps, prevState) {
    const { sortBy, sortDirection } = this.state;
    const { onSort } = this.props;

    if (sortBy !== prevState.sortBy || sortDirection !== prevState.sortDirection) {
      onSort({ sortBy, sortDirection });
    }
  }

  _sortBy (newSortBy, sortIndex) {
    const { onSort } = this.props;
    const newState = {
      sortBy: newSortBy,
      sortDirection: this._getSortDirection(newSortBy),
      sortIndex
    };

    onSort(newState);
    this.setState(newState);
  }

  _getSortDirection (newSortBy) {
    const { sortBy, sortDirection } = this.state;

    return (sortBy === newSortBy && sortDirection === 'DESC') ? 'ASC' : 'DESC';
  }

  _onSort (index) {
    const { eventNames } = this.props;

    switch(index) {
      case 0:
        return this._sortBy('identity', index);
      case 1:
        return this._sortBy('score', index);
      default:
        return this._sortBy(eventNames[index - 2], index);
    }
  }

  render() {
    const { sortIndex, sortDirection } = this.state;
    const { eventNames, users } = this.props
    const columns = [
      ...COLUMNS,
      ...eventNames.map(name => ({
        name,
        width: 150,
        render: row => numeric(row[name])
      }))
    ];

    return (
      <Table
        onSort={index => this._onSort(index)}
        sortIndex={sortIndex}
        sortDirection={sortDirection}
        data={users}
        columns={columns}
        fixedColumn={true}
      />
    );
  }
}
