import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import Table from 'components/table/simple';
import LoadingTable from 'components/loading/table';
import EmptyState from 'components/empty_state';
import Paginator from 'components/paginator';
import { titleize, pluralize, round } from 'util/format';

import styles from 'features/segments/components/show/results.module.scss';

const NON_EVENT_COLUMNS = [
  'id',
  'email',
  'name',
  'score_change',
  'user_id',
  'score',
  'score_yesterday',
  'score_last_period'
];

const SHARED_COLUMNS = [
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
    render: ({ score, score_change, score_last_period }) => ({
      score,
      score_change,
      score_last_period
    })
  }
];

const SCOPED_COLUMN = {
  user: {
    id: 'email',
    name: 'Identity',
    type: 'identity',
    width: 400,
    render: ({ id, email, tracking_id }) => ({ id, email, tracking_id })
  },
  account: {
    id: 'id',
    name: 'Account',
    type: 'company',
    width: 400,
    render: ({ id, name }) => ({ id, name })
  }
};

const LINGO = {
  user: 'active user',
  account: 'account'
};

@observer
class Results extends Component {
  static propTypes = {
    total: PropTypes.number,
    data: PropTypes.array,
    isLoading: PropTypes.bool,
    scope: PropTypes.string.isRequired,
    errors: PropTypes.array,
    onSort: PropTypes.func,
    onPageChange: PropTypes.func.isRequired,
    perPage: PropTypes.number.isRequired,
    currentPage: PropTypes.number.isRequired,
    totalPages: PropTypes.number.isRequired
  };

  static defaultProps = {
    total: 0,
    data: [],
    errors: [],
    isLoading: false,
    onSort: noop
  };

  _handleSort = ({ sortBy, sortDirection }) => {
    const { onSort } = this.props;

    onSort({ by: sortBy, order: sortDirection });
  };

  _getEventColumns() {
    const { total, isLoading, errors, data } = this.props;

    if (!total || isLoading || errors.length || !data || !data[0]) {
      return [];
    }

    const allKeys = Object.keys(data[0]);
    const eventColumns = allKeys.filter(
      key => !NON_EVENT_COLUMNS.includes(key)
    );

    return eventColumns.map(key => ({
      id: key,
      name: titleize(key),
      type: 'number',
      width: 150,
      render({ [key]: value }) {
        return round(value, 0);
      }
    }));
  }

  render() {
    const {
      data,
      total,
      scope,
      isLoading,
      errors,
      onPageChange,
      perPage,
      currentPage,
      totalPages
    } = this.props;
    const eventColumns = this._getEventColumns();
    const columns = [SCOPED_COLUMN[scope], ...SHARED_COLUMNS, ...eventColumns];

    if (isLoading) {
      return (
        <div className={styles.container}>
          <LoadingTable rows={1} columns={3} styles={styles} />
        </div>
      );
    }

    if (errors.length) {
      errors.forEach(error => console.warn(error));

      return (
        <div className={styles.container}>
          <EmptyState
            headline="Good heavens!"
            description="There was an error fetching your segment data"
          />
        </div>
      );
    }

    if (total === 0) {
      return (
        <div className={styles.container}>
          <EmptyState
            headline="No results"
            description="No one has entered this segment yet"
          />
        </div>
      );
    }

    return (
      <div>
        <div className={styles.container}>
          <h1 className={styles.header}>
            {total} {titleize(pluralize(total, LINGO[scope]))}
          </h1>
          <Table
            onSort={this._handleSort}
            data={data}
            columns={columns}
            fixedColumn={true}
            sortable={true}
          />
        </div>
        <Paginator
          total={total}
          perPage={perPage}
          onPageChange={onPageChange}
          currentPage={currentPage}
          totalPages={totalPages}
        />
      </div>
    );
  }
}

export default Results;
