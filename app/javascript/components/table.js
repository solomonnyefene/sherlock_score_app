import React from 'react';
import ReactTable from 'react-table';
import PropTypes from 'prop-types';

import classNames from 'classnames';
import 'react-table/react-table.css';
import styles from './table.scss';

export default class Table extends React.Component {
  constructor(props) {
    super(props);
  }

  static propTypes = {
    columns: PropTypes.array,
    data: PropTypes.array,
    fixedFirstCol: PropTypes.bool
  };

  mapColumns(columns) {
    return columns.map(column => ({
      ...column,
      Header: <span>{column.name}</span>,
      accessor: column.render
    }));
  }
  
  render() {
    const { data, columns, fixedFirstCol } = this.props;

    const classes = classNames({
      fixed: fixedFirstCol
    });

    return (
      <div>
        {/* <div className={styles.tableHeader}>
          <h5>
            Header
          </h5>
        </div>
        <div className={styles.shadow} /> */}
        <ReactTable
          className={classes}
          data={data}
          columns={this.mapColumns(columns)}
          showPagination={false}
          defaultPageSize={data.length}
        />
      </div>
    )
  }
}
