import PropTypes from 'prop-types';
import React, { Component } from 'react';
import classNames from 'classnames';
import Header from './header';
import Table from 'components/table/simple';
import styles from './top_users.scss';

class LoadingTable extends Component {
  static propTypes = {
    rows: PropTypes.number.isRequired,
    columns: PropTypes.array.isRequired
  }

  render () {
    const { rows, columns, classname } = this.props;
    const dummyColumns = columns.map(column => ({ ...column, render: () => '' }));
    const dummyRow = new Array(columns.length).fill(0);
    const data = new Array(rows).fill(0).map(() => dummyRow);

    return (
      <div className={classname}>
        <Header styles={styles.header} label="Loading…" />
        <Table data={data} columns={dummyColumns} />
      </div>
    );
  }
}

export default LoadingTable;
