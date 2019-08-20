import PropTypes from 'prop-types';
import React, { Component } from 'react';

import Table from 'components/table/simple';
import Title from 'components/title';

class LoadingTable extends Component {
  static propTypes = {
    rows: PropTypes.number.isRequired,
    columns: PropTypes.number.isRequired,
    styles: PropTypes.object.isRequired
  };

  render() {
    const { rows, columns, styles } = this.props;
    const emptyColumns = new Array(columns)
      .fill(0)
      .map(column => ({ render: () => '' }));
    const emptyRow = new Array(columns).fill(0);
    const data = new Array(rows).fill(0).map(() => emptyRow);

    return (
      <div className={styles.container}>
        <Title>Loading…</Title>
        <Table data={data} columns={emptyColumns} />
      </div>
    );
  }
}

export default LoadingTable;
