import React, { Component } from 'react';
import PropTypes from 'prop-types';
import Table from 'components/table/simple';

class LoadingTable extends Component {
  static propTypes = {
    rows: PropTypes.number.isRequired,
    columns: PropTypes.number.isRequired,
    styles: PropTypes.object.isRequired,
  };

  render () {
    const { rows, columns, styles } = this.props;
    const emptyColumns = new Array(columns).fill(0).map(column => (
      { render: () => '' }
    ));
    const emptyRow = new Array(columns).fill(0);
    const data = new Array(rows).fill(0).map(() => emptyRow);

    return (
      <div className={styles.container}>
        <h1 className={styles.header}>Loading…</h1>
        <Table data={data} columns={emptyColumns} />
      </div>
    );
  }
}

export default LoadingTable;
