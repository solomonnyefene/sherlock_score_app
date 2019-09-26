import PropTypes from 'prop-types';
import React, { Component } from 'react';
import Table from 'components/table/simple';

class LoadingTable extends Component {
  static propTypes = {
    rows: PropTypes.number.isRequired,
    columns: PropTypes.array.isRequired
  };

  render() {
    const { rows, columns, fixedColumn = false, classname } = this.props;
    const dummyColumns = columns.map(column => ({
      ...column,
      type: 'blank',
      render: () => ''
    }));
    const dummyRow = new Array(columns.length).fill(null);
    const data = new Array(rows).fill(0).map(() => dummyRow);

    return (
      <div className={classname}>
        <Table data={data} columns={dummyColumns} fixedColumn={fixedColumn} />
      </div>
    );
  }
}

export default LoadingTable;
