import PropTypes from 'prop-types';
import React, { Component } from 'react';

import theme from '../../theme';
import Table from 'components/table/simple';
import Title from 'components/title';

class LoadingTable extends Component {
  static propTypes = {
    rows: PropTypes.number.isRequired,
    columns: PropTypes.number.isRequired
  };

  render() {
    const { columns, rows = 5 } = this.props;
    const emptyColumns = new Array(columns)
      .fill(0)
      .map(column => ({ render: () => '' }));
    const emptyRow = new Array(columns).fill(0);
    const data = new Array(rows).fill(0).map(() => emptyRow);

    return (
      <div
        css={{
          background: theme.colors.contentBackground,
          border: `1px solid ${theme.colors.borderColor}`,
          borderRadius: 5,
          minHeight: 300
        }}
      >
        <Title css={{ paddingLeft: '1rem' }}>Loading…</Title>
        <Table data={data} columns={emptyColumns} />
      </div>
    );
  }
}

export default LoadingTable;
