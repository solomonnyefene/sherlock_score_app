import React, { Component } from 'react';
import PropTypes from 'prop-types';
import { observer } from 'mobx-react';
import { noop } from 'lodash';
import { Link } from 'react-router-dom';
import Table from 'components/table/simple';
import { pluralize, round } from 'util/format';
import { segmentPath } from 'features/segments/routes/helpers';
import LoadingTable from 'components/loading/table';

import styles from 'features/segments/components/index/segments_table.module.scss';

@observer
class SegmentsTable extends Component {
  static propTypes = {
    segments: PropTypes.array.isRequired,
    handleEdit: PropTypes.func,
    handleDelete: PropTypes.func,
    scope: PropTypes.string.isRequired,
    isLoading: PropTypes.bool,
    handleSort: PropTypes.func,
  };

  static defaultProps = {
    handleEdit: noop,
    handleDelete: noop,
    handleSort: noop,
    isLoading: false,
  };

  _handleSort = ({ sortBy, sortDirection }) => {
    const { handleSort } = this.props;

    handleSort({ by: sortBy, order: sortDirection });
  };

  _getColumns () {
    const { scope, handleEdit, handleDelete } = this.props;

    return [
      {
        id: 'name',
        name: 'Segment',
        render: ({ name, id }) => (
          <Link to={segmentPath({ id })}>{name}</Link>
        )
      },
      {
        id: 'count',
        name: pluralize(2, scope),
        render: ({ count }) => count
      },
      {
        id: 'average_score',
        name: 'Avg Score',
        type: 'donut',
        render: ({ average_score }) => round(average_score * 100, 1)
      },
      {
        id: 'actions',
        name: 'Actions',
        type: 'actions',
        render: ({ id, isDefault }) => ({
          disabled: isDefault,
          rowData: { id },
          message: 'default',
          actions: [
            {
              value: 'edit',
              text: 'Edit',
              onChange: handleEdit
            },
            {
              value: 'delete',
              text: 'Delete',
              onChange: handleDelete
            }
          ]
        })
      }
    ];
  }

  render () {
    const { segments, isLoading } = this.props;

    if (isLoading) {
      return <LoadingTable rows={segments.length} columns={4} styles={styles} />;
    }

    return (
      <Table
        columns={this._getColumns()}
        data={segments}
        sortable={true}
        onSort={this._handleSort}
      />
    );
  }
}

export default SegmentsTable;
